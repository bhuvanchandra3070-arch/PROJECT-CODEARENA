import { SUPPORTED_LANGUAGES, type ProgrammingLanguage, type SubmissionVerdict } from '@codearena/shared';

export function normalizeOutput(raw: string): string {
  return raw
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n')
    .trim();
}

export function outputsMatch(actual: string, expected: string): boolean {
  return normalizeOutput(actual) === normalizeOutput(expected);
}

export function truncateOutput(raw: string, maxBytes = 131_072): string {
  if (Buffer.byteLength(raw, 'utf8') <= maxBytes) return raw;
  return `${raw.slice(0, maxBytes)}\n...[output truncated]`;
}

export function aggregateVerdict(verdicts: SubmissionVerdict[]): SubmissionVerdict {
  if (verdicts.length === 0) return 'INTERNAL_ERROR';
  const priority: SubmissionVerdict[] = [
    'INTERNAL_ERROR',
    'COMPILATION_ERROR',
    'MEMORY_LIMIT_EXCEEDED',
    'TIME_LIMIT_EXCEEDED',
    'RUNTIME_ERROR',
    'WRONG_ANSWER',
  ];
  for (const p of priority) {
    if (verdicts.includes(p)) return p;
  }
  return verdicts.every((v) => v === 'ACCEPTED') ? 'ACCEPTED' : 'INTERNAL_ERROR';
}

export function buildDockerRunArgs(options: {
  language: ProgrammingLanguage;
  workDir: string;
  memoryLimitMb: number;
  command: string;
}): string[] {
  const spec = SUPPORTED_LANGUAGES[options.language];
  const memFlag = `${Math.max(64, Math.min(options.memoryLimitMb, 1024))}m`;

  return [
    'run',
    '--rm',
    '--network', 'none',
    '--memory', memFlag,
    '--memory-swap', memFlag,
    '--cpus', '1',
    '--pids-limit', '64',
    '--read-only',
    '--cap-drop', 'ALL',
    '--security-opt', 'no-new-privileges',
    '--tmpfs', '/tmp:rw,noexec,nosuid,size=64m',
    '-v', `${options.workDir}:/sandbox:rw`,
    '-w', '/sandbox',
    '-i',
    spec.dockerImage,
    'sh', '-c', options.command,
  ];
}

export function computeNextStreak(lastSolvedAt: Date | null, currentStreak: number, now: Date): number {
  if (!lastSolvedAt) return 1;
  const lastDay = Date.UTC(lastSolvedAt.getUTCFullYear(), lastSolvedAt.getUTCMonth(), lastSolvedAt.getUTCDate());
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const diffDays = Math.round((today - lastDay) / 86_400_000);
  if (diffDays <= 0) return Math.max(currentStreak, 1);
  if (diffDays === 1) return Math.max(currentStreak, 0) + 1;
  return 1;
}
