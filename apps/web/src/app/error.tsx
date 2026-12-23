'use client';

import { AlertTriangle, RefreshCw } from 'lucide-react';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/ui/glass-card';

export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('CodeArena route error:', error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-arena-bg bg-cyber-mesh px-4">
      <GlassCard className="max-w-md border-rose-400/35 p-7 text-center">
        <AlertTriangle className="mx-auto h-10 w-10 text-rose-400" aria-hidden="true" />
        <h1 className="mt-3 font-display text-xl font-bold text-white">
          Something went wrong
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-slate-300">
          {error.message || 'An unexpected error occurred while rendering this page.'}
        </p>
        {error.digest && (
          <p className="mt-2 font-mono text-[10px] text-slate-500">Digest: {error.digest}</p>
        )}
        <div className="mt-5 flex justify-center gap-3">
          <Button size="sm" onClick={reset}>
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Try Again
          </Button>
          <Button href="/" variant="secondary" size="sm">
            Go Home
          </Button>
        </div>
      </GlassCard>
    </div>
  );
}
