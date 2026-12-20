'use client';

import { Calendar, CheckCircle2, Clock, Trophy, Users, Zap } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { SOCKET_EVENTS } from '@codearena/shared';
import { useAuth } from '@/components/providers/auth-provider';
import { ApiErrorBanner, LoadingSkeletonCards } from '@/components/ui/api-state';
import { Badge } from '@/components/ui/badge';
import { GlassCard } from '@/components/ui/glass-card';
import { useToast } from '@/components/ui/toast';
import { apiFetch } from '@/lib/api';
import { getSocket } from '@/lib/socket';
import { cn, formatNumber } from '@/lib/utils';

type ContestCat = 'ACTIVE' | 'UPCOMING' | 'PAST';

interface ContestRow {
  id: string;
  slug: string;
  title: string;
  division: string;
  description: string;
  category: ContestCat;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  prizeXp: number;
  registeredCount: number;
  problemCount: number;
  isRegistered: boolean;
}

interface ContestDetailResp extends ContestRow {
  problems: { id: string; code: string; title: string; difficulty: string; points: number }[];
}

interface StandingRow {
  rank: number;
  username: string;
  score: number;
  solvedCount: number;
  penaltyMinutes: number;
}

function formatCountdown(iso: string, nowMs: number | null): string {
  if (nowMs === null) return '...';
  const diff = new Date(iso).getTime() - nowMs;
  if (diff <= 0) return 'Ended';
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hrs = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (days > 0) return `${days}d ${String(hrs).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m`;
  return `${String(hrs).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
}

export function ContestsView() {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const [tab, setTab] = useState<ContestCat>('ACTIVE');
  const [contests, setContests] = useState<ContestRow[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [expandedDetail, setExpandedDetail] = useState<ContestDetailResp | null>(null);
  const [standings, setStandings] = useState<StandingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState<number | null>(null);

  const loadContests = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ items: ContestRow[] }>('/contests');
      setContests(res.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch contests.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadContests();
  }, [loadContests]);

  useEffect(() => {
    setNowMs(Date.now());
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const openContest = useCallback(async (id: string) => {
    if (expandedId === id) {
      setExpandedId(null);
      return;
    }
    setExpandedId(id);
    try {
      const [detail, lb] = await Promise.all([
        apiFetch<ContestDetailResp>(`/contests/${id}`),
        apiFetch<{ items: StandingRow[] }>(`/contests/${id}/leaderboard`),
      ]);
      setExpandedDetail(detail);
      setStandings(lb.items);
      getSocket().emit('contest:join', id);
    } catch {
      pushToast('error', 'Failed to load contest details');
    }
  }, [expandedId, pushToast]);

  useEffect(() => {
    if (!expandedId) return;
    const socket = getSocket();
    const onStandings = (evt: { contestId: string }) => {
      if (evt.contestId === expandedId) {
        apiFetch<{ items: StandingRow[] }>(`/contests/${expandedId}/leaderboard`)
          .then((lb) => setStandings(lb.items))
          .catch(() => undefined);
      }
    };
    socket.on(SOCKET_EVENTS.CONTEST_STANDINGS, onStandings);
    return () => {
      socket.off(SOCKET_EVENTS.CONTEST_STANDINGS, onStandings);
    };
  }, [expandedId]);

  const handleRegister = async (contestId: string) => {
    if (!user) {
      pushToast('info', 'Sign in required', 'Please sign in to register for a contest.');
      return;
    }
    try {
      await apiFetch(`/contests/${contestId}/register`, { method: 'POST' });
      pushToast('success', 'Registered!', 'You are entered in this contest.');
      void loadContests();
    } catch (err) {
      pushToast('error', 'Registration failed', err instanceof Error ? err.message : 'Error');
    }
  };

  const visible = contests.filter((c) => c.category === tab);

  return (
    <div className="space-y-6">
      <div
        role="tablist"
        aria-label="Contest categories"
        className="inline-flex rounded-xl border border-white/[0.09] bg-[#060916]/90 p-1"
      >
        {(['ACTIVE', 'UPCOMING', 'PAST'] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={tab === cat}
            onClick={() => setTab(cat)}
            className={cn(
              'rounded-lg px-4 py-1.5 text-xs font-semibold transition',
              tab === cat
                ? 'bg-gradient-brand text-white shadow-glow-purple'
                : 'text-slate-400 hover:text-white',
            )}
          >
            {cat.charAt(0) + cat.slice(1).toLowerCase()} ({contests.filter((c) => c.category === cat).length})
          </button>
        ))}
      </div>

      {error && <ApiErrorBanner message={error} onRetry={() => void loadContests()} />}

      {loading ? (
        <LoadingSkeletonCards count={2} />
      ) : visible.length === 0 ? (
        <GlassCard className="py-10 text-center text-xs text-slate-400">
          No {tab.toLowerCase()} contests right now.
        </GlassCard>
      ) : (
        <div className="grid gap-5">
          {visible.map((contest) => {
            const isExpanded = expandedId === contest.id;
            const countdown =
              contest.category === 'ACTIVE'
                ? `Ends in ${formatCountdown(contest.endTime, nowMs)}`
                : contest.category === 'UPCOMING'
                  ? `Starts in ${formatCountdown(contest.startTime, nowMs)}`
                  : 'Completed';

            return (
              <GlassCard key={contest.id} hover className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant={
                          contest.category === 'ACTIVE'
                            ? 'success'
                            : contest.category === 'UPCOMING'
                              ? 'cyan'
                              : 'neutral'
                        }
                      >
                        {contest.category}
                      </Badge>
                      <Badge variant="purple">{contest.division}</Badge>
                      <span className="font-mono text-xs text-cyan-200">{countdown}</span>
                    </div>
                    <h2 className="mt-3 font-display text-xl font-bold text-white">
                      {contest.title}
                    </h2>
                    <p className="mt-1.5 text-sm text-slate-400">{contest.description}</p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => void openContest(contest.id)}
                      className="h-10 rounded-xl border border-white/15 bg-white/[0.05] px-4 text-xs font-semibold text-white transition hover:border-accent-cyan/45"
                    >
                      {isExpanded ? 'Hide Details' : 'Problems & Standings'}
                    </button>
                    {contest.category !== 'PAST' && (
                      <button
                        type="button"
                        disabled={contest.isRegistered}
                        onClick={() => void handleRegister(contest.id)}
                        className={cn(
                          'inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold transition',
                          contest.isRegistered
                            ? 'border border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                            : 'bg-gradient-brand text-white shadow-glow-purple hover:brightness-110',
                        )}
                      >
                        {contest.isRegistered && <CheckCircle2 className="h-4 w-4" />}
                        {contest.isRegistered ? 'Registered' : 'Register'}
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-5 border-t border-white/[0.07] pt-3 text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-accent-cyan" /> {contest.durationMinutes} min
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-accent-violet" /> {contest.problemCount} problems
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <Users className="h-3.5 w-3.5 text-slate-500" /> {formatNumber(contest.registeredCount)} registered
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-purple-200">
                    <Zap className="h-3.5 w-3.5 text-accent-magenta" /> {formatNumber(contest.prizeXp)} XP
                  </span>
                </div>

                {isExpanded && expandedDetail?.id === contest.id && (
                  <div className="grid gap-4 border-t border-white/[0.07] pt-4 lg:grid-cols-2">
                    <div className="space-y-2">
                      <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-300">
                        Contest Problems
                      </h3>
                      {expandedDetail.problems.map((p) => (
                        <Link
                          key={p.id}
                          href={`/arena?problem=${p.code}&contest=${contest.id}`}
                          className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#040712]/70 px-3.5 py-2.5 text-xs hover:border-accent-cyan/40"
                        >
                          <span className="text-white">
                            <span className="mr-2 font-mono text-slate-400">{p.code}</span>
                            {p.title}
                          </span>
                          <Badge variant="purple" className="font-mono">{p.points} pts</Badge>
                        </Link>
                      ))}
                    </div>

                    <div className="space-y-2">
                      <h3 className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-slate-300">
                        <Trophy className="h-3.5 w-3.5 text-amber-300" /> Live Standings
                      </h3>
                      {standings.length === 0 ? (
                        <p className="rounded-xl border border-white/[0.06] bg-[#040712]/60 p-4 text-xs text-slate-400">
                          No participants scored yet.
                        </p>
                      ) : (
                        <div className="space-y-1.5">
                          {standings.slice(0, 10).map((row) => (
                            <div
                              key={row.username}
                              className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-[#040712]/60 px-3 py-2 font-mono text-xs"
                            >
                              <span className="text-white">
                                <span className="mr-2 text-amber-300">#{row.rank}</span>@{row.username}
                              </span>
                              <span className="text-emerald-300">
                                {row.score} pts · {row.penaltyMinutes}m
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </GlassCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
