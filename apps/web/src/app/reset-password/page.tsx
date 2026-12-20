'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { BrandLogo } from '@/components/layout/brand-logo';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/ui/glass-card';
import { apiFetch } from '@/lib/api';

const schema = z.object({
  newPassword: z.string().min(8, 'Password must be at least 8 characters.').max(72),
});
type FormValues = z.infer<typeof schema>;

function ResetFormInner() {
  const params = useSearchParams();
  const token = params.get('token') ?? '';
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (values: FormValues) => {
    setError(null);
    try {
      const data = await apiFetch<{ message: string }>('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, newPassword: values.newPassword }),
      });
      setMessage(data.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reset password.');
    }
  };

  return (
    <GlassCard className="w-full max-w-md border-accent-purple/30 p-7">
      <h1 className="font-display text-2xl font-bold text-white">Reset password</h1>
      {!token ? (
        <p className="mt-4 text-xs text-rose-300">Missing reset token in URL.</p>
      ) : message ? (
        <div className="mt-4 space-y-3">
          <p className="rounded-xl border border-emerald-400/35 bg-emerald-500/10 p-3 text-xs text-emerald-200">{message}</p>
          <Button href="/login" className="w-full">Go to Sign in</Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
          {error && <p className="rounded-xl border border-rose-400/40 bg-rose-500/10 p-3 text-xs text-rose-200">{error}</p>}
          <input
            type="password"
            placeholder="New password (min 8 chars)"
            {...register('newPassword')}
            className="h-10 w-full rounded-xl border border-white/10 bg-[#040712]/80 px-3 text-sm text-white focus:border-accent-cyan/55 focus:outline-none"
          />
          {errors.newPassword && <p className="text-xs text-rose-300">{errors.newPassword.message}</p>}
          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? 'Updating...' : 'Set New Password'}
          </Button>
        </form>
      )}
      <p className="mt-5 text-center text-xs text-slate-400">
        <Link href="/login" className="text-accent-cyan hover:underline">Back to Sign in</Link>
      </p>
    </GlassCard>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-cyber-mesh bg-grid-pattern px-4 py-12">
      <div className="mb-8"><BrandLogo href="/" /></div>
      <Suspense fallback={<GlassCard className="w-full max-w-md p-7 text-xs text-slate-400">Loading...</GlassCard>}>
        <ResetFormInner />
      </Suspense>
    </div>
  );
}
