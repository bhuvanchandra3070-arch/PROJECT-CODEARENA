import { ArrowRight, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { CodePreview } from '@/components/landing/code-preview';
import { FeatureGrid } from '@/components/landing/feature-grid';
import { HeroSection } from '@/components/landing/hero-section';
import { LandingNav } from '@/components/landing/landing-nav';
import { RoadmapSection } from '@/components/landing/roadmap-section';
import { ShowcaseSections } from '@/components/landing/showcase-sections';
import { BrandLogo } from '@/components/layout/brand-logo';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Reveal } from '@/components/ui/reveal';
import { ScrollProgressBar } from '@/components/ui/scroll-progress';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-cyber-mesh">
      <ScrollProgressBar />
      <LandingNav />
      <main>
        <HeroSection />
        <ShowcaseSections />
        <FeatureGrid />

        {/* Interactive syntax-highlighted multi-language snippet */}
        <section className="mx-auto max-w-5xl px-4 pb-20 sm:px-6 lg:px-8">
          <Reveal>
            <div className="mb-8 text-center">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-accent-cyan">
                Multi-Language Preview
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
                Switch seamlessly between C++, Python, and TypeScript
              </h2>
            </div>
            <CodePreview />
          </Reveal>
        </section>

        <RoadmapSection />

        {/* Final holographic CTA band */}
        <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
          <Reveal>
            <div className="glass-holo relative overflow-hidden border-accent-cyan/30 px-6 py-14 text-center sm:px-12">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px neon-border-line" />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-0 h-56 w-[420px] -translate-x-1/2 rounded-full bg-accent-purple/20 blur-[100px]"
              />
              <div className="relative z-10 mx-auto max-w-2xl">
                <Badge variant="cyan" className="mb-4 font-mono">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  READY TO COMPETE
                </Badge>
                <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  Enter the Arena.{' '}
                  <span className="text-gradient-cyber">Engineer Your Potential.</span>
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                  Explore the problem catalog, launch the interactive Monaco workspace, or climb
                  the 3D leaderboard preview.
                </p>
                <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
                  <Button href="/arena" size="lg">
                    Open Code Arena
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button href="/leaderboard" variant="secondary" size="lg">
                    View 3D Leaderboard
                  </Button>
                </div>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="relative border-t border-white/[0.08] bg-[#03040a]/95 py-12">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px neon-border-line opacity-60" />
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 md:grid-cols-4 lg:px-8">
          <div className="md:col-span-2">
            <BrandLogo href="/" />
            <p className="mt-4 max-w-sm text-xs leading-relaxed text-slate-400">
              CodeArena is a futuristic competitive programming platform built with Next.js 15,
              React 19, Three.js, React Three Fiber, Tailwind CSS, and Monaco Editor. Current UI
              uses labeled demo data until backend services launch.
            </p>
          </div>
          <div>
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-200">
              Platform
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-slate-400">
              <li><Link href="/dashboard" className="transition hover:text-accent-cyan">Dashboard</Link></li>
              <li><Link href="/problems" className="transition hover:text-accent-cyan">Problem Explorer</Link></li>
              <li><Link href="/arena" className="transition hover:text-accent-cyan">Code Arena</Link></li>
              <li><Link href="/contests" className="transition hover:text-accent-cyan">Contests</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-200">
              Community
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-slate-400">
              <li><Link href="/leaderboard" className="transition hover:text-accent-cyan">3D Leaderboard</Link></li>
              <li><Link href="/profile" className="transition hover:text-accent-cyan">Developer Profile</Link></li>
              <li><a href="#architecture" className="transition hover:text-accent-cyan">Architecture</a></li>
              <li><a href="#roadmap" className="transition hover:text-accent-cyan">Roadmap</a></li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
