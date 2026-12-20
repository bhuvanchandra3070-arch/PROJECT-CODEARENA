import { Activity, Award, Code2, Database, Lock, Trophy } from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { Reveal } from '@/components/ui/reveal';

const FEATURES = [
  {
    icon: Lock,
    title: 'Isolated Judge Workers',
    description:
      'Untrusted submissions will execute inside ephemeral containers with CPU, memory, PID, and zero-network guardrails—never inside the API process.',
    accent: 'border-accent-cyan/30 bg-accent-cyan/10 text-accent-cyan',
    phase: 'Phase 6',
  },
  {
    icon: Code2,
    title: 'Monaco Editor Workspace',
    description:
      'Split-pane IDE experience supporting TypeScript, Python, Java, and C++ with starter templates, formatting, and keyboard shortcuts.',
    accent: 'border-accent-purple/30 bg-accent-purple/15 text-purple-200',
    phase: 'Built · Demo',
  },
  {
    icon: Trophy,
    title: 'Automated Contests',
    description:
      'Scheduled rounds that open, evaluate hidden test suites via BullMQ queues, calculate rating deltas, and close automatically.',
    accent: 'border-accent-magenta/30 bg-accent-magenta/10 text-pink-200',
    phase: 'Phase 8',
  },
  {
    icon: Activity,
    title: 'Real-Time Leaderboards',
    description:
      'Redis Sorted Sets paired with NestJS WebSockets for low-latency global and weekly ranking updates during active competitions.',
    accent: 'border-accent-blue/30 bg-accent-blue/15 text-sky-200',
    phase: 'Phase 9',
  },
  {
    icon: Database,
    title: 'Normalized PostgreSQL Core',
    description:
      'Prisma-managed relational schema covering users, problems, hidden test cases, submission verdicts, contests, and achievements.',
    accent: 'border-accent-cyan/30 bg-accent-cyan/10 text-accent-cyan',
    phase: 'Phase 2',
  },
  {
    icon: Award,
    title: 'Skills & Achievements',
    description:
      'Track topic mastery, daily coding streaks, acceptance rates, and unlockable badges backed by verified submission history.',
    accent: 'border-accent-purple/30 bg-accent-purple/15 text-purple-200',
    phase: 'Phase 10',
  },
];

export function FeatureGrid() {
  return (
    <section
      id="features"
      className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8"
    >
      <Reveal>
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-accent-cyan">
            Platform Capabilities
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Engineered like a <span className="text-gradient-brand">production judge</span> from day one
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
            Every module is decomposed into clean workspace boundaries so frontend UI, NestJS APIs,
            and sandboxed code execution scale independently.
          </p>
        </div>
      </Reveal>

      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature, idx) => {
          const Icon = feature.icon;
          return (
            <Reveal key={feature.title} delay={idx * 0.05}>
              <GlassCard hover className="group relative flex h-full flex-col overflow-hidden">
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px opacity-0 transition-opacity duration-300 neon-border-line group-hover:opacity-100" />
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl border ${feature.accent}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-0.5 font-mono text-[10px] text-slate-400">
                    {feature.phase}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-base font-semibold text-white">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {feature.description}
                </p>
              </GlassCard>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
