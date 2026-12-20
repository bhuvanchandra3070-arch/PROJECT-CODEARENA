'use client';

import {
  ArrowRight,
  Award,
  CheckCircle2,
  Flame,
  Globe2,
  TrendingUp,
  Zap,
} from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/components/providers/auth-provider';
import { ApiErrorBanner, LoadingSkeletonCards } from '@/components/ui/api-state';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/ui/glass-card';
import { ProgressRing } from '@/components/ui/progress-ring';
import { apiFetch } from '@/lib/api';
import { formatNumber } from '@/lib/utils';

interface UserStatsResponse {
  globalRank: number;
  totalSubmissions: number;
  acceptedSubmissions: number;
  acceptanceRate: number;
  solvedByDifficulty: { EASY: number; MEDIUM: number; HARD: number };
  totalProblemsByDifficulty: { EASY: number; MEDIUM: number; HARD: number };
  topics: { topic: string; solved: number }[];
  weeklyActivity: { date: string; day: string; count: number }[];
  achievements: { id: string; title: string; rarity: string; unlocked: boolean }[];
}

interface SubmissionRow {
  id: string;
  language: string;
  verdict: string;
  executionTimeMs: number | null;
  createdAt: string;
  problem: { id: string; code: string; title: string; difficulty: string };
}

interface ProblemSummary {
  id: string;
  code: string;
  title: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  tags: string[];
  xpReward: number;
  userStatus: string;
}

