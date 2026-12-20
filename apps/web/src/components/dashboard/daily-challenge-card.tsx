import Link from 'next/link';
import { Clock, Cpu, Sparkles, Tag } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { GlassCard } from '@/components/ui/glass-card';
import type { DailyChallenge } from '@/types/dashboard';

interface DailyChallengeCardProps {
  challenge: DailyChallenge;
}

export function DailyChallengeCard({ challenge }: DailyChallengeCardProps) {
  const difficultyVariant =
    challenge.difficulty === 'Easy'
      ? 'success'
      : challenge.difficulty === 'Medium'
        ? 'warning'
        : 'danger';

  return (
    <GlassCard className="relative flex h-full flex-col justify-between overflow-hidden border-accent-purple/30 bg-gradient-to-br from-accent-purple/[0.14] via-[#090f22]/90 to-accent-cyan/[0.08]">
      <div>
        <div className="flex items-center justify-between gap-2">
          <Badge variant="purple">
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            Daily Spotlight · {challenge.id}
          </Badge>
          <Badge variant={difficultyVariant}>{challenge.difficulty}</Badge>
        </div>

        <h2 className="mt-4 text-xl font-bold leading-snug text-white">{challenge.title}</h2>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {challenge.topics.map((topic) => (
            <span
              key={topic}
              className="inline-flex items-center gap-1 rounded-md border border-white/[0.08] bg-white/[0.05] px-2 py-0.5 text-[11px] text-slate-300"
            >
              <Tag className="h-3 w-3 text-accent-cyan" aria-hidden="true" />
              {topic}
            </span>
          ))}
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl border border-white/[0.08] bg-[#040712]/50 p-3 text-xs">
          <div className="flex items-center gap-2 text-slate-300">
            <Clock className="h-4 w-4 text-accent-cyan" aria-hidden="true" />
            <div>
              <p className="text-[10px] uppercase tracking-wider text-slate-500">Time Limit</p>
              <p className="font-mono font-semibold text-white">{challenge.timeLimitLabel}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-slate-300">
            <Cpu className="h-4 w-4 text-purple-300" aria-hidden="true" />
            <div>
              <p className="text-[10px] uppercase tracking-wider text-slate-500">Memory</p>
              <p className="font-mono font-semibold text-white">{challenge.memoryLimitLabel}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
        <div className="text-xs">
          <p className="text-slate-400">
            Reward <span className="font-mono font-semibold text-accent-cyan">+{challenge.points} XP</span>
          </p>
          <p className="font-mono text-[11px] text-slate-500">
            {challenge.acceptancePercent}% acceptance (demo)
          </p>
        </div>

        <Link
          href={`/arena?problem=${challenge.id}`}
          className="rounded-xl bg-gradient-brand px-3.5 py-2 text-xs font-semibold text-white shadow-glow-purple transition hover:brightness-110"
        >
          Open Arena →
        </Link>
      </div>
    </GlassCard>
  );
}
