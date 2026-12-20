'use client';

import { AlertTriangle, RefreshCw, ServerOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/ui/glass-card';

export function LoadingSkeletonCards({ count = 4 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true" aria-label="Loading">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="glass-panel h-28 animate-pulse border-white/[0.06] bg-white/[0.03]"
        />
      ))}
    </div>
  );
}

export function ApiErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <GlassCard className="flex flex-wrap items-center justify-between gap-4 border-rose-400/35 bg-rose-500/[0.07]">
      <div className="flex items-start gap-3">
        {message.toLowerCase().includes('cannot reach') ? (
          <ServerOff className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" aria-hidden="true" />
        ) : (
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" aria-hidden="true" />
        )}
        <div>
          <p className="text-sm font-semibold text-white">Unable to load live data</p>
          <p className="mt-0.5 text-xs text-slate-300">{message}</p>
        </div>
      </div>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Retry
        </Button>
      )}
    </GlassCard>
  );
}