interface ContestRow {
  id: string;
  title: string;
  division: string;
  category: string;
  durationMinutes: number;
  registeredCount: number;
}

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [stats, setStats] = useState<UserStatsResponse | null>(null);
  const [submissions, setSubmissions] = useState<SubmissionRow[]>([]);
  const [problems, setProblems] = useState<ProblemSummary[]>([]);
  const [contests, setContests] = useState<ContestRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [probRes, cntRes] = await Promise.all([
        apiFetch<{ items: ProblemSummary[] }>('/problems?limit=6'),
        apiFetch<{ items: ContestRow[] }>('/contests'),
      ]);
      setProblems(probRes.items);
      setContests(cntRes.items.slice(0, 3));

      if (user) {
        const [stRes, subRes] = await Promise.all([
          apiFetch<UserStatsResponse>(`/users/${user.id}/statistics`),
          apiFetch<{ items: SubmissionRow[] }>('/submissions?limit=8'),
        ]);
        setStats(stRes);
        setSubmissions(subRes.items);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading) {
      void loadData();
    }
  }, [authLoading, loadData]);

  const maxWeekly = Math.max(...(stats?.weeklyActivity.map((w) => w.count) ?? [1]), 1);
  const solvedTotal = user?.profile?.solvedCount ?? 0;
  const recommended = problems.filter((p) => p.userStatus !== 'SOLVED').slice(0, 4);

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-accent-cyan">
            Command Center
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {user ? (
              <>
                Welcome back,{' '}
                <span className="text-gradient-cyber">
                  {user.profile?.displayName ?? user.username}
                </span>
              </>
            ) : (
              'Developer Dashboard'
            )}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Real-time stats, submissions, skill progress, and recommended problems backed by
            PostgreSQL.
          </p>
        </div>

        {!user && !authLoading && (
          <div className="flex gap-2">
            <Button href="/login" variant="secondary" size="sm">Sign In</Button>
            <Button href="/register" size="sm">Create Account</Button>
          </div>
        )}
      </div>

      {error && <ApiErrorBanner message={error} onRetry={() => void loadData()} />}

      {!user && !authLoading && !error && (
        <GlassCard className="border-accent-cyan/30 bg-accent-cyan/[0.06]">
          <p className="text-sm font-semibold text-white">Sign in to track personal progress</p>
          <p className="mt-1 text-xs text-slate-300">
            Create an account or sign in to persist solved problems, XP, streaks, submissions, and
            contest registrations.
          </p>
        </GlassCard>
      )}

      {loading || authLoading ? (
        <LoadingSkeletonCards count={4} />
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <GlassCard hover>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wider text-slate-400">Solved Problems</p>
                  <p className="mt-2 font-mono text-3xl font-bold text-white">
                    {formatNumber(solvedTotal)}
                  </p>
                </div>
                <CheckCircle2 className="h-5 w-5 text-accent-cyan" aria-hidden="true" />
              </div>
              <p className="mt-3 font-mono text-xs text-slate-400">
                E {stats?.solvedByDifficulty.EASY ?? 0} · M {stats?.solvedByDifficulty.MEDIUM ?? 0} · H{' '}
                {stats?.solvedByDifficulty.HARD ?? 0}
              </p>
            </GlassCard>

            <GlassCard hover>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wider text-slate-400">Total XP & Rank</p>
                  <p className="mt-2 font-mono text-3xl font-bold text-white">
                    {formatNumber(user?.profile?.xp ?? 0)}
                  </p>
                </div>
                <Zap className="h-5 w-5 text-accent-violet" aria-hidden="true" />
              </div>
              <p className="mt-3 font-mono text-xs text-slate-400">
                Global rank {stats ? `#${formatNumber(stats.globalRank)}` : '—'}
              </p>
            </GlassCard>

            <GlassCard hover>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wider text-slate-400">Acceptance Rate</p>
                  <p className="mt-2 font-mono text-3xl font-bold text-white">
                    {stats ? `${stats.acceptanceRate.toFixed(1)}%` : '—'}
                  </p>
                </div>
                <TrendingUp className="h-5 w-5 text-emerald-400" aria-hidden="true" />
              </div>
              <p className="mt-3 font-mono text-xs text-slate-400">
                {stats?.acceptedSubmissions ?? 0} / {stats?.totalSubmissions ?? 0} accepted
              </p>
            </GlassCard>

            <GlassCard hover>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wider text-slate-400">Current Streak</p>
                  <p className="mt-2 font-mono text-3xl font-bold text-white">
                    {user?.profile?.streakDays ?? 0}d
                  </p>
                </div>
                <Flame className="h-5 w-5 text-amber-400" aria-hidden="true" />
              </div>
              <p className="mt-3 font-mono text-xs text-slate-400">
                Best streak: {user?.profile?.longestStreak ?? 0}d
              </p>
            </GlassCard>
          </section>

          {stats && (
            <section className="grid gap-5 xl:grid-cols-12">
              <GlassCard className="xl:col-span-7">
                <h2 className="text-base font-semibold text-white">Recent 7-Day Activity</h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Submissions recorded in the last week
                </p>
                <div className="mt-6 grid h-40 grid-cols-7 items-end gap-3">
                  {stats.weeklyActivity.map((item) => {
                    const pct = item.count > 0 ? Math.max((item.count / maxWeekly) * 100, 14) : 6;
                    return (
                      <div key={item.date} className="flex h-full flex-col items-center justify-end gap-2">
                        <span className="font-mono text-[10px] text-cyan-300">{item.count}</span>
                        <div className="flex h-24 w-full max-w-[36px] items-end rounded-lg bg-white/[0.05]">
                          <div
                            className="w-full rounded-t-lg bg-gradient-brand"
                            style={{ height: `${pct}%` }}
                          />
                        </div>
                        <span className="font-mono text-[10px] text-slate-400">{item.day}</span>
                      </div>
                    );
                  })}
                </div>
              </GlassCard>

              <GlassCard className="flex items-center justify-between gap-4 xl:col-span-5">
                <div className="space-y-3">
                  <h2 className="text-base font-semibold text-white">Skill & Difficulty Progress</h2>
                  {(['EASY', 'MEDIUM', 'HARD'] as const).map((diff) => {
                    const solved = stats.solvedByDifficulty[diff];
                    const total = stats.totalProblemsByDifficulty[diff];
                    return (
                      <div key={diff} className="font-mono text-xs">
                        <span className="text-slate-300">{diff}:</span>{' '}
                        <span className="text-cyan-300">{solved}</span>/{total}
                      </div>
                    );
                  })}
                  <div className="pt-1">
                    <Badge variant="purple" className="font-mono">
                      <Award className="mr-1 h-3 w-3" />
                      {stats.achievements.filter((a) => a.unlocked).length}/
                      {stats.achievements.length} badges
                    </Badge>
                  </div>
                </div>
                <ProgressRing
                  value={solvedTotal}
                  max={Math.max(
                    stats.totalProblemsByDifficulty.EASY +
                      stats.totalProblemsByDifficulty.MEDIUM +
                      stats.totalProblemsByDifficulty.HARD,
                    1,
                  )}
                  size={104}
                  strokeWidth={9}
                  label={`${solvedTotal}`}
                  sublabel="SOLVED"
                />
              </GlassCard>
            </section>
          )}

          <section className="grid gap-5 xl:grid-cols-12">
            <GlassCard className="xl:col-span-7">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-white">Recommended Problems</h2>
                <Link href="/problems" className="text-xs text-accent-cyan hover:underline">
                  View all →
                </Link>
              </div>
              <div className="mt-4 space-y-2.5">
                {recommended.length === 0 ? (
                  <p className="text-xs text-slate-400">No problems available yet.</p>
                ) : (
                  recommended.map((prob) => (
                    <Link
                      key={prob.id}
                      href={`/arena?problem=${prob.code}`}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-white/[0.03] px-4 py-3 transition hover:border-accent-cyan/40"
                    >
                      <div>
                        <span className="mr-2 font-mono text-xs text-slate-500">{prob.code}</span>
                        <span className="text-sm font-semibold text-white">{prob.title}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            prob.difficulty === 'EASY'
                              ? 'success'
                              : prob.difficulty === 'MEDIUM'
                                ? 'warning'
                                : 'danger'
                          }
                        >
                          {prob.difficulty}
                        </Badge>
                        <ArrowRight className="h-3.5 w-3.5 text-accent-cyan" />
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </GlassCard>

            <GlassCard className="xl:col-span-5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-white">Contests</h2>
                <Globe2 className="h-4 w-4 text-accent-cyan" />
              </div>
              <div className="mt-4 space-y-2.5">
                {contests.length === 0 ? (
                  <p className="text-xs text-slate-400">No contests found.</p>
                ) : (
                  contests.map((c) => (
                    <Link
                      key={c.id}
                      href="/contests"
                      className="block rounded-xl border border-white/[0.07] bg-white/[0.03] p-3 transition hover:border-accent-purple/40"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-white">{c.title}</p>
                        <Badge variant={c.category === 'ACTIVE' ? 'success' : 'cyan'}>
                          {c.category}
                        </Badge>
                      </div>
                      <p className="mt-1 font-mono text-[11px] text-slate-400">
                        {c.division} · {c.registeredCount} registered
                      </p>
                    </Link>
                  ))
                )}
              </div>
            </GlassCard>
          </section>

          {user && (
            <GlassCard className="overflow-hidden p-0">
              <div className="border-b border-white/[0.08] px-5 py-4">
                <h2 className="text-base font-semibold text-white">Recent Submissions</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/[0.06] text-[11px] uppercase tracking-wider text-slate-500">
                      <th className="px-5 py-3">Problem</th>
                      <th className="px-4 py-3">Language</th>
                      <th className="px-4 py-3">Verdict</th>
                      <th className="px-4 py-3">Time</th>
                      <th className="px-5 py-3 text-right">Submitted</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05]">
                    {submissions.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-5 py-8 text-center text-slate-400">
                          No submissions yet. Launch <Link href="/arena" className="text-accent-cyan underline">Code Arena</Link> to submit your first solution!
                        </td>
                      </tr>
                    ) : (
                      submissions.map((s) => (
                        <tr key={s.id} className="hover:bg-white/[0.03]">
                          <td className="px-5 py-3 font-medium text-white">
                            {s.problem.code} · {s.problem.title}
                          </td>
                          <td className="px-4 py-3 font-mono text-slate-300">{s.language}</td>
                          <td className="px-4 py-3">
                            <Badge
                              variant={
                                s.verdict === 'ACCEPTED'
                                  ? 'success'
                                  : s.verdict === 'PENDING' || s.verdict === 'RUNNING'
                                    ? 'cyan'
                                    : 'danger'
                              }
                            >
                              {s.verdict}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 font-mono text-slate-300">
                            {s.executionTimeMs !== null ? `${s.executionTimeMs} ms` : '—'}
                          </td>
                          <td className="px-5 py-3 text-right text-slate-400">
                            {new Date(s.createdAt).toLocaleString()}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </GlassCard>
          )}
        </>
      )}
    </div>
  );
}
