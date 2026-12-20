import { spawn } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { SUPPORTED_LANGUAGES, type ProgrammingLanguage, type SubmissionVerdict } from '@codearena/shared';
import { buildDockerRunArgs, outputsMatch, truncateOutput } from './verdict-evaluator';

export interface CaseExecutionResult {
  testCaseId: string;
  verdict: SubmissionVerdict;
  executionTimeMs: number | null;
  memoryUsageKb: number | null;
  actualOutput: string | null;
  errorOutput: string | null;
}

function runCommandWithLimits(
  bin: string,
  args: string[],
  stdinData: string,
  timeoutMs: number,
  maxOutputBytes: number,
): Promise<{
  code: number | null;
  stdout: string;
  stderr: string;
  timedOut: boolean;
  durationMs: number;
  spawnError?: string;
}> {
  return new Promise((resolve) => {
    const start = Date.now();
    let stdout = '';
    let stderr = '';
    let timedOut = false;

    const proc = spawn(bin, args, { stdio: ['pipe', 'pipe', 'pipe'] });

    const timer = setTimeout(() => {
      timedOut = true;
      proc.kill('SIGKILL');
    }, timeoutMs);

    proc.stdout.on('data', (chunk: Buffer) => {
      if (Buffer.byteLength(stdout, 'utf8') < maxOutputBytes) {
        stdout += chunk.toString('utf8');
      }
    });

    proc.stderr.on('data', (chunk: Buffer) => {
      if (Buffer.byteLength(stderr, 'utf8') < maxOutputBytes) {
        stderr += chunk.toString('utf8');
      }
    });

    proc.on('error', (err) => {
      clearTimeout(timer);
      resolve({
        code: null,
        stdout: '',
        stderr: '',
        timedOut: false,
        durationMs: Date.now() - start,
        spawnError: err.message,
      });
    });

    proc.on('close', (code) => {
      clearTimeout(timer);
      resolve({
        code,
        stdout: truncateOutput(stdout, maxOutputBytes),
        stderr: truncateOutput(stderr, maxOutputBytes),
        timedOut,
        durationMs: Date.now() - start,
      });
    });

    if (stdinData) {
      proc.stdin.write(stdinData);
    }
    proc.stdin.end();
  });
}

export async function executeWithDocker(params: {
  language: ProgrammingLanguage;
  code: string;
  timeLimitMs: number;
  memoryLimitMb: number;
  testCases: { id: string; input: string; expectedOutput: string }[];
  dockerBin: string;
  maxOutputBytes: number;
}): Promise<{ compileOutput: string | null; results: CaseExecutionResult[]; infraError?: string }> {
  const workDir = await mkdtemp(join(tmpdir(), 'codearena-job-'));
  const spec = SUPPORTED_LANGUAGES[params.language];
  const srcPath = join(workDir, spec.fileName);

  try {
    await writeFile(srcPath, params.code, 'utf8');

    // Compile step for C++ and Java inside isolated container
    if (params.language === 'CPP' || params.language === 'JAVA') {
      const compileCmd =
        params.language === 'CPP'
          ? 'g++ -O2 -std=c++20 -pipe solution.cpp -o /sandbox/solution'
          : 'javac Main.java';

      const compileArgs = buildDockerRunArgs({
        language: params.language,
        workDir,
        memoryLimitMb: Math.max(params.memoryLimitMb, 512),
        command: compileCmd,
      });

      const comp = await runCommandWithLimits(params.dockerBin, compileArgs, '', 20_000, params.maxOutputBytes);
      if (comp.spawnError) {
        return {
          compileOutput: null,
          results: [],
          infraError: `Docker execution unavailable (${comp.spawnError}). Start Docker Desktop and build judge images via docker/judge/*.`,
        };
      }
      if (comp.timedOut || comp.code !== 0) {
        return {
          compileOutput: comp.stderr || 'Compilation failed or timed out.',
          results: params.testCases.map((tc) => ({
            testCaseId: tc.id,
            verdict: 'COMPILATION_ERROR',
            executionTimeMs: comp.durationMs,
            memoryUsageKb: null,
            actualOutput: null,
            errorOutput: comp.stderr || 'Compilation failed.',
          })),
        };
      }
    }

    const runCmd =
      params.language === 'PYTHON'
        ? 'python3 solution.py'
        : params.language === 'CPP'
          ? './solution'
          : 'java -Xmx256m Main';

    const results: CaseExecutionResult[] = [];
    for (const tc of params.testCases) {
      const runArgs = buildDockerRunArgs({
        language: params.language,
        workDir,
        memoryLimitMb: params.memoryLimitMb,
        command: runCmd,
      });

      const exec = await runCommandWithLimits(
        params.dockerBin,
        runArgs,
        tc.input,
        params.timeLimitMs + 1500, // Small buffer for container startup
        params.maxOutputBytes,
      );

      if (exec.spawnError) {
        return {
          compileOutput: null,
          results: [],
          infraError: `Docker runtime unavailable: ${exec.spawnError}`,
        };
      }

      if (exec.timedOut) {
        results.push({
          testCaseId: tc.id,
          verdict: 'TIME_LIMIT_EXCEEDED',
          executionTimeMs: params.timeLimitMs,
          memoryUsageKb: null,
          actualOutput: null,
          errorOutput: 'Execution exceeded the allowed time limit.',
        });
        continue;
      }

      if (exec.code === 137) {
        results.push({
          testCaseId: tc.id,
          verdict: 'MEMORY_LIMIT_EXCEEDED',
          executionTimeMs: exec.durationMs,
          memoryUsageKb: params.memoryLimitMb * 1024,
          actualOutput: null,
          errorOutput: 'Execution exceeded the allowed memory limit (OOMKilled).',
        });
        continue;
      }

      if (exec.code !== 0) {
        results.push({
          testCaseId: tc.id,
          verdict: 'RUNTIME_ERROR',
          executionTimeMs: exec.durationMs,
          memoryUsageKb: null,
          actualOutput: exec.stdout || null,
          errorOutput: exec.stderr || `Process exited with code ${exec.code}`,
        });
        continue;
      }

      const matched = outputsMatch(exec.stdout, tc.expectedOutput);
      results.push({
        testCaseId: tc.id,
        verdict: matched ? 'ACCEPTED' : 'WRONG_ANSWER',
        executionTimeMs: exec.durationMs,
        memoryUsageKb: null,
        actualOutput: exec.stdout,
        errorOutput: null,
      });
    }

    return { compileOutput: null, results };
  } finally {
    await rm(workDir, { recursive: true, force: true }).catch(() => undefined);
  }
}

