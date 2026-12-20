import type { Metadata } from 'next';
import { ProblemExplorer } from '@/components/problems/problem-explorer';

export const metadata: Metadata = {
  title: 'Problem Explorer',
};

export default function ProblemsPage() {
  return (
    <div className="space-y-6 pb-8">
      <div>
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-accent-cyan">
          Challenge Library
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Problem <span className="text-gradient-cyber">Explorer</span>
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Live coding problems from PostgreSQL—filter by difficulty, topic, or status and open any
          challenge in the Monaco Code Arena.
        </p>
      </div>

      <ProblemExplorer />
    </div>
  );
}
