import { CheckCircle2, Globe2, TrendingUp, Zap } from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { formatNumber } from '@/lib/utils';
import type { DeveloperProfileSummary } from '@/types/dashboard';

interface StatsGridProps {
  profile: DeveloperProfileSummary;
}

export function StatsGrid({ profile }: StatsGridProps) {
  const percentile = (
    ((profile.totalParticipants - profile.globalRank) / profile.totalParticipants) *
    100
  ).toFixed(1);

  const cards = [
    {
      label: 'Arena Rating',
      value: formatNumber(profile.rating),
      subtext: `Peak ${formatNumber(profile.maxRating)} · ${profile.tier}`,
      delta: `+${profile.weeklyDeltaRating} this week`,
      icon: Zap,
      accent: 'text-accent-purple bg-accent-purple/15 border-accent-purple/30',
      deltaClass: 'text-emerald-300',
    },
    {
      label: 'Problems Solved',
      value: formatNumber(profile.solvedTotal),
      subtext: `E ${profile.solvedByDifficulty.Easy.solved} · M ${profile.solvedByDifficulty.Medium.solved} · H ${profile.solvedByDifficulty.Hard.solved}`,
      delta: `+${profile.weeklyDeltaSolved} this week`,
      icon: CheckCircle2,
      accent: 'text-accent-cyan bg-accent-cyan/15 border-accent-cyan/30',
      deltaClass: 'text-cyan-300',
    },
    {
      label: 'Global Rank',
      value: `#${formatNumber(profile.globalRank)}`,
      subtext: `of ${formatNumber(profile.totalParticipants)} developers`,
      delta: `Top ${percentile}%`,
      icon: Globe2,
      accent: 'text-indigo-300 bg-indigo-500/15 border-indigo-400/30',
      deltaClass: 'text-indigo-200',
    },
    {
      label: 'Acceptance Rate',
      value: `${profile.acceptanceRate.toFixed(1)}%`,
      subtext: `${profile.streakDays}-day active coding streak`,
      delta: 'Steady',
      icon: TrendingUp,
      accent: 'text-emerald-300 bg-emerald-500/15 border-emerald-400/30',
      deltaClass: 'text-emerald-300',
    },
  ];

  return (
    <section aria-label="Key developer metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <GlassCard key={card.label} hover className="relative overflow-hidden">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  {card.label}
                </p>
                <p className="mt-2 font-mono text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  {card.value}
                </p>
              </div>
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${card.accent}`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/[0.06] pt-3 text-xs">
              <span className="truncate text-slate-400">{card.subtext}</span>
              <span className={`shrink-0 font-mono font-semibold ${card.deltaClass}`}>
                {card.delta}
              </span>
            </div>
          </GlassCard>
        );
      })}
    </section>
  );
}
