import { ArrowRight, CheckCircle2, Server } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/ui/glass-card';
import { Reveal } from '@/components/ui/reveal';

const PLATFORM_MILESTONES = [
  {
    phase: 'Module 01',
    title: 'Cyberpunk 3D Frontend',
    summary: 'Next.js 15, React 19, Three.js Cyber Core, 3D podium, responsive glassmorphism UI.',
  },
  {
    phase: 'Module 02',
    title: 'NestJS API & PostgreSQL',
    summary: 'Normalized 15-model Prisma schema, validation pipes, Swagger docs, and health probes.',
  },
  {
    phase: 'Module 03',
    title: 'Auth, Cookies & CSRF',
    summary: 'Argon/bcrypt hashing, rotating HttpOnly refresh tokens, CSRF double-submit & RBAC.',
  },
  {
    phase: 'Module 04',
    title: 'Problems & Monaco Arena',
    summary: 'Searchable catalog, hidden test protection, Monaco IDE for Python, C++20, and Java 21.',
  },
  {
    phase: 'Module 05',
    title: 'Isolated Judge Workers',
    summary: 'BullMQ queue executing untrusted code in hardened Docker containers or Judge0.',
  },
  {
    phase: 'Module 06',
    title: 'Contests & Live Rankings',
    summary: 'Socket.IO live verdicts, standings, global/weekly/monthly leaderboards & achievements.',
  },
];

const ARCH_LAYERS = [
  {
    layer: 'Frontend',
    stack: 'Next.js 15 · React 19 · Three.js · Tailwind · Monaco',
    note: 'App Router shell, holographic glass tokens, accessible 3D & IDE views.',
  },
  {
    layer: 'Backend API',
    stack: 'NestJS · REST · WebSockets · Prisma ORM',
    note: 'Modular domain services, validation pipes, RBAC, centralized exceptions.',
  },
  {
    layer: 'State & Queues',
    stack: 'PostgreSQL 16 · Redis 7 · BullMQ',
    note: 'Transactional truth in Postgres; low-latency queues and rankings in Redis.',
  },
  {
    layer: 'Judge Runtime',
    stack: 'Docker · Non-Root Ephemeral Runners',
    note: 'Strict CPU/memory/PID limits with disabled networking for TS, Py, Java, C++.',
  },
];

export function RoadmapSection() {
  return (
    <>
      <section
        id="architecture"
        className="relative border-y border-white/[0.07] bg-[#050814]/70 py-20"
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px neon-border-line opacity-50" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <Reveal className="lg:col-span-5">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-purple-300">
                System Blueprint
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white">
                Clean separation between UI, API, and untrusted execution
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-400">
                CodeArena uses an npm-workspaces monorepo (
                <code className="font-mono text-xs text-slate-300">apps/web</code>,{' '}
                <code className="font-mono text-xs text-slate-300">apps/api</code>,{' '}
                <code className="font-mono text-xs text-slate-300">apps/judge-worker</code>,{' '}
                <code className="font-mono text-xs text-slate-300">packages/shared</code>)
                documented in{' '}
                <code className="rounded bg-white/[0.07] px-1.5 py-0.5 font-mono text-xs text-cyan-200">
                  docs/ARCHITECTURE.md
                </code>
                .
              </p>
              <div className="mt-6">
                <Button href="/dashboard" variant="secondary">
                  Explore Dashboard
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </Reveal>

            <div className="grid gap-3.5 lg:col-span-7">
              {ARCH_LAYERS.map((item, idx) => (
                <Reveal key={item.layer} delay={idx * 0.05}>
                  <GlassCard
                    hover
                    className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-accent-cyan/30 bg-accent-cyan/10 text-accent-cyan">
                        <Server className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div>
                        <h3 className="font-display text-sm font-semibold text-white">
                          {item.layer}
                        </h3>
                        <p className="text-xs text-slate-400">{item.note}</p>
                      </div>
                    </div>
                    <span className="font-mono text-[11px] text-purple-200 sm:text-right">
                      {item.stack}
                    </span>
                  </GlassCard>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="roadmap" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-accent-cyan">
                Phased Delivery
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white">
                First 6 engineering milestones
              </h2>
            </div>
            <Badge variant="purple" className="font-mono">
              Phases 7–12 cover Judging, Contests, Rankings, Profiles, Security & Deploy
            </Badge>
          </div>
        </Reveal>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PLATFORM_MILESTONES.map((step, idx) => (
            <Reveal key={step.phase} delay={idx * 0.04}>
              <GlassCard
                hover
                className="h-full border-accent-cyan/30 bg-accent-cyan/[0.04]"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-slate-300">
                    {step.phase}
                  </span>
                  <Badge variant="cyan">
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    Implemented
                  </Badge>
                </div>
                <h3 className="mt-3 font-display text-base font-semibold text-white">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{step.summary}</p>
              </GlassCard>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
