import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type BadgeVariant =
  | 'default'
  | 'purple'
  | 'cyan'
  | 'success'
  | 'warning'
  | 'danger'
  | 'neutral';

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  default: 'border-white/10 bg-white/[0.06] text-slate-200',
  purple: 'border-accent-purple/35 bg-accent-purple/15 text-purple-200',
  cyan: 'border-accent-cyan/35 bg-accent-cyan/15 text-cyan-200',
  success: 'border-emerald-400/35 bg-emerald-400/15 text-emerald-200',
  warning: 'border-amber-400/35 bg-amber-400/15 text-amber-200',
  danger: 'border-rose-400/35 bg-rose-400/15 text-rose-200',
  neutral: 'border-slate-500/30 bg-slate-500/10 text-slate-300',
};

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide',
        VARIANT_CLASSES[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
