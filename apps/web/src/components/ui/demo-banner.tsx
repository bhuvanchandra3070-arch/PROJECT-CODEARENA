import { Info } from 'lucide-react';

export function DemoBanner() {
  return (
    <div
      role="status"
      className="flex flex-wrap items-center gap-2 rounded-xl border border-accent-cyan/25 bg-accent-cyan/[0.07] px-4 py-2.5 text-xs text-cyan-100"
    >
      <Info className="h-4 w-4 shrink-0 text-accent-cyan" aria-hidden="true" />
      <span className="font-semibold uppercase tracking-wider text-accent-cyan">
        Phase 1 Demo Preview
      </span>
      <span className="text-slate-300">
        Displaying labeled static demo metrics from{' '}
        <code className="rounded bg-white/[0.07] px-1.5 py-0.5 font-mono text-[11px] text-cyan-200">
          demo-data.ts
        </code>
        . Live PostgreSQL API, authentication, and isolated code execution connect in Phases 2–7.
      </span>
    </div>
  );
}
