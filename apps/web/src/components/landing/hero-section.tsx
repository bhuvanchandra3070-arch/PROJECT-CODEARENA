'use client';

import gsap from 'gsap';
import { ArrowRight, Compass, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { HeroSceneLoader } from '@/components/three/hero-scene-loader';
import { AnimatedCounter } from '@/components/ui/animated-counter';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { apiFetch } from '@/lib/api';
import { usePrefersReducedMotion } from '@/lib/webgl';

interface PlatformStats {
  totalUsers: number;
  totalProblems: number;
  totalSubmissions: number;
  totalContests: number;
}

export function HeroSection() {
  const containerRef = useRef<HTMLElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const [stats, setStats] = useState<PlatformStats | null>(null);

  useEffect(() => {
    apiFetch<PlatformStats>('/problems/stats/platform')
      .then(setStats)
      .catch(() => setStats(null));
  }, []);

  useEffect(() => {
    if (reducedMotion || !containerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('[data-hero-stagger]', {
        y: 22,
        opacity: 0,
        duration: 0.72,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, containerRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const statItems = [
    { label: 'Registered Developers', value: stats?.totalUsers, note: stats ? 'Live DB' : 'API offline' },
    { label: 'Published Problems', value: stats?.totalProblems, note: stats ? 'Live DB' : 'API offline' },
    { label: 'Total Submissions', value: stats?.totalSubmissions, note: stats ? 'Live DB' : 'API offline' },
    { label: 'Active & Past Contests', value: stats?.totalContests, note: stats ? 'Live DB' : 'API offline' },
  ];

  return (
    <section
      ref={containerRef}
      className="relative overflow-hidden border-b border-white/[0.08] bg-grid-pattern"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-accent-purple/[0.1] via-transparent to-arena-bg"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-10 h-80 w-80 rounded-full bg-accent-purple/20 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-20 h-96 w-96 rounded-full bg-accent-cyan/15 blur-[130px]"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:min-h-[640px] lg:grid-cols-12 lg:px-8 lg:py-20">
        <div className="relative z-10 lg:col-span-6">
          <div data-hero-stagger="">
            <Badge variant="cyan" className="mb-5 px-3 py-1 font-mono text-[11px]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              FULL-STACK COMPETITIVE PROGRAMMING ARENA
            </Badge>
          </div>

          <h1
            data-hero-stagger=""
            className="font-display text-4xl font-bold uppercase leading-[1.03] tracking-tight text-white sm:text-5xl lg:text-6xl"
          >
            Enter the Arena.{' '}
            <span className="text-gradient-cyber block">Master the Code.</span>
          </h1>

          <p
            data-hero-stagger=""
            className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg"
          >
            Solve real algorithmic challenges, execute C++, Java, and Python in isolated judge
            workers, battle in live contests, and climb the real-time 3D leaderboard.
          </p>

          <div data-hero-stagger="" className="mt-8 flex flex-wrap items-center gap-3.5">
            <Button href="/arena" size="lg" className="shadow-glow-cyan">
              Start Coding
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button href="/problems" variant="secondary" size="lg">
              <Compass className="h-4 w-4 text-accent-cyan" aria-hidden="true" />
              Explore Challenges
            </Button>
          </div>
        </div>

        <div className="relative z-0 h-[340px] w-full sm:h-[420px] lg:col-span-6 lg:h-[520px]">
          <HeroSceneLoader />
        </div>
      </div>

      {/* Live DB stats bar */}
      <div className="relative border-t border-white/[0.08] bg-[#050814]/80 backdrop-blur-xl">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-7 sm:px-6 lg:grid-cols-4 lg:px-8">
          {statItems.map((item) => (
            <div key={item.label} className="text-center lg:text-left">
              <p className="font-mono text-2xl font-bold text-white sm:text-3xl">
                {item.value !== undefined ? (
                  <AnimatedCounter value={item.value} />
                ) : (
                  <span className="text-slate-500">—</span>
                )}
              </p>
              <p className="mt-1 text-xs font-medium text-slate-300">{item.label}</p>
              <p className="font-mono text-[10px] uppercase tracking-wider text-accent-cyan/70">
                {item.note}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
