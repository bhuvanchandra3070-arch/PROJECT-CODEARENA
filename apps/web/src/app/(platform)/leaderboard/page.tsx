import type { Metadata } from 'next';
import { LeaderboardView } from '@/components/leaderboard/leaderboard-view';

export const metadata: Metadata = {
  title: 'Leaderboard',
};

export default function LeaderboardPage() {
  return (
    <div className="space-y-6 pb-8">
      <div>
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-accent-cyan">
          Esports Rankings
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Global <span className="text-gradient-cyber">Leaderboard</span>
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Real-time PostgreSQL & Socket.IO standings with an interactive 3D champions podium.
        </p>
      </div>

      <LeaderboardView />
    </div>
  );
}
