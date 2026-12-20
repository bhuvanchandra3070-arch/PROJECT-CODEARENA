'use client';

import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/components/providers/auth-provider';
import { ApiErrorBanner, LoadingSkeletonCards } from '@/components/ui/api-state';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/ui/glass-card';
import { useToast } from '@/components/ui/toast';
import { apiFetch } from '@/lib/api';

interface AdminStats {
  usersCount: number;
  problemsCount: number;
  publishedProblems: number;
  submissionsCount: number;
  acceptedCount: number;
  contestsCount: number;
  system: { database: string; redis: string };
}

interface AdminUser {
  id: string;
  email: string;
  username: string;
  role: 'USER' | 'ADMIN';
  isEmailVerified: boolean;
}

interface AdminProblem {
  id: string;
  code: string;
  title: string;
  difficulty: string;
  isPublished: boolean;
  _count: { testCases: number; submissions: number };
}

export default function AdminPage() {
  const { user, loading: authLoading } = useAuth();
  const { pushToast } = useToast();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [problems, setProblems] = useState<AdminProblem[]>([]);
  const [tab, setTab] = useState<'overview' | 'users' | 'problems'>('overview');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const loadAll = useCallback(async () => {
    if (!user || user.role !== 'ADMIN') return;
    setLoading(true);
    setError(null);
    try {
      const [dash, uRes, pRes] = await Promise.all([
        apiFetch<AdminStats>('/admin/dashboard'),
        apiFetch<{ items: AdminUser[] }>('/admin/users'),
        apiFetch<{ items: AdminProblem[] }>('/admin/problems'),
      ]);
      setStats(dash);
      setUsers(uRes.items);
      setProblems(pRes.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load admin console.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading && user?.role === 'ADMIN') {
      void loadAll();
    }
  }, [authLoading, user, loadAll]);

  const togglePublish = async (id: string, next: boolean) => {
    try {
      await apiFetch(`/admin/problems/${id}/publish`, {
        method: 'PATCH',
        body: JSON.stringify({ isPublished: next }),
      });
      pushToast('success', next ? 'Problem published' : 'Problem unpublished');
      void loadAll();
    } catch (err) {
      pushToast('error', 'Action failed', err instanceof Error ? err.message : 'Error');
    }
  };

  const toggleRole = async (id: string, next: 'USER' | 'ADMIN') => {
    try {
      await apiFetch(`/admin/users/${id}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role: next }),
      });
      pushToast('success', `Role updated to ${next}`);
      void loadAll();
    } catch (err) {
      pushToast('error', 'Role update failed', err instanceof Error ? err.message : 'Error');
    }
  };

  if (authLoading) return <LoadingSkeletonCards count={4} />;

  if (!user || user.role !== 'ADMIN') {
    return (
      <GlassCard className="mx-auto max-w-lg border-rose-400/35 py-12 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-rose-400" />
        <h1 className="mt-3 font-display text-2xl font-bold text-white">Administrator Only</h1>
        <p className="mt-2 text-sm text-slate-400">
          This area is protected by role-based access control on both frontend and NestJS API.
        </p>
        <Button href="/dashboard" className="mt-6">Return to Dashboard</Button>
      </GlassCard>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.22em] text-accent-magenta">
            <ShieldCheck className="h-3.5 w-3.5" /> Admin Control Plane
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
            System <span className="text-gradient-cyber">Administration</span>
          </h1>
        </div>
        <div className="flex gap-2">
          {(['overview', 'problems', 'users'] as const).map((t) => (
            <Button key={t} size="sm" variant={tab === t ? 'primary' : 'secondary'} onClick={() => setTab(t)}>
              {t.toUpperCase()}
            </Button>
          ))}
        </div>
      </div>

      {error && <ApiErrorBanner message={error} onRetry={() => void loadAll()} />}

      {loading || !stats ? (
        <LoadingSkeletonCards count={4} />
      ) : tab === 'overview' ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <GlassCard><p className="text-xs text-slate-400">Users</p><p className="mt-1 font-mono text-3xl font-bold text-white">{stats.usersCount}</p></GlassCard>
          <GlassCard><p className="text-xs text-slate-400">Published Problems</p><p className="mt-1 font-mono text-3xl font-bold text-white">{stats.publishedProblems} / {stats.problemsCount}</p></GlassCard>
          <GlassCard><p className="text-xs text-slate-400">Submissions</p><p className="mt-1 font-mono text-3xl font-bold text-white">{stats.submissionsCount}</p></GlassCard>
          <GlassCard>
            <p className="text-xs text-slate-400">System Health</p>
            <div className="mt-2 flex gap-2">
              <Badge variant={stats.system.database === 'up' ? 'success' : 'danger'}>DB: {stats.system.database}</Badge>
              <Badge variant={stats.system.redis === 'up' ? 'success' : 'warning'}>Redis: {stats.system.redis}</Badge>
            </div>
          </GlassCard>
        </div>
      ) : tab === 'problems' ? (
        <GlassCard className="overflow-hidden p-0">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/[0.08] text-slate-400">
                <th className="px-5 py-3">Problem</th>
                <th className="px-4 py-3">Difficulty</th>
                <th className="px-4 py-3">Tests</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {problems.map((p) => (
                <tr key={p.id}>
                  <td className="px-5 py-3 font-medium text-white">{p.code} · {p.title}</td>
                  <td className="px-4 py-3">{p.difficulty}</td>
                  <td className="px-4 py-3 font-mono">{p._count.testCases}</td>
                  <td className="px-4 py-3"><Badge variant={p.isPublished ? 'success' : 'neutral'}>{p.isPublished ? 'Published' : 'Draft'}</Badge></td>
                  <td className="px-5 py-3 text-right">
                    <Button size="sm" variant="secondary" onClick={() => void togglePublish(p.id, !p.isPublished)}>
                      {p.isPublished ? 'Unpublish' : 'Publish'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </GlassCard>
      ) : (
        <GlassCard className="overflow-hidden p-0">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/[0.08] text-slate-400">
                <th className="px-5 py-3">User</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-5 py-3 font-mono text-white">@{u.username}</td>
                  <td className="px-4 py-3 text-slate-300">{u.email}</td>
                  <td className="px-4 py-3"><Badge variant={u.role === 'ADMIN' ? 'purple' : 'neutral'}>{u.role}</Badge></td>
                  <td className="px-5 py-3 text-right">
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={u.id === user.id}
                      onClick={() => void toggleRole(u.id, u.role === 'ADMIN' ? 'USER' : 'ADMIN')}
                    >
                      Make {u.role === 'ADMIN' ? 'USER' : 'ADMIN'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </GlassCard>
      )}
    </div>
  );
}
