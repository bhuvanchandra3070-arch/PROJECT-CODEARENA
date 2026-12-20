'use client';

import { CalendarClock, X } from 'lucide-react';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Sidebar, type PlatformNavItem } from '@/components/layout/sidebar';
import { Topbar } from '@/components/layout/topbar';
import { Badge } from '@/components/ui/badge';
import { PlatformPageTransition } from '@/components/ui/page-transition';

interface DashboardSearchContextValue {
  searchQuery: string;
  setSearchQuery: (value: string) => void;
}

const DashboardSearchContext = createContext<DashboardSearchContextValue>({
  searchQuery: '',
  setSearchQuery: () => undefined,
});

export function useDashboardSearch(): DashboardSearchContextValue {
  return useContext(DashboardSearchContext);
}

export function AppShell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [plannedModule, setPlannedModule] = useState<PlatformNavItem | null>(null);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (plannedModule) setPlannedModule(null);
        else if (mobileOpen) setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [plannedModule, mobileOpen]);

  return (
    <DashboardSearchContext.Provider value={{ searchQuery, setSearchQuery }}>
      <div className="relative flex min-h-screen bg-arena-bg bg-cyber-mesh">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-40 h-px neon-border-line opacity-65"
        />
        <Sidebar
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
          onSelectPlannedModule={(item) => setPlannedModule(item)}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar
            onOpenMobile={() => setMobileOpen(true)}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />

          <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <PlatformPageTransition>{children}</PlatformPageTransition>
          </main>
        </div>

        {plannedModule && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="planned-module-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <button
              type="button"
              aria-label="Close module preview"
              onClick={() => setPlannedModule(null)}
              className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            />
            <div className="glass-panel relative z-10 w-full max-w-md border-accent-purple/35 p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-accent-purple/35 bg-accent-purple/15 text-accent-violet">
                    <CalendarClock className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <Badge variant="purple" className="font-mono">
                      Scheduled · {plannedModule.phase ?? 'Upcoming'}
                    </Badge>
                    <h2
                      id="planned-module-title"
                      className="mt-1 text-lg font-semibold text-white"
                    >
                      {plannedModule.label}
                    </h2>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPlannedModule(null)}
                  aria-label="Close dialog"
                  className="rounded-lg p-1 text-slate-400 hover:bg-white/[0.06] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-slate-300">
                {plannedModule.description}. This module requires role-based backend authorization
                and will be wired up alongside the NestJS API and judge telemetry pipeline.
              </p>
              <div className="mt-5 flex items-center justify-between">
                <span className="font-mono text-[10px] text-slate-500">Press Esc to dismiss</span>
                <button
                  type="button"
                  onClick={() => setPlannedModule(null)}
                  className="rounded-xl bg-gradient-brand px-4 py-2 text-xs font-semibold text-white transition hover:brightness-110"
                >
                  Got it
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardSearchContext.Provider>
  );
}
