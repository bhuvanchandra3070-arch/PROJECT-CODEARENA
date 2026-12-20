import type { Metadata } from 'next';
import { ContestsView } from '@/components/contests/contests-view';

export const metadata: Metadata = {
  title: 'Contests Arena',
};

export default function ContestsPage() {
  return (
    <div className="space-y-6 pb-8">
      <div>
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-accent-magenta">
          Live & Rated Rounds
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Coding <span className="text-gradient-cyber">Contests</span>
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Register for upcoming rounds, solve contest problems, and track live Socket.IO standings.
        </p>
      </div>

      <ContestsView />
    </div>
  );
}
