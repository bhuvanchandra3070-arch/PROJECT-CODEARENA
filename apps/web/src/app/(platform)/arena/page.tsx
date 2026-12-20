import type { Metadata } from 'next';
import { ArenaWorkspace } from '@/components/arena/arena-workspace';

export const metadata: Metadata = {
  title: 'Code Arena Workspace',
};

export default async function ArenaPage({
  searchParams,
}: {
  searchParams: Promise<{ problem?: string; contest?: string }>;
}) {
  const params = await searchParams;
  return (
    <div className="space-y-5 pb-8">
      <div>
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-accent-cyan">
          Interactive IDE
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Code <span className="text-gradient-cyber">Arena</span>
        </h1>
      </div>

      <ArenaWorkspace initialProblemId={params.problem} contestId={params.contest} />
    </div>
  );
}
