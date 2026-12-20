import { GlassCard } from '@/components/ui/glass-card';

interface ActivityHeatmapProps {
  matrix: number[][];
}

const INTENSITY_CLASSES: string[] = [
  'bg-white/[0.05] border-white/[0.04]',
  'bg-purple-900/60 border-purple-700/40',
  'bg-purple-600/70 border-purple-500/40',
  'bg-indigo-500/80 border-cyan-400/30',
  'bg-accent-cyan border-cyan-200/50 shadow-[0_0_8px_rgba(34,211,238,0.4)]',
];

const DAY_LABELS = ['Mon', '', 'Wed', '', 'Fri', '', ''];

export function ActivityHeatmap({ matrix }: ActivityHeatmapProps) {
  const totalSubmissions = matrix.reduce(
    (sum, week) => sum + week.reduce((weekSum, level) => weekSum + level, 0),
    0,
  );

  return (
    <GlassCard className="flex h-full flex-col justify-between">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-white">Coding Activity Heatmap</h2>
          <p className="mt-0.5 text-xs text-slate-400">
            16-week consistency grid · <span className="font-mono text-cyan-300">{totalSubmissions}</span> weighted demo points
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
          <span>Less</span>
          {INTENSITY_CLASSES.map((cls, idx) => (
            <span key={idx} className={`h-3 w-3 rounded-[3px] border ${cls}`} />
          ))}
          <span>More</span>
        </div>
      </div>

      <div className="mt-5 overflow-x-auto pb-1">
        <div className="inline-flex gap-2">
          <div className="flex flex-col justify-between py-0.5 pr-1 font-mono text-[9px] text-slate-500">
            {DAY_LABELS.map((label, idx) => (
              <span key={idx} className="flex h-4 items-center">
                {label}
              </span>
            ))}
          </div>

          <div className="flex gap-1.5" role="grid" aria-label="16-week demo coding activity">
            {matrix.map((week, weekIdx) => (
              <div key={weekIdx} className="flex flex-col gap-1.5">
                {week.map((level, dayIdx) => {
                  const colorClass = INTENSITY_CLASSES[level] ?? INTENSITY_CLASSES[0];
                  return (
                    <div
                      key={`${weekIdx}-${dayIdx}`}
                      title={`Week ${weekIdx + 1}, Day ${dayIdx + 1} · Activity level ${level}/4 (demo)`}
                      className={`h-4 w-4 rounded-[4px] border transition-transform duration-150 hover:scale-110 ${colorClass}`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <p className="mt-4 border-t border-white/[0.06] pt-3 text-xs text-slate-500">
        Deterministic demo pattern shown so server and client renders stay identical.
      </p>
    </GlassCard>
  );
}
