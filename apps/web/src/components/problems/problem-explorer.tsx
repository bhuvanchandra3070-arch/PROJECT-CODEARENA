'use client';

import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Clock,
  Filter,
  Search,
  Zap,
} from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { useDashboardSearch } from '@/components/layout/app-shell';
import { ApiErrorBanner, LoadingSkeletonCards } from '@/components/ui/api-state';
import { Badge } from '@/components/ui/badge';
import { GlassCard } from '@/components/ui/glass-card';
import { apiFetch } from '@/lib/api';
import { cn, formatCompactNumber } from '@/lib/utils';

interface ProblemListItem {
  id: string;
  code: string;
  slug: string;
  title: string;
  summary: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  tags: string[];
  xpReward: number;
  submissionCount: number;
  acceptanceRate: number;
  userStatus: 'SOLVED' | 'ATTEMPTED' | 'TODO';
}

interface ProblemsApiResponse {
  items: ProblemListItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  availableTags: string[];
}

export function ProblemExplorer() {
  const { searchQuery: topbarQuery } = useDashboardSearch();
  const [localQuery, setLocalQuery] = useState('');
  const [difficulty, setDifficulty] = useState<string>('ALL');
  const [status, setStatus] = useState<string>('ALL');
  const [tag, setTag] = useState<string>('All');
  const [sort, setSort] = useState<string>('code');
  const [page, setPage] = useState(1);

  const [data, setData] = useState<ProblemsApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const effectiveQuery = (localQuery || topbarQuery).trim();

  const fetchProblems = useCallback(async () => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams();
    params.set('page', String(page));
    params.set('limit', '8');
    if (effectiveQuery) params.set('search', effectiveQuery);
    if (difficulty !== 'ALL') params.set('difficulty', difficulty);
    if (tag !== 'All') params.set('tag', tag);
    if (status !== 'ALL') params.set('status', status);
    if (sort) params.set('sort', sort);

    try {
      const res = await apiFetch<ProblemsApiResponse>(`/problems?${params.toString()}`);
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch problems.');
    } finally {
      setLoading(false);
    }
  }, [page, effectiveQuery, difficulty, tag, status, sort]);

  useEffect(() => {
    const timer = window.setTimeout(() => void fetchProblems(), 180);
    return () => window.clearTimeout(timer);
  }, [fetchProblems]);

  const resetFilters = () => {
    setLocalQuery('');
    setDifficulty('ALL');
    setStatus('ALL');
    setTag('All');
    setSort('code');
    setPage(1);
  };

  return (
    <div className="space-y-5">
      <GlassCard className="space-y-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              value={localQuery}
              onChange={(e) => {
                setLocalQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search by code, title, or summary..."
              aria-label="Search coding problems"
              className="h-10 w-full rounded-xl border border-white/[0.09] bg-[#040712]/70 pl-10 pr-4 text-sm text-slate-100 placeholder:text-slate-500 focus:border-accent-cyan/55 focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by status"
              className="h-10 w-full rounded-xl border border-white/[0.09] bg-[#040712]/90 px-3 text-sm text-slate-200 focus:border-accent-cyan/55 focus:outline-none"
            >
              <option value="ALL">Status: All</option>
              <option value="SOLVED">Solved</option>
              <option value="ATTEMPTED">Attempted</option>
              <option value="TODO">Todo</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              aria-label="Sort problems"
              className="h-10 w-full rounded-xl border border-white/[0.09] bg-[#040712]/90 px-3 text-sm text-slate-200 focus:border-accent-cyan/55 focus:outline-none"
            >
              <option value="code">Sort: Code</option>
              <option value="difficulty">Difficulty</option>
              <option value="submissions_desc">Most Submitted</option>
              <option value="xp_desc">Highest XP</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <button
              type="button"
              onClick={resetFilters}
              className="h-10 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 text-xs font-semibold text-slate-300 transition hover:border-accent-purple/40 hover:text-white"
            >
              Reset
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
            <Filter className="h-3.5 w-3.5" /> Difficulty:
          </span>
          {(['ALL', 'EASY', 'MEDIUM', 'HARD'] as const).map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => {
                setDifficulty(level);
                setPage(1);
              }}
              className={cn(
                'rounded-full border px-3 py-1 text-xs font-medium transition',
                difficulty === level
                  ? 'border-accent-cyan/50 bg-accent-cyan/15 text-cyan-200'
                  : 'border-white/10 bg-white/[0.03] text-slate-400 hover:text-white',
              )}
            >
              {level}
            </button>
          ))}
        </div>

        {(data?.availableTags.length ?? 0) > 0 && (
          <div className="flex flex-wrap gap-1.5 border-t border-white/[0.06] pt-3">
            {['All', ...(data?.availableTags ?? [])].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setTag(t);
                  setPage(1);
                }}
                className={cn(
                  'rounded-lg border px-2.5 py-1 text-[11px] font-medium transition',
                  tag === t
                    ? 'border-accent-purple/55 bg-accent-purple/20 text-purple-100'
                    : 'border-white/[0.06] bg-white/[0.025] text-slate-400 hover:text-slate-200',
                )}
              >
                {t}
              </button>
            ))}
          </div>
        )}
      </GlassCard>

      {error && <ApiErrorBanner message={error} onRetry={() => void fetchProblems()} />}

      {loading ? (
        <LoadingSkeletonCards count={4} />
      ) : !data || data.items.length === 0 ? (
        <GlassCard className="py-12 text-center">
          <p className="text-sm font-medium text-white">No problems match your filters.</p>
          <p className="mt-1 text-xs text-slate-400">
            {error ? 'Start the backend API and seed the database.' : 'Try adjusting search or tags.'}
          </p>
        </GlassCard>
      ) : (
        <>
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>
              Showing <span className="font-mono text-white">{data.items.length}</span> of{' '}
              <span className="font-mono text-white">{data.total}</span> published problems
            </span>
            <span className="font-mono">
              Page {data.page} / {data.totalPages}
            </span>
          </div>

          <div className="grid gap-3.5 md:grid-cols-2">
            {data.items.map((problem) => {
              const diffVariant =
                problem.difficulty === 'EASY'
                  ? 'success'
                  : problem.difficulty === 'MEDIUM'
                    ? 'warning'
                    : 'danger';
              return (
                <GlassCard key={problem.id} hover className="flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2">
                        {problem.userStatus === 'SOLVED' ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-label="Solved" />
                        ) : problem.userStatus === 'ATTEMPTED' ? (
                          <Clock className="h-4 w-4 text-amber-400" aria-label="Attempted" />
                        ) : (
                          <Circle className="h-4 w-4 text-slate-600" aria-label="Todo" />
                        )}
                        <span className="font-mono text-xs text-slate-400">{problem.code}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={diffVariant}>{problem.difficulty}</Badge>
                        <Badge variant="purple" className="font-mono">
                          <Zap className="h-3 w-3" />+{problem.xpReward}
                        </Badge>
                      </div>
                    </div>
                    <h2 className="mt-3 text-base font-semibold text-white">{problem.title}</h2>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{problem.summary}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {problem.tags.map((tg) => (
                        <span
                          key={tg}
                          className="rounded-md border border-white/[0.07] bg-white/[0.03] px-2 py-0.5 text-[11px] text-slate-300"
                        >
                          {tg}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-3 border-t border-white/[0.06] pt-3 text-xs">
                    <div className="flex items-center gap-4 font-mono text-[11px] text-slate-400">
                      <span><span className="text-cyan-300">{problem.acceptanceRate.toFixed(1)}%</span> AC</span>
                      <span>{formatCompactNumber(problem.submissionCount)} subs</span>
                    </div>
                    <Link
                      href={`/arena?problem=${problem.code}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-accent-cyan/35 bg-accent-cyan/10 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition hover:bg-accent-cyan/20"
                    >
                      Solve <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </GlassCard>
              );
            })}
          </div>

          {data.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-slate-200 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" /> Prev
              </button>
              <span className="font-mono text-xs text-slate-300">
                {data.page} / {data.totalPages}
              </span>
              <button
                type="button"
                disabled={page >= data.totalPages}
                onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-slate-200 disabled:opacity-40"
              >
                Next <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
