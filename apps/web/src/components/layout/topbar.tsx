'use client';

import { Flame, LogOut, Menu, Search } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { useAuth } from '@/components/providers/auth-provider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface TopbarProps {
  onOpenMobile: () => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

export function Topbar({ onOpenMobile, searchQuery, onSearchChange }: TopbarProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { user, logout } = useAuth();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const initials = user
    ? (user.profile?.displayName ?? user.username)
        .split(' ')
        .map((p) => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'CA';

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-white/[0.08] bg-[#040713]/85 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
      <div className="flex flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Open navigation menu"
          className="rounded-lg border border-white/10 p-2 text-slate-300 transition hover:bg-white/[0.06] hover:text-white lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="relative hidden w-full max-w-md sm:block">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Filter problems & submissions..."
            aria-label="Search problems and submissions (Ctrl+K or Command+K)"
            className="h-9 w-full rounded-xl border border-white/[0.09] bg-white/[0.04] pl-10 pr-16 text-xs text-slate-100 placeholder:text-slate-500 transition focus:border-accent-cyan/55 focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-accent-cyan/35"
          />
          <kbd
            aria-hidden="true"
            className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md border border-white/10 bg-[#040712]/80 px-1.5 py-0.5 font-mono text-[10px] text-slate-400"
          >
            Ctrl K
          </kbd>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {user ? (
          <>
            <Badge variant="warning" className="hidden font-mono sm:inline-flex">
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              {user.profile?.streakDays ?? 0}d streak
            </Badge>

            <Link
              href="/profile"
              className="flex items-center gap-2.5 rounded-xl border border-white/[0.09] bg-white/[0.04] py-1 pl-1.5 pr-3 transition hover:border-accent-cyan/40"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-brand font-mono text-xs font-bold text-white shadow-glow-purple">
                {initials}
              </div>
              <div className="hidden text-left leading-tight md:block">
                <p className="text-xs font-semibold text-white">@{user.username}</p>
                <p className="font-mono text-[10px] text-accent-cyan">
                  {user.profile?.xp ?? 0} XP · {user.profile?.rating ?? 1200}
                </p>
              </div>
            </Link>

            <button
              type="button"
              onClick={() => void logout()}
              title="Sign out"
              aria-label="Sign out"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-slate-300 transition hover:border-rose-400/40 hover:text-rose-300"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </button>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <Button href="/login" variant="ghost" size="sm">
              Sign In
            </Button>
            <Button href="/register" size="sm">
              Register
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}
