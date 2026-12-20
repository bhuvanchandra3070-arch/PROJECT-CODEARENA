'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, KeyRound, Lock, Mail } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { BrandLogo } from '@/components/layout/brand-logo';
import { useAuth, type AuthUser } from '@/components/providers/auth-provider';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/ui/glass-card';
import { useToast } from '@/components/ui/toast';
import { apiFetch } from '@/lib/api';

const loginSchema = z.object({
  identifier: z.string().min(3, 'Enter your email or username.'),
  password: z.string().min(1, 'Password is required.'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const { pushToast } = useToast();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (values: LoginForm) => {
    setServerError(null);
    try {
      const data = await apiFetch<{ user: AuthUser }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(values),
      });
      setUser(data.user);
      pushToast('success', 'Welcome back!', `Signed in as @${data.user.username}`);
      router.push('/dashboard');
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Unable to sign in.');
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-cyber-mesh bg-grid-pattern px-4 py-12">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px neon-border-line" />
      <div className="mb-8">
        <BrandLogo href="/" />
      </div>

      <GlassCard className="glass-holo w-full max-w-md border-accent-cyan/25 p-7">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-accent-cyan">
          <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
          Arena Access
        </div>
        <h1 className="mt-2 font-display text-2xl font-bold text-white">Sign in to CodeArena</h1>
        <p className="mt-1 text-xs text-slate-400">
          Sessions are secured with HttpOnly cookies and rotating refresh tokens.
        </p>

        {serverError && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-rose-400/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200"
          >
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div>
            <label htmlFor="identifier" className="mb-1.5 block text-xs font-medium text-slate-300">
              Email or Username
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                id="identifier"
                type="text"
                autoComplete="username"
                placeholder="you@codearena.dev"
                {...register('identifier')}
                className="h-10 w-full rounded-xl border border-white/10 bg-[#040712]/80 pl-10 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-accent-cyan/55 focus:outline-none"
              />
            </div>
            {errors.identifier && (
              <p className="mt-1 text-xs text-rose-300">{errors.identifier.message}</p>
            )}
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="password" className="text-xs font-medium text-slate-300">
                Password
              </label>
              <Link href="/forgot-password" className="text-xs text-accent-cyan hover:underline">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                {...register('password')}
                className="h-10 w-full rounded-xl border border-white/10 bg-[#040712]/80 pl-10 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-accent-cyan/55 focus:outline-none"
              />
            </div>
            {errors.password && (
              <p className="mt-1 text-xs text-rose-300">{errors.password.message}</p>
            )}
          </div>

          <Button type="submit" size="lg" disabled={isSubmitting} className="w-full">
            {isSubmitting ? 'Signing in...' : 'Enter the Arena'}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-400">
          New to CodeArena?{' '}
          <Link href="/register" className="font-semibold text-accent-cyan hover:underline">
            Create an account
          </Link>
        </p>
      </GlassCard>
    </div>
  );
}
