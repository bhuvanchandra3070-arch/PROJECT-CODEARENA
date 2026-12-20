import { Calendar, Clock, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { GlassCard } from '@/components/ui/glass-card';
import { formatNumber } from '@/lib/utils';
import type { ContestItem } from '@/types/dashboard';

interface UpcomingContestsProps {
  contests: ContestItem[];
}

export function UpcomingContests({ contests }: UpcomingContestsProps) {
  return (
    <GlassCard className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-white">Contests Arena</h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Live & scheduled rounds · Registration opens in Phase 8
          </p>
        </div>
        <Badge variant="neutral" className="font-mono">
          DEMO
        </Badge>
      </div>

      <div className="mt-4 flex-1 space-y-3">
        {contests.map((contest) => {
          const isLive = contest.status === 'LIVE';
          return (
            <div
              key={contest.id}
              className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5 transition hover:border-accent-cyan/30 hover:bg-white/[0.05]"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-white">{contest.title}</h3>
                  <p className="mt-0.5 text-[11px] text-slate-400">{contest.division}</p>
                </div>
                <Badge variant={isLive ? 'success' : contest.status === 'REGISTERING' ? 'cyan' : 'neutral'}>
                  {isLive && <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />}
                  {contest.status}
                </Badge>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] text-slate-400">
                <span className="inline-flex items-center gap-1.5 font-mono text-slate-300">
                  <Calendar className="h-3.5 w-3.5 text-accent-purple" aria-hidden="true" />
                  {contest.startsIn}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-accent-cyan" aria-hidden="true" />
                  {contest.duration}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                  {formatNumber(contest.registeredCount)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </GlassCard>
  );
}
