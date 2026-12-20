'use client';

import type { OnMount } from '@monaco-editor/react';
import {
  CheckCircle2,
  Clock,
  Code2,
  Cpu,
  History,
  Loader2,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  Terminal,
  XCircle,
} from 'lucide-react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  LANGUAGE_LIST,
  SOCKET_EVENTS,
  SUPPORTED_LANGUAGES,
  VERDICT_LABELS,
  type ProgrammingLanguage,
  type SubmissionStatusEvent,
  type SubmissionVerdict,
} from '@codearena/shared';
import { useAuth } from '@/components/providers/auth-provider';
import { ApiErrorBanner } from '@/components/ui/api-state';
import { Badge } from '@/components/ui/badge';
import { GlassCard } from '@/components/ui/glass-card';
import { useToast } from '@/components/ui/toast';
import { apiFetch } from '@/lib/api';
import { getSocket } from '@/lib/socket';
import { cn } from '@/lib/utils';

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full min-h-[340px] items-center justify-center bg-[#060916] font-mono text-xs text-slate-400">
      Loading Monaco Editor...
    </div>
  ),
});

interface ProblemListItem {
  id: string;
  code: string;
  title: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
}

interface ProblemDetail {
  id: string;
  code: string;
  title: string;
  description: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  inputFormat: string;
  outputFormat: string;
  constraints: string[];
  examples: { input: string; output: string; explanation?: string }[];
  tags: string[];
  starterCode: Record<ProgrammingLanguage, string>;
  editorial: string | null;
  timeLimitMs: number;
  memoryLimitMb: number;
  xpReward: number;
  publicTestCases: { id: string; label: string; input: string; expectedOutput: string }[];
  hiddenTestCount: number;
  userStatus: 'SOLVED' | 'ATTEMPTED' | 'TODO';
}

interface SubmissionResultDetail {
  submissionId: string;
  verdict: SubmissionVerdict;
  passedCount: number;
  totalCount: number;
  executionTimeMs: number | null;
  memoryUsageKb: number | null;
  compileOutput: string | null;
  errorMessage: string | null;
  xpAwarded: number;
  results: {
    id: string;
    label: string;
    isHidden: boolean;
    verdict: SubmissionVerdict;
    executionTimeMs: number | null;
    input?: string;
    expectedOutput?: string;
    actualOutput?: string | null;
    errorOutput?: string | null;
  }[];
}

interface HistoryRow {
  id: string;
  language: ProgrammingLanguage;
  mode: string;
  verdict: SubmissionVerdict;
  passedCount: number;
  totalCount: number;
  executionTimeMs: number | null;
  createdAt: string;
}

function verdictBadgeVariant(v: SubmissionVerdict): 'success' | 'warning' | 'danger' | 'cyan' {
  if (v === 'ACCEPTED') return 'success';
  if (v === 'PENDING' || v === 'RUNNING') return 'cyan';
  if (v === 'TIME_LIMIT_EXCEEDED' || v === 'MEMORY_LIMIT_EXCEEDED') return 'warning';
  return 'danger';
}

