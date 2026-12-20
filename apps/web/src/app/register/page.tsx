'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Lock, Mail, Sparkles, User } from 'lucide-react';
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

const registerSchema = z.object({
  displayName: z.string().min(2, 'Enter your name (min 2 chars).').max(60),
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters.')
    .max(24)
    .regex(/^[a-zA-Z0-9_]+$/, 'Letters, numbers, and underscores only.'),
  email: z.string().email('Enter a valid email address.'),
  password: z.string().min(8, 'Password must be at least 8 characters.').max(72),
});

type RegisterForm = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const { pushToast } = useToast();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({ resolver: zodResolver(registerSchema) });

  const onSubmit = async (values: RegisterForm) => {
    setServerError(null);
    try {
      const data = await apiFetch<{ user: AuthUser; devVerificationUrl?: string }>(
        '/auth/register',
        { method: 'POST', body: JSON.stringify(values) },
      );
      setUser(data.user);
      pushToast(
        'success',
        'Account created!',
        data.devVerificationUrl
          ? 'Verification link printed in the API dev console.'
          : 'Welcome to CodeArena.',
      );
      router.push('/dashboard');
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Registration failed.');
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-cyber-mesh bg-grid-pattern px-4 py-12">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px neon-border-line" />
      <div className="mb-8">
        <BrandLogo href="/" />
      </div>

      <GlassCard className="glass-holo w-full max-w-md border-accent-purple/30 p-7">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-purple-300">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Join the Arena
        </div>
        <h1 className="mt-2 font-display text-2xl font-bold text-white">Create your account</h1>
        <p className="mt-1 text-xs text-slate-400">
          Track real submissions, earn XP, unlock achievements, and enter rated contests.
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
            <label htmlFor="displayName" className="mb-1.5 block text-xs font-medium text-slate-300">
              Display Name
            </label>
            <input
              id="displayName"
              type="text"
              placeholder="Alex Mercer"
              {...register('displayName')}
              className="h-10 w-full rounded-xl border border-white/10 bg-[#040712]/80 px-3.5 text-sm text-white placeholder:text-slate-500 focus:border-accent-cyan/55 focus:outline-none"
            />
            {errors.displayName && (
              <p className="mt-1 text-xs text-rose-300">{errors.displayName.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="username" className="mb-1.5 block text-xs font-medium text-slate-300">
              Username
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                id="username"
                type="text"
                autoComplete="username"
                placeholder="nova_dev"
                {...register('username')}
                className="h-10 w-full rounded-xl border border-white/10 bg-[#040712]/80 pl-10 pr-3 font-mono text-sm text-white placeholder:text-slate-500 focus:border-accent-cyan/55 focus:outline-none"
              />
            </div>
            {errors.username && (
              <p className="mt-1 text-xs text-rose-300">{errors.username.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="email" className="mb-1.5 block text-xs font-medium text-slate-300">
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@codearena.dev"
                {...register('email')}
                className="h-10 w-full rounded-xl border border-white/10 bg-[#040712]/80 pl-10 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-accent-cyan/55 focus:outline-none"
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-xs text-rose-300">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-xs font-medium text-slate-300">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                id="password"
                type="password"
                autoComplete="new-password"
                placeholder="At least 8 characters"
                {...register('password')}
                className="h-10 w-full rounded-xl border border-white/10 bg-[#040712]/80 pl-10 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-accent-cyan/55 focus:outline-none"
              />
            </div>
            {errors.password && (
              <p className="mt-1 text-xs text-rose-300">{errors.password.message}</p>
            )}
          </div>

          <Button type="submit" size="lg" disabled={isSubmitting} className="w-full">
            {isSubmitting ? 'Creating account...' : 'Create Account'}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-400">
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-accent-cyan hover:underline">
            Sign in
          </Link>
        </p>
      </GlassCard>
    </div>
  );
}
