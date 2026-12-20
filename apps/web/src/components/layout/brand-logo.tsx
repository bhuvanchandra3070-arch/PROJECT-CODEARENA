import Link from 'next/link';
import { cn } from '@/lib/utils';

interface BrandLogoProps {
  href?: string;
  compact?: boolean;
  className?: string;
}

export function BrandLogo({ href = '/', compact = false, className }: BrandLogoProps) {
  return (
    <Link
      href={href}
      className={cn('group inline-flex items-center gap-2.5 focus:outline-none', className)}
    >
      <span className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-gradient-brand shadow-glow-purple transition-transform duration-300 group-hover:scale-105">
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5 text-white"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M8 7L3 12l5 5" />
          <path d="M16 7l5 5-5 5" />
          <path d="M13.5 5l-3 14" />
        </svg>
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="text-base font-bold tracking-tight text-white">
            CODE<span className="text-accent-cyan">ARENA</span>
          </span>
          <span className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.18em] text-slate-400">
            Engineer Your Potential
          </span>
        </span>
      )}
    </Link>
  );
}
