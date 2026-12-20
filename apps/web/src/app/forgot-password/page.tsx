'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Mail } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { BrandLogo } from '@/components/layout/brand-logo';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/ui/glass-card';
import { apiFetch } from '@/lib/api';

const schema = z.object({ email: z.string().email('Enter a valid email address.') });
type FormValues = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const [message, setMessage] = useState<string | null>(null);
  const [devUrl, setDevUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (values: FormValues) => {
    setError(null);
    setMessage(null);
    try {
      const data = await apiFetch<{ message: string; devResetUrl?: string }>(
        '/auth/forgot-password',
        { method: 'POST', body: JSON.stringify(values) },
      );
      setMessage(data.message);
      setDevUrl(data.devResetUrl ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to process request.');
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-cyber-mesh bg-grid-pattern px-4 py-12">
      <div className="mb-8"><BrandLogo href="/" /></div>
      <GlassCard className="w-full max-w-md border-accent-cyan/25 p-7">
        <h1 className="font-display text-2xl font-bold text-white">Forgot password</h1>
        <p className="mt-1 text-xs text-slate-400">
          Enter your email to generate a secure single-use reset token.
        </p>

        {error && (
          <p className="mt-4 rounded-xl border border-rose-400/40 bg-rose-500/10 p-3 text-xs text-rose-200">{error}</p>
        )}
        {message && (
          <div className="mt-4 rounded-xl border border-emerald-400/35 bg-emerald-500/10 p-3 text-xs text-emerald-200">
            <p>{message}</p>
            {devUrl && (
              <Link href={devUrl} className="mt-2 block break-all font-mono text-cyan-300 underline">
                DEV Reset Link: {devUrl}
              </Link>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="email"
              placeholder="you@codearena.dev"
              {...register('email')}
              className="h-10 w-full rounded-xl border border-white/10 bg-[#040712]/80 pl-10 pr-3 text-sm text-white focus:border-accent-cyan/55 focus:outline-none"
            />
          </div>
          {errors.email && <p className="text-xs text-rose-300">{errors.email.message}</p>}
          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? 'Sending...' : 'Request Reset Link'}
          </Button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-400">
          <Link href="/login" className="text-accent-cyan hover:underline">Back to Sign in</Link>
        </p>
      </GlassCard>
    </div>
  );
}
