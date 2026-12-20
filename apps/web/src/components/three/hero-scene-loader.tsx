'use client';

import dynamic from 'next/dynamic';
import { SceneErrorBoundary } from '@/components/three/scene-error-boundary';
import { useCanRender3D } from '@/lib/webgl';

const HeroArenaCanvas = dynamic(
  () => import('@/components/three/hero-arena-canvas').then((mod) => mod.HeroArenaCanvas),
  { ssr: false },
);

function HolographicFallback() {
  return (
    <div
      aria-hidden="true"
      className="relative flex h-full w-full items-center justify-center overflow-hidden"
    >
      <div className="h-72 w-72 rounded-full border border-accent-cyan/40 bg-gradient-to-tr from-accent-purple/25 via-accent-magenta/10 to-accent-cyan/25 blur-[1px] sm:h-96 sm:w-96" />
      <div className="absolute h-56 w-56 rotate-45 rounded-3xl border border-accent-purple/45 bg-[#080c1c]/40 sm:h-72 sm:w-72" />
      <div className="absolute h-36 w-36 rounded-full bg-accent-cyan/15 blur-2xl" />
      <span className="absolute font-mono text-xs font-bold tracking-[0.35em] text-cyan-200/80">
        CODEARENA
      </span>
    </div>
  );
}

export function HeroSceneLoader() {
  const { ready, supported, reducedMotion } = useCanRender3D();

  if (!ready || !supported || reducedMotion) {
    return <HolographicFallback />;
  }

  return (
    <SceneErrorBoundary fallback={<HolographicFallback />}>
      <HeroArenaCanvas />
    </SceneErrorBoundary>
  );
}
