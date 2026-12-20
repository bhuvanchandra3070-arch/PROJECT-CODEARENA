import Link from 'next/link';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

type ButtonVariant = 'primary' | 'secondary' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'cyber-btn-sheen border border-white/15 bg-gradient-brand text-white shadow-glow-purple hover:border-accent-cyan/60 hover:shadow-[0_0_32px_-4px_rgba(6,247,255,0.55)] active:scale-[0.98]',
  secondary:
    'border border-white/15 bg-white/[0.05] text-slate-100 backdrop-blur-md hover:border-accent-cyan/50 hover:bg-accent-cyan/[0.08] hover:text-white active:scale-[0.98]',
  ghost: 'text-slate-300 hover:bg-white/[0.06] hover:text-accent-cyan',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3.5 text-xs rounded-lg',
  md: 'h-10 px-4 text-sm rounded-xl',
  lg: 'h-12 px-6 text-sm rounded-xl font-semibold tracking-wide',
};

interface BaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
}

interface ButtonProps
  extends BaseProps,
    Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'> {
  href?: undefined;
}

interface ButtonLinkProps extends BaseProps {
  href: string;
}

export function Button(allProps: ButtonProps | ButtonLinkProps) {
  const { variant = 'primary', size = 'md', className, children } = allProps;
  const classes = cn(
    'inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan/80 focus-visible:ring-offset-2 focus-visible:ring-offset-arena-bg disabled:pointer-events-none disabled:opacity-50',
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    className,
  );

  if (typeof allProps.href === 'string') {
    return (
      <Link href={allProps.href} className={classes}>
        {children}
      </Link>
    );
  }

  const {
    href: _unusedHref,
    variant: _unusedVariant,
    size: _unusedSize,
    className: _unusedClassName,
    children: _unusedChildren,
    type = 'button',
    ...buttonProps
  } = allProps;
  void _unusedHref;
  void _unusedVariant;
  void _unusedSize;
  void _unusedClassName;
  void _unusedChildren;

  return (
    <button type={type} className={classes} {...buttonProps}>
      {children}
    </button>
  );
}
