import { Trophy } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { GlassCard } from '@/components/ui/glass-card';
import { cn, formatNumber } from '@/lib/utils';
import type { LeaderboardEntry } from '@/types/dashboard';

interface LeaderboardPreviewProps {
  entries: LeaderboardEntry[];
}

export function LeaderboardPreview({ entries }: LeaderboardPreviewProps) {
  return (
    <GlassCard className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-white">Global Leaderboard</h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Real-time WebSocket rankings connect in Phase 9
          </p>
        </div>
        <Trophy className="h-4 w-4 text-amber-300" aria-hidden="true" />
      </div>

      <div className="mt-4 flex-1 space-y-2">
        {entries.map((entry) => (
          <div
            key={entry.handle}
            className={cn(
              'flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition',
              entry.isCurrentUser
                ? 'border-accent-cyan/40 bg-accent-cyan/[0.08]'
                : 'border-white/[0.06] bg-white/[0.025] hover:bg-white/[0.05]',
            )}
          >
            <div className="flex min-w-0 items-center gap-3">
              <span
                className={cn(
                  'w-10 shrink-0 font-mono text-xs font-bold',
                  entry.rank === 1
                    ? 'text-amber-300'
                    : entry.rank === 2
                      ? 'text-slate-200'
                      : entry.rank === 3
                        ? 'text-orange-300'
                        : 'text-slate-400',
                )}
              >
                #{entry.rank}
              </span>
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 truncate font-mono text-xs font-semibold text-white">
                  {entry.handle}
                  {entry.isCurrentUser && (
                    <Badge variant="cyan" className="px-1.5 py-0 text-[9px]">
                      You (Demo)
                    </Badge>
                  )}
                </p>
                <p className="text-[11px] text-slate-500">
                  {entry.countryCode} · {entry.solved} solved
                </p>
              </div>
            </div>

            <div className="shrink-0 text-right">
              <p className="font-mono text-xs font-bold text-white">
                {formatNumber(entry.rating)}
              </p>
              <p
                className={cn(
                  'font-mono text-[10px] font-medium',
                  entry.delta >= 0 ? 'text-emerald-300' : 'text-rose-300',
                )}
              >
                {entry.delta >= 0 ? `+${entry.delta}` : entry.delta}
              </p>
            </div>
          </div>
        ))}
      </div>
    </GlassCard>
  );
}