export async function executeWithJudge0(params: {
  judge0Url: string;
  authToken?: string;
  language: ProgrammingLanguage;
  code: string;
  timeLimitMs: number;
  memoryLimitMb: number;
  testCases: { id: string; input: string; expectedOutput: string }[];
}): Promise<{ compileOutput: string | null; results: CaseExecutionResult[]; infraError?: string }> {
  const spec = SUPPORTED_LANGUAGES[params.language];
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (params.authToken) {
    headers['X-Auth-Token'] = params.authToken;
  }

  const results: CaseExecutionResult[] = [];
  let compileOutput: string | null = null;

  for (const tc of params.testCases) {
    try {
      const resp = await fetch(`${params.judge0Url.replace(/\/$/, '')}/submissions?wait=true&base64_encoded=false`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          source_code: params.code,
          language_id: spec.judge0LanguageId,
          stdin: tc.input,
          expected_output: tc.expectedOutput,
          cpu_time_limit: Math.max(0.5, params.timeLimitMs / 1000),
          memory_limit: params.memoryLimitMb * 1024,
        }),
      });

      if (!resp.ok) {
        return {
          compileOutput: null,
          results: [],
          infraError: `Judge0 API responded with HTTP ${resp.status}`,
        };
      }

      const data = (await resp.json()) as {
        status?: { id: number; description: string };
        stdout?: string | null;
        stderr?: string | null;
        compile_output?: string | null;
        time?: string | null;
        memory?: number | null;
      };

      const statusId = data.status?.id ?? 13;
      let verdict: SubmissionVerdict = 'INTERNAL_ERROR';
      if (statusId === 3) verdict = 'ACCEPTED';
      else if (statusId === 4) verdict = 'WRONG_ANSWER';
      else if (statusId === 5) verdict = 'TIME_LIMIT_EXCEEDED';
      else if (statusId === 6) {
        verdict = 'COMPILATION_ERROR';
        compileOutput = data.compile_output ?? 'Compilation error';
      } else if (statusId >= 7 && statusId <= 12) verdict = 'RUNTIME_ERROR';

      results.push({
        testCaseId: tc.id,
        verdict,
        executionTimeMs: data.time ? Math.round(Number(data.time) * 1000) : null,
        memoryUsageKb: data.memory ?? null,
        actualOutput: data.stdout ?? null,
        errorOutput: data.stderr ?? data.compile_output ?? null,
      });

      if (verdict === 'COMPILATION_ERROR') break;
    } catch (err) {
      return {
        compileOutput: null,
        results: [],
        infraError: `Judge0 network error: ${err instanceof Error ? err.message : String(err)}`,
      };
    }
  }

  return { compileOutput, results };
}
