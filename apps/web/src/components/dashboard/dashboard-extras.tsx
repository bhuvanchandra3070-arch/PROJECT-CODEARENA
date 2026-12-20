import { ArrowRight, Award, Flame, Shield, Star, Target, Trophy, Zap, Cpu, Crown } from 'lucide-react';
import Link from 'next/link';
import type { ComponentType } from 'react';
import { Badge } from '@/components/ui/badge';
import { GlassCard } from '@/components/ui/glass-card';
import { ProgressRing } from '@/components/ui/progress-ring';
import { formatNumber } from '@/lib/utils';
import type { DeveloperProfileSummary } from '@/types/dashboard';
import type { AchievementBadge, ProblemRecord, WeeklyActivityPoint } from '@/types/platform';

const ACH_ICONS: Record<AchievementBadge['iconName'], ComponentType<{ className?: string }>> = {
  Zap,
  Flame,
  Trophy,
  Cpu,
  Shield,
  Star,
  Target,
  Crown,
};

export function ProfileGoalRow({
  profile,
  level,
  xp,
  xpNextLevel,
  dailySolved,
  dailyTarget,
}: {
  profile: DeveloperProfileSummary;
  level: number;
  xp: number;
  xpNextLevel: number;
  dailySolved: number;
  dailyTarget: number;
}) {
  const xpPercent = Math.min(Math.round((xp / Math.max(xpNextLevel, 1)) * 100), 100);

  return (
    <section className="grid gap-5 xl:grid-cols-12">
      <GlassCard className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center xl:col-span-8">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-accent-cyan/40 bg-gradient-brand font-display text-xl font-bold text-white shadow-glow-purple">
            AM
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold text-white">{profile.displayName}</h2>
              <Badge variant="cyan" className="font-mono">
                LVL {level}
              </Badge>
              <Badge variant="purple">{profile.tier}</Badge>
            </div>
            <p className="mt-1 font-mono text-xs text-slate-400">
              @{profile.handle} · {formatNumber(xp)} total XP · #{formatNumber(profile.globalRank)} global
            </p>
            <div className="mt-3 w-full max-w-md">
              <div className="mb-1 flex justify-between font-mono text-[10px] text-slate-400">
                <span>XP Progress</span>
                <span className="text-cyan-300">
                  {formatNumber(xp)} / {formatNumber(xpNextLevel)} ({xpPercent}%)
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.08]">
                <div
                  className="h-full rounded-full bg-gradient-cyber transition-all duration-700"
                  style={{ width: `${xpPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>
        <Link
          href="/profile"
          className="inline-flex items-center gap-1.5 self-start rounded-xl border border-white/15 bg-white/[0.05] px-3.5 py-2 text-xs font-semibold text-slate-100 transition hover:border-accent-cyan/40 hover:bg-white/[0.09] sm:self-center"
        >
          View Profile
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </GlassCard>

      <GlassCard className="flex items-center justify-between gap-4 xl:col-span-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent-magenta">
            Daily Coding Goal
          </p>
          <h3 className="mt-1 text-base font-semibold text-white">
            {dailySolved}/{dailyTarget} solved today
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            Solve {Math.max(dailyTarget - dailySolved, 0)} more problem to extend your{' '}
            <span className="font-mono text-amber-300">{profile.streakDays}d</span> streak.
          </p>
        </div>
        <ProgressRing
          value={dailySolved}
          max={dailyTarget}
          size={92}
          strokeWidth={8}
          label={`${Math.round((dailySolved / Math.max(dailyTarget, 1)) * 100)}%`}
          sublabel="GOAL"
        />
      </GlassCard>
    </section>
  );
}

export function WeeklyAndDifficultyRow({
  weekly,
  profile,
}: {
  weekly: WeeklyActivityPoint[];
  profile: DeveloperProfileSummary;
}) {
  const maxSolved = Math.max(...weekly.map((w) => w.solved), 1);
  const diffEntries = [
    { label: 'Easy', color: 'bg-emerald-400', text: 'text-emerald-300', ...profile.solvedByDifficulty.Easy },
    { label: 'Medium', color: 'bg-amber-400', text: 'text-amber-300', ...profile.solvedByDifficulty.Medium },
    { label: 'Hard', color: 'bg-rose-400', text: 'text-rose-300', ...profile.solvedByDifficulty.Hard },
  ];

  return (
    <section className="grid gap-5 xl:grid-cols-12">
      <GlassCard className="flex flex-col justify-between xl:col-span-7">
        <div>
          <h2 className="text-base font-semibold text-white">Weekly Activity & XP</h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Problems solved per day over the last 7 days (demo)
          </p>
        </div>

        <div className="mt-6 grid h-44 grid-cols-7 items-end gap-3">
          {weekly.map((point) => {
            const heightPct = Math.max((point.solved / maxSolved) * 100, 10);
            return (
              <div key={point.day} className="group flex h-full flex-col items-center justify-end gap-2">
                <span className="font-mono text-[10px] text-cyan-300 opacity-80 group-hover:opacity-100">
                  {point.solved}
                </span>
                <div className="relative flex h-28 w-full max-w-[38px] items-end overflow-hidden rounded-lg bg-white/[0.05]">
                  <div
                    className="w-full rounded-t-lg bg-gradient-brand transition-all duration-500 group-hover:brightness-125"
                    style={{ height: `${heightPct}%` }}
                    title={`${point.day}: ${point.solved} solved, +${point.xp} XP (demo)`}
                  />
                </div>
                <span className="font-mono text-[10px] text-slate-400">{point.day}</span>
              </div>
            );
          })}
        </div>
      </GlassCard>

      <GlassCard className="flex flex-col justify-between xl:col-span-5">
        <div>
          <h2 className="text-base font-semibold text-white">Difficulty Distribution</h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Solved ratio across Easy, Medium, and Hard pools (demo)
          </p>
        </div>

        <div className="mt-5 space-y-4">
          {diffEntries.map((item) => {
            const pct = Math.round((item.solved / Math.max(item.total, 1)) * 100);
            return (
              <div key={item.label}>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className={`font-semibold ${item.text}`}>{item.label}</span>
                  <span className="font-mono text-slate-300">
                    {item.solved} / {item.total} ({pct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                  <div
                    className={`h-full rounded-full ${item.color} transition-all duration-700`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </GlassCard>
    </section>
  );
}

export function RecommendedAndBadgesRow({
  problems,
  badges,
}: {
  problems: ProblemRecord[];
  badges: AchievementBadge[];
}) {
  const recommended = problems.filter((p) => p.status !== 'Solved').slice(0, 3);
  const featuredBadges = badges.slice(0, 4);

  return (
    <section className="grid gap-5 xl:grid-cols-12">
      <GlassCard className="xl:col-span-7">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-white">Recommended Next Challenges</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Launch straight into the Monaco coding workspace
            </p>
          </div>
          <Link href="/problems" className="text-xs font-medium text-accent-cyan hover:underline">
            Explorer →
          </Link>
        </div>

        <div className="mt-4 space-y-2.5">
          {recommended.map((prob) => (
            <Link
              key={prob.id}
              href={`/arena?problem=${prob.id}`}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/[0.03] px-4 py-3 transition hover:border-accent-cyan/35 hover:bg-white/[0.06]"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] text-slate-500">{prob.id}</span>
                  <span className="text-sm font-semibold text-white">{prob.title}</span>
                </div>
                <p className="mt-0.5 text-xs text-slate-400">{prob.topics.join(' · ')}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge
                  variant={
                    prob.difficulty === 'Easy'
                      ? 'success'
                      : prob.difficulty === 'Medium'
                        ? 'warning'
                        : 'danger'
                  }
                >
                  {prob.difficulty}
                </Badge>
                <span className="font-mono text-xs text-purple-200">+{prob.xpReward} XP</span>
              </div>
            </Link>
          ))}
        </div>
      </GlassCard>

      <GlassCard className="xl:col-span-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-white">Achievement Badges</h2>
            <p className="mt-0.5 text-xs text-slate-400">Recent unlocked honors (demo)</p>
          </div>
          <Link href="/profile" className="inline-flex items-center gap-1 text-xs text-accent-cyan hover:underline">
            <Award className="h-3.5 w-3.5" aria-hidden="true" />
            All
          </Link>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          {featuredBadges.map((badge) => {
            const Icon = ACH_ICONS[badge.iconName];
            return (
              <div
                key={badge.id}
                className="rounded-xl border border-accent-purple/30 bg-accent-purple/[0.08] p-3"
              >
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-brand text-white">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-white">{badge.title}</p>
                    <p className="font-mono text-[10px] text-cyan-300">{badge.rarity}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </GlassCard>
    </section>
  );
}
