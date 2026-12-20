'use client';

import { Crown } from 'lucide-react';
import dynamic from 'next/dynamic';
import { SceneErrorBoundary } from '@/components/three/scene-error-boundary';
import { formatNumber } from '@/lib/utils';
import { useCanRender3D } from '@/lib/webgl';
import type { RankedPlayer } from '@/types/platform';

interface PodiumProps {
  topThree: RankedPlayer[];
}

const LazyPodiumScene = dynamic(
  () => import('@/components/three/leaderboard-podium-canvas').then((mod) => mod.PodiumScene),
  { ssr: false },
);

function PodiumFallback({ topThree }: PodiumProps) {
  const ordered = [topThree[1], topThree[0], topThree[2]].filter(Boolean) as RankedPlayer[];
  return (
    <div className="grid items-end gap-4 px-4 py-6 sm:grid-cols-3">
      {ordered.map((player) => {
        const isFirst = player.rank === 1;
        return (
          <div
            key={player.handle}
            className={`glass-panel flex flex-col items-center p-5 text-center ${
              isFirst
                ? 'border-amber-400/45 bg-amber-500/[0.08] sm:pb-10'
                : player.rank === 2
                  ? 'border-accent-cyan/35 sm:pb-7'
                  : 'border-accent-magenta/35'
            }`}
          >
            {isFirst && <Crown className="mb-1.5 h-5 w-5 text-amber-300" aria-hidden="true" />}
            <span className="font-mono text-xs font-bold text-slate-300">#{player.rank}</span>
            <div
              className="mt-2 flex h-12 w-12 items-center justify-center rounded-xl font-mono text-sm font-bold text-slate-950"
              style={{ backgroundColor: player.accentColor }}
            >
              {player.initials}
            </div>
            <p className="mt-3 font-mono text-sm font-bold text-white">{player.handle}</p>
            <p className="mt-1 font-mono text-xs text-cyan-200">{formatNumber(player.xp)} XP</p>
          </div>
        );
      })}
    </div>
  );
}

export function LeaderboardPodium3D({ topThree }: PodiumProps) {
  const { ready, supported, reducedMotion } = useCanRender3D();

  return (
    <div className="glass-holo relative overflow-hidden border-white/[0.12]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px neon-border-line" />
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] px-5 py-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent-cyan">
            Interactive 3D Stage
          </p>
          <h2 className="text-sm font-semibold text-white">Top 3 Champions Podium</h2>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
          {supported && !reducedMotion ? 'WebGL Live · Demo Standings' : 'Accessible 2D Fallback'}
        </span>
      </div>

      {!ready || !supported || reducedMotion ? (
        <PodiumFallback topThree={topThree} />
      ) : (
        <div className="h-[340px] w-full sm:h-[390px]">
          <SceneErrorBoundary fallback={<PodiumFallback topThree={topThree} />}>
            <LazyPodiumScene topThree={topThree} />
          </SceneErrorBoundary>
        </div>
      )}
    </div>
  );
}
