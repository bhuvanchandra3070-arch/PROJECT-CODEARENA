'use client';

import { CheckCircle2, AlertTriangle } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { BrandLogo } from '@/components/layout/brand-logo';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/ui/glass-card';
import { apiFetch } from '@/lib/api';

function VerifyInner() {
  const params = useSearchParams();
  const token = params.get('token') ?? '';
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [msg, setMsg] = useState('Verifying your email...');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMsg('Verification token is missing from the URL.');
      return;
    }
    apiFetch<{ message: string }>('/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify({ token }),
    })
      .then((res) => {
        setStatus('success');
        setMsg(res.message);
      })
      .catch((err) => {
        setStatus('error');
        setMsg(err instanceof Error ? err.message : 'Verification failed.');
      });
  }, [token]);

  return (
    <GlassCard className="w-full max-w-md p-7 text-center">
      {status === 'success' ? (
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
      ) : status === 'error' ? (
        <AlertTriangle className="mx-auto h-10 w-10 text-rose-400" />
      ) : null}
      <h1 className="mt-3 font-display text-xl font-bold text-white">Email Verification</h1>
      <p className="mt-2 text-xs text-slate-300">{msg}</p>
      <Button href="/dashboard" className="mt-6 w-full">Continue to Dashboard</Button>
    </GlassCard>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-cyber-mesh bg-grid-pattern px-4 py-12">
      <div className="mb-8"><BrandLogo href="/" /></div>
      <Suspense fallback={<GlassCard className="w-full max-w-md p-7 text-xs text-slate-400">Loading...</GlassCard>}>
        <VerifyInner />
      </Suspense>
    </div>
  );
}
