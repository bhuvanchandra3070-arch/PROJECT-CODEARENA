'use client';

import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Flame, Trophy } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { SOCKET_EVENTS } from '@codearena/shared';
import { LeaderboardPodium3D } from '@/components/three/leaderboard-podium-3d';
import { ApiErrorBanner, LoadingSkeletonCards } from '@/components/ui/api-state';
import { Badge } from '@/components/ui/badge';
import { GlassCard } from '@/components/ui/glass-card';
import { apiFetch } from '@/lib/api';
import { getSocket } from '@/lib/socket';
import { cn, formatNumber } from '@/lib/utils';
import type { RankedPlayer } from '@/types/platform';

type PeriodKey = 'GLOBAL' | 'WEEKLY' | 'MONTHLY';

interface ApiLeaderboardRow {
  rank: number;
  userId: string;
  username: string;
  displayName: string;
  countryCode: string;
  rating: number;
  xp: number;
  solvedCount: number;
  streakDays: number;
  isCurrentUser: boolean;
}

interface ApiLeaderboardResponse {
  period: PeriodKey;
  items: ApiLeaderboardRow[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const ACCENTS = ['#f59e0b', '#06f7ff', '#f43f97', '#a855f7', '#3b82f6'];

const TABS: { id: PeriodKey; label: string; endpoint: string }[] = [
  { id: 'GLOBAL', label: 'Global', endpoint: '/leaderboard' },
  { id: 'WEEKLY', label: 'Weekly', endpoint: '/leaderboard/weekly' },
  { id: 'MONTHLY', label: 'Monthly', endpoint: '/leaderboard/monthly' },
];

export function LeaderboardView() {
  const [period, setPeriod] = useState<PeriodKey>('GLOBAL');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<ApiLeaderboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadLeaderboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    const tab = TABS.find((t) => t.id === period) ?? TABS[0]!;
    const suffix = period === 'GLOBAL' ? `?page=${page}&limit=20` : '';
    try {
      const res = await apiFetch<ApiLeaderboardResponse>(`${tab.endpoint}${suffix}`);
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch leaderboard.');
    } finally {
      setLoading(false);
    }
  }, [period, page]);

  useEffect(() => {
    void loadLeaderboard();
  }, [loadLeaderboard]);

  useEffect(() => {
    const socket = getSocket();
    const onUpdated = (payload: { period: PeriodKey }) => {
      if (payload.period === period) {
        void loadLeaderboard();
      }
    };
    socket.on(SOCKET_EVENTS.LEADERBOARD_UPDATED, onUpdated);
    return () => {
      socket.off(SOCKET_EVENTS.LEADERBOARD_UPDATED, onUpdated);
    };
  }, [period, loadLeaderboard]);

  const rows = data?.items ?? [];
  const podiumPlayers: RankedPlayer[] = rows.slice(0, 3).map((r, idx) => ({
    rank: r.rank,
    handle: r.username,
    displayName: r.displayName,
    initials: r.displayName.slice(0, 2).toUpperCase(),
    countryCode: r.countryCode,
    tier: r.rating >= 2000 ? 'Master' : r.rating >= 1500 ? 'Contender' : 'Challenger',
    rating: r.rating,
    xp: r.xp,
    solved: r.solvedCount,
    streakDays: r.streakDays,
    delta: 0,
    accentColor: ACCENTS[idx % ACCENTS.length] ?? '#06f7ff',
    isCurrentUser: r.isCurrentUser,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Leaderboard timeframe"
          className="inline-flex rounded-xl border border-white/[0.09] bg-[#060916]/90 p-1"
        >
          {TABS.map((tab) => {
            const active = tab.id === period;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => {
                  setPeriod(tab.id);
                  setPage(1);
                }}
                className={cn(
                  'relative rounded-lg px-4 py-1.5 text-xs font-semibold transition',
                  active ? 'text-white' : 'text-slate-400 hover:text-slate-200',
                )}
              >
                {active && (
                  <motion.span
                    layoutId="lb-tab-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-gradient-brand shadow-glow-purple"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <Badge variant="cyan" className="font-mono text-[10px]">
          Live Socket.IO Rankings
        </Badge>
      </div>

      {error && <ApiErrorBanner message={error} onRetry={() => void loadLeaderboard()} />}

      {loading ? (
        <LoadingSkeletonCards count={3} />
      ) : (
        <>
          {podiumPlayers.length === 3 && <LeaderboardPodium3D topThree={podiumPlayers} />}

          <GlassCard className="overflow-hidden p-0">
            <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
              <div className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-amber-300" aria-hidden="true" />
                <h2 className="text-base font-semibold text-white">
                  {period.charAt(0) + period.slice(1).toLowerCase()} Standings
                </h2>
              </div>
              <span className="font-mono text-xs text-slate-400">
                {data?.total ?? 0} developers
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead>
                  <tr className="border-b border-white/[0.06] text-[11px] uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-3 font-medium">Rank</th>
                    <th className="px-4 py-3 font-medium">Developer</th>
                    <th className="px-4 py-3 font-medium">Rating</th>
                    <th className="px-4 py-3 font-medium">XP Points</th>
                    <th className="px-4 py-3 font-medium">Solved</th>
                    <th className="px-5 py-3 text-right font-medium">Streak</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {rows.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-5 py-10 text-center text-xs text-slate-400">
                        No ranked entries yet for this timeframe.
                      </td>
                    </tr>
                  ) : (
                    rows.map((player, idx) => (
                      <tr
                        key={`${period}-${player.userId}`}
                        className={cn(
                          'transition-colors hover:bg-white/[0.03]',
                          player.isCurrentUser && 'bg-accent-cyan/[0.08]',
                        )}
                      >
                        <td className="px-5 py-3.5 font-mono text-xs font-bold text-slate-200">
                          #{player.rank}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            <div
                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold text-slate-950"
                              style={{ backgroundColor: ACCENTS[idx % ACCENTS.length] }}
                            >
                              {player.displayName.slice(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <p className="flex items-center gap-1.5 font-mono text-xs font-semibold text-white">
                                @{player.username}
                                {player.isCurrentUser && (
                                  <Badge variant="cyan" className="px-1.5 py-0 text-[9px]">You</Badge>
                                )}
                              </p>
                              <p className="text-[11px] text-slate-400">
                                {player.displayName} · {player.countryCode}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs text-purple-200">
                          {formatNumber(player.rating)}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs font-bold text-white">
                          {formatNumber(player.xp)}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs text-slate-300">
                          {player.solvedCount}
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono text-xs text-amber-300">
                          <span className="inline-flex items-center gap-1">
                            <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                            {player.streakDays}d
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </GlassCard>

          {data && data.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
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