export function ArenaWorkspace({
  initialProblemId,
  contestId,
}: {
  initialProblemId?: string;
  contestId?: string;
}) {
  const { user, refreshUser } = useAuth();
  const { pushToast } = useToast();
  const editorRef = useRef<Parameters<OnMount>[0] | null>(null);

  const [catalog, setCatalog] = useState<ProblemListItem[]>([]);
  const [selectedRef, setSelectedRef] = useState<string>(initialProblemId ?? '');
  const [problem, setProblem] = useState<ProblemDetail | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [language, setLanguage] = useState<ProgrammingLanguage>('PYTHON');
  const [theme, setTheme] = useState<'vs-dark' | 'hc-black'>('vs-dark');
  const [code, setCode] = useState('');
  const [leftTab, setLeftTab] = useState<'desc' | 'editorial' | 'history'>('desc');
  const [outputTab, setOutputTab] = useState<'cases' | 'result'>('cases');
  const [activeCaseIdx, setActiveCaseIdx] = useState(0);
  const [history, setHistory] = useState<HistoryRow[]>([]);
  const [activeSubmissionId, setActiveSubmissionId] = useState<string | null>(null);
  const [result, setResult] = useState<SubmissionResultDetail | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Load problem catalog
  useEffect(() => {
    apiFetch<{ items: ProblemListItem[] }>('/problems?limit=50')
      .then((res) => {
        setCatalog(res.items);
        if (!selectedRef && res.items[0]) {
          setSelectedRef(res.items[0].code);
        }
      })
      .catch((err) => setLoadError(err instanceof Error ? err.message : 'API unavailable'));
  }, [selectedRef]);

  // Load selected problem detail
  const loadProblem = useCallback(async (ref: string) => {
    if (!ref) return;
    setLoadError(null);
    try {
      const detail = await apiFetch<ProblemDetail>(`/problems/${encodeURIComponent(ref)}`);
      setProblem(detail);
      setCode(detail.starterCode[language] ?? '');
      setActiveCaseIdx(0);
      setResult(null);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Problem not found.');
    }
  }, [language]);

  useEffect(() => {
    void loadProblem(selectedRef);
  }, [selectedRef, loadProblem]);

  // Load submission history for active problem
  const loadHistory = useCallback(async () => {
    if (!user || !problem) return;
    try {
      const res = await apiFetch<{ items: HistoryRow[] }>(
        `/submissions?problemId=${problem.id}&limit=15`,
      );
      setHistory(res.items);
    } catch {
      // Ignore silently if unauthorized
    }
  }, [user, problem]);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  // Poll submission result while pending/running
  const fetchResult = useCallback(
    async (submissionId: string) => {
      try {
        const res = await apiFetch<SubmissionResultDetail>(`/submissions/${submissionId}/result`);
        setResult(res);
        if (res.verdict !== 'PENDING' && res.verdict !== 'RUNNING') {
          setSubmitting(false);
          setActiveSubmissionId(null);
          void loadHistory();
          if (res.verdict === 'ACCEPTED') {
            void refreshUser();
          }
        }
      } catch {
        // Keep polling on transient error
      }
    },
    [loadHistory, refreshUser],
  );

  // Socket.IO live verdict listener
  useEffect(() => {
    if (!user) return;
    const socket = getSocket();
    const onUpdate = (evt: SubmissionStatusEvent) => {
      if (evt.submissionId === activeSubmissionId) {
        void fetchResult(evt.submissionId);
      }
    };
    socket.on(SOCKET_EVENTS.SUBMISSION_UPDATED, onUpdate);
    return () => {
      socket.off(SOCKET_EVENTS.SUBMISSION_UPDATED, onUpdate);
    };
  }, [user, activeSubmissionId, fetchResult]);

  // Polling fallback in case socket drops
  useEffect(() => {
    if (!activeSubmissionId) return;
    const id = window.setInterval(() => void fetchResult(activeSubmissionId), 1500);
    return () => window.clearInterval(id);
  }, [activeSubmissionId, fetchResult]);

  const handleLanguageChange = (next: ProgrammingLanguage) => {
    setLanguage(next);
    if (problem?.starterCode[next]) {
      setCode(problem.starterCode[next]);
    }
  };

  const handleSubmit = async (mode: 'RUN' | 'SUBMIT') => {
    if (!user) {
      pushToast('info', 'Sign in required', 'Please sign in to run or submit solutions.');
      return;
    }
    if (!problem) return;

    setSubmitting(true);
    setOutputTab('result');
    setResult(null);

    try {
      const res = await apiFetch<{ submission: { id: string; verdict: SubmissionVerdict } }>(
        '/submissions',
        {
          method: 'POST',
          body: JSON.stringify({
            problemId: problem.id,
            language,
            code,
            mode,
            ...(contestId ? { contestId } : {}),
          }),
        },
      );

      setActiveSubmissionId(res.submission.id);
      if (res.submission.verdict === 'INTERNAL_ERROR') {
        await fetchResult(res.submission.id);
      } else {
        setResult({
          submissionId: res.submission.id,
          verdict: res.submission.verdict,
          passedCount: 0,
          totalCount: mode === 'RUN' ? problem.publicTestCases.length : problem.publicTestCases.length + problem.hiddenTestCount,
          executionTimeMs: null,
          memoryUsageKb: null,
          compileOutput: null,
          errorMessage: null,
          xpAwarded: 0,
          results: [],
        });
      }
    } catch (err) {
      setSubmitting(false);
      pushToast('error', 'Submission failed', err instanceof Error ? err.message : 'Server error');
    }
  };

  const activeCase = problem?.publicTestCases[activeCaseIdx] ?? problem?.publicTestCases[0];

  return (
    <div className="space-y-4">
      {loadError && (
        <ApiErrorBanner message={loadError} onRetry={() => void loadProblem(selectedRef)} />
      )}

      {/* Workspace toolbar */}
      <div className="relative flex flex-wrap items-center justify-between gap-3 overflow-hidden rounded-2xl border border-white/[0.1] bg-[#070b18]/90 px-4 py-2.5 backdrop-blur-xl">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px neon-border-line opacity-60" />
        <div className="flex flex-wrap items-center gap-2.5">
          <Code2 className="h-4 w-4 text-accent-cyan" aria-hidden="true" />
          <select
            value={selectedRef}
            onChange={(e) => setSelectedRef(e.target.value)}
            aria-label="Select coding problem"
            className="h-9 rounded-xl border border-white/10 bg-[#040712] px-3 text-xs font-medium text-white focus:border-accent-cyan/50 focus:outline-none"
          >
            {catalog.map((item) => (
              <option key={item.id} value={item.code}>
                {item.code} — {item.title} ({item.difficulty})
              </option>
            ))}
          </select>
          {problem && (
            <>
              <Badge
                variant={
                  problem.difficulty === 'EASY'
                    ? 'success'
                    : problem.difficulty === 'MEDIUM'
                      ? 'warning'
                      : 'danger'
                }
              >
                {problem.difficulty}
              </Badge>
              <Badge variant="purple" className="font-mono">
                +{problem.xpReward} XP
              </Badge>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!user && (
            <Link
              href="/login"
              className="rounded-lg border border-amber-400/40 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-200 hover:bg-amber-500/20"
            >
              Sign in to Execute
            </Link>
          )}
          <button
            type="button"
            disabled={submitting || !problem}
            onClick={() => void handleSubmit('RUN')}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-accent-cyan/40 bg-accent-cyan/10 px-3.5 text-xs font-semibold text-cyan-200 transition hover:bg-accent-cyan/20 disabled:opacity-50"
          >
            {submitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
            Run Code
          </button>
          <button
            type="button"
            disabled={submitting || !problem}
            onClick={() => void handleSubmit('SUBMIT')}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-gradient-brand px-4 text-xs font-semibold text-white shadow-glow-purple transition hover:brightness-110 disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            Submit Solution
          </button>
        </div>
      </div>

      {/* Main split pane */}
      <div className="grid gap-4 xl:grid-cols-12">
        <GlassCard className="flex flex-col gap-4 xl:col-span-5 xl:max-h-[760px] xl:overflow-y-auto">
          <div className="flex gap-1 border-b border-white/[0.08] pb-3">
            {(
              [
                { id: 'desc', label: 'Description' },
                { id: 'editorial', label: 'Editorial' },
                { id: 'history', label: 'History', icon: History },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setLeftTab(t.id)}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-xs font-medium transition',
                  leftTab === t.id
                    ? 'bg-accent-purple/25 text-purple-100'
                    : 'text-slate-400 hover:text-white',
                )}
              >
                {t.label}
              </button>
            ))}
          </div>

          {!problem ? (
            <p className="py-8 text-center text-xs text-slate-400">
              {loadError ? 'Cannot load problem.' : 'Loading problem details...'}
            </p>
          ) : leftTab === 'desc' ? (
            <div className="space-y-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-accent-cyan">{problem.code}</span>
                  {problem.userStatus === 'SOLVED' && (
                    <Badge variant="success">
                      <CheckCircle2 className="h-3 w-3" /> Solved
                    </Badge>
                  )}
                </div>
                <h1 className="mt-1 font-display text-xl font-bold text-white">{problem.title}</h1>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {problem.tags.map((tg) => (
                    <span
                      key={tg}
                      className="rounded-md border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 text-[11px] text-slate-300"
                    >
                      {tg}
                    </span>
                  ))}
                </div>
              </div>

              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-300">
                {problem.description}
              </p>

              <div className="grid grid-cols-2 gap-3 rounded-xl border border-white/[0.07] bg-[#040712]/60 p-3 text-xs">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-accent-cyan" />
                  <div>
                    <p className="text-[10px] uppercase text-slate-500">Time Limit</p>
                    <p className="font-mono font-semibold text-white">{(problem.timeLimitMs / 1000).toFixed(1)}s</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Cpu className="h-4 w-4 text-accent-violet" />
                  <div>
                    <p className="text-[10px] uppercase text-slate-500">Memory Limit</p>
                    <p className="font-mono font-semibold text-white">{problem.memoryLimitMb} MB</p>
                  </div>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <h2 className="font-mono font-semibold uppercase tracking-wider text-slate-300">Input / Output</h2>
                <p className="text-slate-300"><strong className="text-cyan-300">Input:</strong> {problem.inputFormat}</p>
                <p className="text-slate-300"><strong className="text-emerald-300">Output:</strong> {problem.outputFormat}</p>
              </div>

              <div className="space-y-2.5">
                <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-300">Examples</h2>
                {problem.examples.map((ex, idx) => (
                  <div key={idx} className="rounded-xl border border-white/[0.08] bg-[#040712]/70 p-3 font-mono text-xs">
                    <p className="text-cyan-300">Input:</p>
                    <pre className="whitespace-pre-wrap text-slate-200">{ex.input}</pre>
                    <p className="mt-2 text-emerald-300">Output:</p>
                    <pre className="whitespace-pre-wrap text-slate-200">{ex.output}</pre>
                    {ex.explanation && (
                      <p className="mt-1.5 font-sans text-[11px] text-slate-400">{ex.explanation}</p>
                    )}
                  </div>
                ))}
              </div>

              <div>
                <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Constraints ({problem.hiddenTestCount} hidden tests on submit)
                </h2>
                <ul className="mt-2 list-disc space-y-1 pl-5 font-mono text-[11px] text-slate-300">
                  {problem.constraints.map((c) => <li key={c}>{c}</li>)}
                </ul>
              </div>
            </div>
          ) : leftTab === 'editorial' ? (
            <div className="space-y-2 text-sm text-slate-300">
              <h2 className="font-display text-lg font-bold text-white">Approach & Editorial</h2>
              <p className="leading-relaxed">
                {problem.editorial ?? 'No editorial published yet for this problem.'}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {!user ? (
                <p className="text-xs text-slate-400">Sign in to view your submission history.</p>
              ) : history.length === 0 ? (
                <p className="text-xs text-slate-400">No submissions for this problem yet.</p>
              ) : (
                history.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => {
                      setOutputTab('result');
                      void fetchResult(h.id);
                    }}
                    className="flex w-full items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 text-left text-xs transition hover:border-accent-cyan/40"
                  >
                    <div>
                      <Badge variant={verdictBadgeVariant(h.verdict)}>
                        {VERDICT_LABELS[h.verdict]}
                      </Badge>
                      <p className="mt-1 font-mono text-[10px] text-slate-400">
                        {h.language} · {h.mode} · {h.passedCount}/{h.totalCount}
                      </p>
                    </div>
                    <span className="font-mono text-[10px] text-slate-500">
                      {h.executionTimeMs !== null ? `${h.executionTimeMs} ms` : '—'}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </GlassCard>

        {/* Right: Monaco editor + test/result panel */}
        <div className="flex flex-col gap-4 xl:col-span-7">
          <div className="glass-panel overflow-hidden p-0">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#050916] px-4 py-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={language}
                  onChange={(e) => handleLanguageChange(e.target.value as ProgrammingLanguage)}
                  aria-label="Programming language"
                  className="h-8 rounded-lg border border-white/10 bg-[#080d1e] px-2.5 font-mono text-xs text-cyan-200 focus:border-accent-cyan/50 focus:outline-none"
                >
                  {LANGUAGE_LIST.map((l) => (
                    <option key={l.id} value={l.id}>{l.label}</option>
                  ))}
                </select>
                <select
                  value={theme}
                  onChange={(e) => setTheme(e.target.value as 'vs-dark' | 'hc-black')}
                  aria-label="Editor theme"
                  className="h-8 rounded-lg border border-white/10 bg-[#080d1e] px-2.5 font-mono text-xs text-slate-300 focus:border-accent-cyan/50 focus:outline-none"
                >
                  <option value="vs-dark">Cyber Dark</option>
                  <option value="hc-black">High Contrast</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void editorRef.current?.getAction('editor.action.formatDocument')?.run()}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/10 px-2.5 text-[11px] text-slate-300 hover:text-white"
                >
                  <Sparkles className="h-3 w-3 text-accent-violet" /> Format
                </button>
                <button
                  type="button"
                  onClick={() => problem && setCode(problem.starterCode[language] ?? '')}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/10 px-2.5 text-[11px] text-slate-300 hover:text-white"
                >
                  <RotateCcw className="h-3 w-3" /> Reset
                </button>
              </div>
            </div>
            <div className="h-[380px] w-full sm:h-[430px]">
              <MonacoEditor
                height="100%"
                language={SUPPORTED_LANGUAGES[language].monacoId}
                theme={theme}
                value={code}
                onChange={(val) => setCode(val ?? '')}
                onMount={(ed) => { editorRef.current = ed; }}
                options={{
                  minimap: { enabled: false },
                  fontSize: 13.5,
                  fontFamily: 'JetBrains Mono, ui-monospace, monospace',
                  lineNumbers: 'on',
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  padding: { top: 14, bottom: 14 },
                  tabSize: 2,
                }}
              />
            </div>
          </div>

          <div className="glass-panel overflow-hidden p-0">
            <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#050916] px-4 py-2">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setOutputTab('cases')}
                  className={cn(
                    'rounded-lg px-3 py-1.5 text-xs font-medium transition',
                    outputTab === 'cases' ? 'bg-accent-purple/25 text-purple-100' : 'text-slate-400 hover:text-white',
                  )}
                >
                  Public Test Cases ({problem?.publicTestCases.length ?? 0})
                </button>
                <button
                  type="button"
                  onClick={() => setOutputTab('result')}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition',
                    outputTab === 'result' ? 'bg-accent-cyan/20 text-cyan-200' : 'text-slate-400 hover:text-white',
                  )}
                >
                  <Terminal className="h-3.5 w-3.5" /> Verdict & Output
                </button>
              </div>
              <Badge variant="neutral" className="font-mono text-[10px]">
                Isolated BullMQ Judge
              </Badge>
            </div>

            <div className="min-h-[180px] p-4">
              {outputTab === 'cases' ? (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    {(problem?.publicTestCases ?? []).map((tc, idx) => (
                      <button
                        key={tc.id}
                        type="button"
                        onClick={() => setActiveCaseIdx(idx)}
                        className={cn(
                          'rounded-lg border px-3 py-1 font-mono text-xs',
                          activeCaseIdx === idx
                            ? 'border-accent-cyan/50 bg-accent-cyan/15 text-cyan-200'
                            : 'border-white/10 bg-white/[0.03] text-slate-400',
                        )}
                      >
                        {tc.label}
                      </button>
                    ))}
                  </div>
                  {activeCase && (
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-xl border border-white/[0.08] bg-[#040712]/80 p-3">
                        <p className="font-mono text-[10px] uppercase text-slate-500">Stdin</p>
                        <pre className="mt-1 whitespace-pre-wrap font-mono text-xs text-slate-200">{activeCase.input}</pre>
                      </div>
                      <div className="rounded-xl border border-white/[0.08] bg-[#040712]/80 p-3">
                        <p className="font-mono text-[10px] uppercase text-slate-500">Expected Stdout</p>
                        <pre className="mt-1 whitespace-pre-wrap font-mono text-xs text-emerald-300">{activeCase.expectedOutput}</pre>
                      </div>
                    </div>
                  )}
                </div>
              ) : !result ? (
                <p className="py-6 text-center font-mono text-xs text-slate-500">
                  Run or submit code to evaluate against the isolated judge worker.
                </p>
              ) : (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#040712]/80 p-3">
                    <div className="flex items-center gap-2">
                      <Badge variant={verdictBadgeVariant(result.verdict)} className="text-xs">
                        {VERDICT_LABELS[result.verdict]}
                      </Badge>
                      <span className="font-mono text-xs text-slate-300">
                        {result.passedCount}/{result.totalCount} tests passed
                      </span>
                      {result.xpAwarded > 0 && (
                        <Badge variant="purple" className="font-mono">+{result.xpAwarded} XP</Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-3 font-mono text-[11px] text-slate-400">
                      <span>Time: {result.executionTimeMs !== null ? `${result.executionTimeMs} ms` : '—'}</span>
                      <span>Mem: {result.memoryUsageKb !== null ? `${Math.round(result.memoryUsageKb / 1024)} MB` : '—'}</span>
                    </div>
                  </div>

                  {(result.compileOutput || result.errorMessage) && (
                    <pre className="overflow-x-auto rounded-xl border border-rose-400/35 bg-rose-950/30 p-3 font-mono text-xs text-rose-200">
                      {result.compileOutput ?? result.errorMessage}
                    </pre>
                  )}

                  {result.results.length > 0 && (
                    <div className="grid gap-2 sm:grid-cols-2">
                      {result.results.map((tc) => (
                        <div
                          key={tc.id}
                          className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3 text-xs"
                        >
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-1.5 font-mono text-slate-200">
                              {tc.verdict === 'ACCEPTED' ? (
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                              ) : (
                                <XCircle className="h-3.5 w-3.5 text-rose-400" />
                              )}
                              {tc.label}
                            </span>
                            <span className="font-mono text-[10px] text-slate-400">
                              {tc.executionTimeMs !== null ? `${tc.executionTimeMs} ms` : ''}
                            </span>
                          </div>
                          {!tc.isHidden && tc.actualOutput !== undefined && tc.verdict !== 'ACCEPTED' && (
                            <p className="mt-1.5 font-mono text-[11px] text-rose-300">
                              Got: {tc.actualOutput || '(empty)'}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
