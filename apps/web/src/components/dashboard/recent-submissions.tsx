'use client';

import { useState } from 'react';
import { useDashboardSearch } from '@/components/layout/app-shell';
import { Badge } from '@/components/ui/badge';
import { GlassCard } from '@/components/ui/glass-card';
import { cn } from '@/lib/utils';
import type { SubmissionRecord, Verdict } from '@/types/dashboard';

interface RecentSubmissionsProps {
  submissions: SubmissionRecord[];
}

type VerdictFilter = 'ALL' | 'ACCEPTED' | 'ISSUES';

const VERDICT_META: Record<
  Verdict,
  { label: string; variant: 'success' | 'danger' | 'warning' }
> = {
  ACCEPTED: { label: 'Accepted', variant: 'success' },
  WRONG_ANSWER: { label: 'Wrong Answer', variant: 'danger' },
  TIME_LIMIT_EXCEEDED: { label: 'TLE', variant: 'warning' },
  COMPILATION_ERROR: { label: 'Compile Error', variant: 'danger' },
  RUNTIME_ERROR: { label: 'Runtime Error', variant: 'danger' },
};

export function RecentSubmissions({ submissions }: RecentSubmissionsProps) {
  const { searchQuery } = useDashboardSearch();
  const [filter, setFilter] = useState<VerdictFilter>('ALL');

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filtered = submissions.filter((item) => {
    const matchesVerdict =
      filter === 'ALL'
        ? true
        : filter === 'ACCEPTED'
          ? item.verdict === 'ACCEPTED'
          : item.verdict !== 'ACCEPTED';

    if (!matchesVerdict) return false;
    if (!normalizedQuery) return true;

    return (
      item.problemTitle.toLowerCase().includes(normalizedQuery) ||
      item.problemId.toLowerCase().includes(normalizedQuery) ||
      item.language.toLowerCase().includes(normalizedQuery)
    );
  });

  return (
    <GlassCard className="overflow-hidden p-0">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] px-5 py-4">
        <div>
          <h2 className="text-base font-semibold text-white">Recent Submissions</h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Showing {filtered.length} of {submissions.length} demo records
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-white/[0.08] bg-[#040712]/70 p-1">
          {(
            [
              { id: 'ALL', label: 'All' },
              { id: 'ACCEPTED', label: 'Accepted' },
              { id: 'ISSUES', label: 'Needs Fix' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={cn(
                'rounded-lg px-3 py-1 text-xs font-medium transition',
                filter === tab.id
                  ? 'bg-accent-purple/25 text-purple-100'
                  : 'text-slate-400 hover:text-white',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-white/[0.06] text-[11px] uppercase tracking-wider text-slate-500">
              <th className="px-5 py-3 font-medium">Problem</th>
              <th className="px-4 py-3 font-medium">Language</th>
              <th className="px-4 py-3 font-medium">Verdict</th>
              <th className="px-4 py-3 font-medium">Runtime</th>
              <th className="px-4 py-3 font-medium">Memory</th>
              <th className="px-5 py-3 text-right font-medium">When</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-sm text-slate-400">
                  No demo submissions match your current search or verdict filter.
                </td>
              </tr>
            ) : (
              filtered.map((row) => {
                const verdictMeta = VERDICT_META[row.verdict];
                return (
                  <tr
                    key={row.id}
                    className="transition-colors hover:bg-white/[0.03]"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex flex-col">
                        <span className="font-medium text-slate-100">{row.problemTitle}</span>
                        <span className="mt-0.5 font-mono text-[11px] text-slate-500">
                          {row.problemId} · {row.difficulty}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-300">
                      {row.language}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge variant={verdictMeta.variant}>{verdictMeta.label}</Badge>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-300">
                      {row.runtimeMs !== null ? `${row.runtimeMs} ms` : '—'}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-300">
                      {row.memoryMb !== null ? `${row.memoryMb.toFixed(1)} MB` : '—'}
                    </td>
                    <td className="px-5 py-3.5 text-right text-xs text-slate-500">
                      {row.submittedAt}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </GlassCard>
  );
}
