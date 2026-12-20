'use client';

import { ArrowRight, LogOut, Menu, X } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { BrandLogo } from '@/components/layout/brand-logo';
import { useAuth } from '@/components/providers/auth-provider';
import { Button } from '@/components/ui/button';

const NAV_LINKS = [
  { href: '/problems', label: 'Problems' },
  { href: '/arena', label: 'Arena' },
  { href: '/contests', label: 'Contests' },
  { href: '/leaderboard', label: 'Leaderboard' },
];

export function LandingNav() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#03040a]/75 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <BrandLogo href="/" />

        <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-slate-300 transition hover:text-accent-cyan"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {user ? (
            <>
              <Button href="/dashboard" variant="secondary" size="sm">
                Dashboard (@{user.username})
              </Button>
              <button
                type="button"
                onClick={() => void logout()}
                aria-label="Sign out"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-slate-300 transition hover:border-rose-400/40 hover:text-rose-300"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </>
          ) : (
            <>
              <Button href="/login" variant="ghost" size="sm">
                Sign In
              </Button>
              <Button href="/register" size="sm">
                Get Started
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          className="rounded-lg border border-white/10 p-2 text-slate-200 transition hover:bg-white/[0.06] md:hidden"
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-white/[0.08] bg-[#050814]/95 px-4 py-4 backdrop-blur-xl md:hidden">
          <nav className="flex flex-col gap-2" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/[0.06]"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-2 border-t border-white/[0.08] pt-3">
              {user ? (
                <>
                  <Button href="/dashboard" variant="secondary" size="sm">Dashboard</Button>
                  <Button size="sm" onClick={() => void logout()}>Sign Out</Button>
                </>
              ) : (
                <>
                  <Button href="/login" variant="secondary" size="sm">Sign In</Button>
                  <Button href="/register" size="sm">Register</Button>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
