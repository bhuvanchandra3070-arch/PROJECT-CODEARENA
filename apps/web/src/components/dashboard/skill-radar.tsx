import { GlassCard } from '@/components/ui/glass-card';
import type { SkillMetric } from '@/types/dashboard';

interface SkillBreakdownProps {
  skills: SkillMetric[];
}

export function SkillBreakdown({ skills }: SkillBreakdownProps) {
  return (
    <GlassCard className="flex h-full flex-col">
      <div>
        <h2 className="text-base font-semibold text-white">Topic Mastery Breakdown</h2>
        <p className="mt-0.5 text-xs text-slate-400">
          Algorithmic strength across core problem families (demo)
        </p>
      </div>

      <div className="mt-5 flex-1 space-y-4">
        {skills.map((skill) => (
          <div key={skill.topic}>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-medium text-slate-200">{skill.topic}</span>
              <span className="font-mono text-slate-400">
                <span className="text-cyan-300">{skill.solved}</span>/{skill.total} ·{' '}
                <span className="text-white">{skill.masteryPercent}%</span>
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className="h-full rounded-full bg-gradient-brand transition-all duration-500"
                style={{ width: `${Math.min(Math.max(skill.masteryPercent, 0), 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </GlassCard>
  );
}
