'use client';

import { ArrowRight, Calendar, Clock, Trophy, Users, Zap } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/ui/glass-card';
import { Reveal } from '@/components/ui/reveal';
import { apiFetch } from '@/lib/api';
import { formatNumber } from '@/lib/utils';

interface ApiProblem {
  id: string;
  code: string;
  title: string;
  summary: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  tags: string[];
  xpReward: number;
  acceptanceRate: number;
}

interface ApiContest {
  id: string;
  title: string;
  division: string;
  category: 'ACTIVE' | 'UPCOMING' | 'PAST';
  durationMinutes: number;
  problemCount: number;
  registeredCount: number;
}

interface ApiLeaderRow {
  rank: number;
  username: string;
  displayName: string;
  xp: number;
  solvedCount: number;
  rating: number;
}

export function ShowcaseSections() {
  const [problems, setProblems] = useState<ApiProblem[]>([]);
  const [contests, setContests] = useState<ApiContest[]>([]);
  const [leaders, setLeaders] = useState<ApiLeaderRow[]>([]);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    Promise.all([
      apiFetch<{ items: ApiProblem[] }>('/problems?limit=4&sort=submissions_desc'),
      apiFetch<{ items: ApiContest[] }>('/contests'),
      apiFetch<{ items: ApiLeaderRow[] }>('/leaderboard?limit=5'),
    ])
      .then(([probRes, cntRes, lbRes]) => {
        setProblems(probRes.items);
        setContests(cntRes.items.slice(0, 3));
        setLeaders(lbRes.items);
      })
      .catch(() => setOffline(true));
  }, []);

  return (
    <>
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-accent-cyan">
                Popular Challenges
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Sharpen your algorithmic edge
              </h2>
            </div>
            <Button href="/problems" variant="secondary" size="sm">
              View All Problems
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </div>
        </Reveal>

        {offline ? (
          <GlassCard className="mt-8 border-amber-400/30 bg-amber-500/[0.06] text-xs text-slate-300">
            Live problem feed unavailable — start PostgreSQL, Redis, and the NestJS API server to
            load live challenges from the database.
          </GlassCard>
        ) : problems.length === 0 ? (
          <GlassCard className="mt-8 text-xs text-slate-400">
            No published problems found yet. Run the Prisma seed script to populate the starter
            catalog.
          </GlassCard>
        ) : (
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {problems.map((problem, idx) => {
              const diffVariant =
                problem.difficulty === 'EASY'
                  ? 'success'
                  : problem.difficulty === 'MEDIUM'
                    ? 'warning'
                    : 'danger';
              return (
                <Reveal key={problem.id} delay={idx * 0.06}>
                  <Link href={`/arena?problem=${problem.code}`} className="block h-full">
                    <GlassCard hover className="flex h-full flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs text-slate-400">{problem.code}</span>
                          <div className="flex items-center gap-2">
                            <Badge variant={diffVariant}>{problem.difficulty}</Badge>
                            <Badge variant="purple" className="font-mono">
                              <Zap className="h-3 w-3" aria-hidden="true" />+{problem.xpReward} XP
                            </Badge>
                          </div>
                        </div>
                        <h3 className="mt-3 text-lg font-semibold text-white">{problem.title}</h3>
                        <p className="mt-1.5 text-sm text-slate-400">{problem.summary}</p>
                      </div>
                      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3 text-xs">
                        <div className="flex flex-wrap gap-1.5">
                          {problem.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="rounded-md border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 text-[11px] text-slate-300"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                        <span className="font-mono text-accent-cyan">
                          {problem.acceptanceRate.toFixed(1)}% AC
                        </span>
                      </div>
                    </GlassCard>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        )}
      </section>

      <section className="relative border-y border-white/[0.07] bg-[#050814]/70 py-20">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px neon-border-line opacity-45" />
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <Reveal className="lg:col-span-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-accent-magenta">
                  Live & Upcoming
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
                  Competitive Contests
                </h2>
              </div>
              <Button href="/contests" variant="ghost" size="sm">
                All Contests
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </div>

            <div className="mt-6 space-y-3.5">
              {contests.length === 0 ? (
                <GlassCard className="text-xs text-slate-400">
                  {offline ? 'Start the API to view live contests.' : 'No contests scheduled yet.'}
                </GlassCard>
              ) : (
                contests.map((contest) => (
                  <GlassCard key={contest.id} hover className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold text-white">{contest.title}</h3>
                        <p className="mt-0.5 text-xs text-slate-400">{contest.division}</p>
                      </div>
                      <Badge variant={contest.category === 'ACTIVE' ? 'success' : 'cyan'}>
                        {contest.category}
                      </Badge>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-400">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-accent-violet" aria-hidden="true" />
                        {contest.problemCount} problems
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-accent-cyan" aria-hidden="true" />
                        {contest.durationMinutes} min
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-mono">
                        <Users className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                        {formatNumber(contest.registeredCount)}
                      </span>
                    </div>
                  </GlassCard>
                ))
              )}
            </div>
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-accent-cyan">
                  Live Standings
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
                  Global Leaderboard
                </h2>
              </div>
              <Button href="/leaderboard" variant="ghost" size="sm">
                3D Podium
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </div>

            <GlassCard className="mt-6 space-y-2.5 p-4">
              {leaders.length === 0 ? (
                <p className="text-xs text-slate-400">
                  {offline
                    ? 'Start the API to view live rankings.'
                    : 'No ranked developers yet. Register and solve the first challenge!'}
                </p>
              ) : (
                leaders.map((player) => (
                  <div
                    key={player.username}
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.03] px-3.5 py-2.5"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex w-7 items-center justify-center font-mono text-xs font-bold text-amber-300">
                        {player.rank === 1 ? (
                          <Trophy className="h-4 w-4 text-amber-300" aria-hidden="true" />
                        ) : (
                          `#${player.rank}`
                        )}
                      </span>
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-brand font-mono text-xs font-bold text-white">
                        {player.displayName.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-mono text-xs font-semibold text-white">
                          @{player.username}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          Rating {player.rating} · {player.solvedCount} solved
                        </p>
                      </div>
                    </div>
                    <p className="font-mono text-xs font-bold text-cyan-200">
                      {formatNumber(player.xp)} XP
                    </p>
                  </div>
                ))
              )}
            </GlassCard>
          </Reveal>
        </div>
      </section>
    </>
  );
}
