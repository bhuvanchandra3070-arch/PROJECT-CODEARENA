'use client';

import {
  BarChart3,
  Code2,
  LayoutDashboard,
  ShieldCheck,
  TerminalSquare,
  Trophy,
  User,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ComponentType } from 'react';
import { BrandLogo } from '@/components/layout/brand-logo';
import { useAuth } from '@/components/providers/auth-provider';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export interface PlatformNavItem {
  label: string;
  href?: string;
  phase?: string;
  description: string;
  icon: ComponentType<{ className?: string }>;
  adminOnly?: boolean;
}

export const PLATFORM_NAV_ITEMS: PlatformNavItem[] = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    description: 'Overview, streak, XP, and performance analytics',
    icon: LayoutDashboard,
  },
  {
    label: 'Problems',
    href: '/problems',
    description: 'Searchable problem library with difficulty & topic filters',
    icon: Code2,
  },
  {
    label: 'Code Arena',
    href: '/arena',
    description: 'Monaco coding workspace with isolated judge pipeline',
    icon: TerminalSquare,
  },
  {
    label: 'Contests',
    href: '/contests',
    description: 'Active, upcoming, and past competitive rounds',
    icon: Trophy,
  },
  {
    label: 'Leaderboard',
    href: '/leaderboard',
    description: 'Interactive 3D podium & global/weekly/monthly rankings',
    icon: BarChart3,
  },
  {
    label: 'Profile',
    href: '/profile',
    description: 'Developer identity, activity heatmap & achievement badges',
    icon: User,
  },
  {
    label: 'Admin Console',
    href: '/admin',
    description: 'User roles, problem authoring & judge monitoring',
    icon: ShieldCheck,
    adminOnly: true,
  },
];

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectPlannedModule?: (item: PlatformNavItem) => void;
}

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const pathname = usePathname();
  const { user } = useAuth();

  const items = PLATFORM_NAV_ITEMS.filter((item) => !item.adminOnly || user?.role === 'ADMIN');

  const renderContent = () => (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-white/[0.08] px-5">
        <BrandLogo href="/" />
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/[0.06] hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav aria-label="Platform navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        <p className="mb-2 px-3 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
          Cyber Arena
        </p>

        {items.map((item) => {
          const Icon = item.icon;
          const isActive = item.href
            ? pathname === item.href || pathname.startsWith(`${item.href}/`)
            : false;

          return (
            <Link
              key={item.label}
              href={item.href ?? '/dashboard'}
              onClick={onCloseMobile}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'group relative flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200',
                isActive
                  ? 'border border-accent-cyan/35 bg-gradient-to-r from-accent-purple/20 via-accent-blue/15 to-accent-cyan/10 text-white shadow-glow-cyan'
                  : 'border border-transparent text-slate-400 hover:border-white/[0.06] hover:bg-white/[0.04] hover:text-white',
              )}
            >
              <span className="flex items-center gap-3">
                <Icon
                  className={cn(
                    'h-4 w-4 transition-colors',
                    isActive
                      ? 'text-accent-cyan'
                      : 'text-slate-500 group-hover:text-accent-cyan',
                  )}
                  aria-hidden="true"
                />
                {item.label}
              </span>
              {isActive && (
                <span className="h-1.5 w-1.5 rounded-full bg-accent-cyan shadow-glow-cyan" />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/[0.08] p-4">
        <div className="rounded-xl border border-accent-purple/30 bg-gradient-to-br from-accent-purple/[0.12] to-accent-cyan/[0.06] p-3.5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-purple-200">
              Platform Status
            </span>
            <Badge variant={user ? 'success' : 'cyan'} className="px-1.5 py-0 font-mono text-[10px]">
              {user ? 'Signed In' : 'Guest'}
            </Badge>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            Connected to live NestJS REST API, PostgreSQL, Redis, and isolated judge queue.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 border-r border-white/[0.08] bg-[#050814]/90 backdrop-blur-xl lg:block">
        <div className="sticky top-0 h-screen">{renderContent()}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            aria-label="Dismiss menu backdrop"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />
          <aside className="relative z-10 h-full w-72 border-r border-white/[0.1] bg-[#060916] shadow-2xl">
            {renderContent()}
          </aside>
        </div>
      )}
    </>
  );
}
