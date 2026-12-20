'use client';

import { Award, Cpu, Crown, Flame, Lock, MapPin, Save, Shield, Star, Target, Trophy, Zap } from 'lucide-react';
import { useCallback, useEffect, useState, type ComponentType } from 'react';
import { useAuth } from '@/components/providers/auth-provider';
import { ApiErrorBanner, LoadingSkeletonCards } from '@/components/ui/api-state';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/ui/glass-card';
import { ProgressRing } from '@/components/ui/progress-ring';
import { useToast } from '@/components/ui/toast';
import { apiFetch } from '@/lib/api';
import { cn, formatNumber } from '@/lib/utils';

const BADGE_ICONS: Record<string, ComponentType<{ className?: string }>> = {
  Zap, Flame, Trophy, Cpu, Shield, Star, Target, Crown,
};

interface StatsPayload {
  globalRank: number;
  totalSubmissions: number;
  acceptedSubmissions: number;
  acceptanceRate: number;
  dailyCounts: Record<string, number>;
  achievements: {
    id: string;
    code: string;
    title: string;
    description: string;
    rarity: string;
    iconName: string;
    threshold: number;
    unlocked: boolean;
    unlockedAt: string | null;
  }[];
}

interface SubRow {
  id: string;
  language: string;
  verdict: string;
  executionTimeMs: number | null;
  createdAt: string;
  problem: { code: string; title: string };
}

export default function ProfilePage() {
  const { user, loading: authLoading, refreshUser } = useAuth();
  const { pushToast } = useToast();
  const [stats, setStats] = useState<StatsPayload | null>(null);
  const [submissions, setSubmissions] = useState<SubRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [countryCode, setCountryCode] = useState('US');
  const [saving, setSaving] = useState(false);

  const loadProfile = useCallback(async () => {
    if (!user) return;
    setError(null);
    setDisplayName(user.profile?.displayName ?? '');
    setBio(user.profile?.bio ?? '');
    setLocation(user.profile?.location ?? '');
    setCountryCode(user.profile?.countryCode ?? 'US');

    try {
      const [st, subs] = await Promise.all([
        apiFetch<StatsPayload>(`/users/${user.id}/statistics`),
        apiFetch<{ items: SubRow[] }>('/submissions?limit=15'),
      ]);
      setStats(st);
      setSubmissions(subs.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load profile statistics.');
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading && user) {
      void loadProfile();
    }
  }, [authLoading, user, loadProfile]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await apiFetch('/users/me', {
        method: 'PATCH',
        body: JSON.stringify({ displayName, bio, location, countryCode }),
      });
      await refreshUser();
      setEditing(false);
      pushToast('success', 'Profile updated', 'Your changes have been saved to PostgreSQL.');
    } catch (err) {
      pushToast('error', 'Update failed', err instanceof Error ? err.message : 'Error');
    } finally {
      setSaving(false);
    }
  };

  if (authLoading) {
    return <LoadingSkeletonCards count={4} />;
  }

  if (!user) {
    return (
      <GlassCard className="mx-auto max-w-lg py-12 text-center">
        <h1 className="font-display text-2xl font-bold text-white">Developer Profile</h1>
        <p className="mt-2 text-sm text-slate-400">
          Sign in to edit your profile, view achievements, and track your real submission calendar.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button href="/login">Sign In</Button>
          <Button href="/register" variant="secondary">Create Account</Button>
        </div>
      </GlassCard>
    );
  }

  const xp = user.profile?.xp ?? 0;
  const level = Math.floor(xp / 500) + 1;
  const levelXp = xp % 500;

  // Build 16-week activity grid from real DB dates
  const heatmapWeeks = Array.from({ length: 16 }, (_, wIdx) =>
    Array.from({ length: 7 }, (_, dIdx) => {
      const daysAgo = (15 - wIdx) * 7 + (6 - dIdx);
      const d = new Date(Date.now() - daysAgo * 86_400_000);
      const iso = d.toISOString().slice(0, 10);
      return { iso, count: stats?.dailyCounts[iso] ?? 0 };
    }),
  );

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-accent-cyan">
            Developer Identity
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Profile & <span className="text-gradient-cyber">Achievements</span>
          </h1>
        </div>
        <Button variant="secondary" size="sm" onClick={() => setEditing((v) => !v)}>
          {editing ? 'Cancel Edit' : 'Edit Profile'}
        </Button>
      </div>

      {error && <ApiErrorBanner message={error} onRetry={() => void loadProfile()} />}

      <GlassCard className="relative overflow-hidden border-accent-purple/35 p-6">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px neon-border-line" />
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-accent-cyan/45 bg-gradient-brand font-display text-3xl font-bold text-white shadow-glow-cyan">
              {(user.profile?.displayName ?? user.username).slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-2xl font-bold text-white">
                  {user.profile?.displayName ?? user.username}
                </h2>
                <Badge variant="cyan" className="font-mono">LVL {level}</Badge>
                <Badge variant={user.isEmailVerified ? 'success' : 'warning'}>
                  {user.isEmailVerified ? 'Verified' : 'Unverified Email'}
                </Badge>
              </div>
              <p className="mt-1 font-mono text-xs text-slate-400">
                @{user.username} · {user.email}
              </p>
              <p className="mt-2 max-w-xl text-sm text-slate-300">
                {user.profile?.bio || 'No bio added yet.'}
              </p>
              {user.profile?.location && (
                <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-slate-400">
                  <MapPin className="h-3.5 w-3.5 text-accent-magenta" />
                  {user.profile.location} ({user.profile.countryCode})
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-5">
            <ProgressRing value={levelXp} max={500} size={102} strokeWidth={9} label={`L${level}`} sublabel={`${levelXp}/500 XP`} />
            <div className="space-y-1 font-mono text-xs text-slate-300">
              <p>Rank: <strong className="text-white">#{formatNumber(stats?.globalRank ?? 0)}</strong></p>
              <p>XP: <strong className="text-cyan-300">{formatNumber(xp)}</strong></p>
              <p>Solved: <strong className="text-emerald-300">{user.profile?.solvedCount ?? 0}</strong></p>
              <p>Streak: <strong className="text-amber-300">{user.profile?.streakDays ?? 0}d</strong></p>
            </div>
          </div>
        </div>

        {editing && (
          <div className="mt-6 grid gap-3 border-t border-white/[0.08] pt-5 sm:grid-cols-2">
            <input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Display Name"
              className="h-10 rounded-xl border border-white/10 bg-[#040712]/80 px-3 text-sm text-white"
            />
            <div className="grid grid-cols-3 gap-2">
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City / Location"
                className="col-span-2 h-10 rounded-xl border border-white/10 bg-[#040712]/80 px-3 text-sm text-white"
              />
              <input
                value={countryCode}
                maxLength={3}
                onChange={(e) => setCountryCode(e.target.value)}
                placeholder="US"
                className="h-10 rounded-xl border border-white/10 bg-[#040712]/80 px-3 font-mono text-sm uppercase text-white"
              />
            </div>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={2}
              placeholder="Write a short bio..."
              className="rounded-xl border border-white/10 bg-[#040712]/80 p-3 text-sm text-white sm:col-span-2"
            />
            <div className="sm:col-span-2">
              <Button disabled={saving} onClick={() => void handleSave()}>
                <Save className="h-4 w-4" />
                {saving ? 'Saving...' : 'Save Profile'}
              </Button>
            </div>
          </div>
        )}
      </GlassCard>

      {/* Activity heatmap */}
      <GlassCard>
        <h2 className="text-base font-semibold text-white">16-Week Submission Calendar</h2>
        <div className="mt-4 overflow-x-auto pb-1">
          <div className="inline-flex gap-1.5">
            {heatmapWeeks.map((week, wIdx) => (
              <div key={wIdx} className="flex flex-col gap-1.5">
                {week.map((day) => {
                  const cls =
                    day.count === 0
                      ? 'bg-white/[0.05]'
                      : day.count === 1
                        ? 'bg-purple-800/70'
                        : day.count <= 3
                          ? 'bg-purple-500/80'
                          : 'bg-accent-cyan';
                  return (
                    <div
                      key={day.iso}
                      title={`${day.iso}: ${day.count} submissions`}
                      className={cn('h-4 w-4 rounded-[4px] border border-white/[0.05]', cls)}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </GlassCard>

      {/* Achievements */}
      <GlassCard>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-accent-cyan" />
            <h2 className="text-base font-semibold text-white">Achievements & Badges</h2>
          </div>
          <Badge variant="purple" className="font-mono">
            {stats?.achievements.filter((a) => a.unlocked).length ?? 0} / {stats?.achievements.length ?? 0} Unlocked
          </Badge>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {(stats?.achievements ?? []).map((ach) => {
            const Icon = BADGE_ICONS[ach.iconName] ?? Zap;
            return (
              <div
                key={ach.id}
                className={cn(
                  'rounded-xl border p-4',
                  ach.unlocked
                    ? 'border-accent-purple/40 bg-accent-purple/[0.12]'
                    : 'border-white/[0.07] bg-white/[0.025] opacity-75',
                )}
              >
                <div className="flex items-center justify-between">
                  <div className={cn('flex h-9 w-9 items-center justify-center rounded-lg', ach.unlocked ? 'bg-gradient-brand text-white' : 'bg-white/[0.06] text-slate-500')}>
                    {ach.unlocked ? <Icon className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                  </div>
                  <Badge variant={ach.unlocked ? 'cyan' : 'neutral'}>{ach.rarity}</Badge>
                </div>
                <h3 className="mt-3 text-sm font-semibold text-white">{ach.title}</h3>
                <p className="mt-1 text-xs text-slate-400">{ach.description}</p>
              </div>
            );
          })}
        </div>
      </GlassCard>

      {/* Submission History */}
      <GlassCard className="overflow-hidden p-0">
        <div className="border-b border-white/[0.08] px-5 py-4">
          <h2 className="text-base font-semibold text-white">Recent Submission History</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[540px] text-left text-xs">
            <thead>
              <tr className="border-b border-white/[0.06] text-[11px] uppercase text-slate-500">
                <th className="px-5 py-3">Problem</th>
                <th className="px-4 py-3">Language</th>
                <th className="px-4 py-3">Verdict</th>
                <th className="px-4 py-3">Time</th>
                <th className="px-5 py-3 text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {submissions.length === 0 ? (
                <tr><td colSpan={5} className="px-5 py-8 text-center text-slate-400">No submissions yet.</td></tr>
              ) : (
                submissions.map((s) => (
                  <tr key={s.id}>
                    <td className="px-5 py-3 font-medium text-white">{s.problem.code} · {s.problem.title}</td>
                    <td className="px-4 py-3 font-mono text-slate-300">{s.language}</td>
                    <td className="px-4 py-3"><Badge variant={s.verdict === 'ACCEPTED' ? 'success' : 'danger'}>{s.verdict}</Badge></td>
                    <td className="px-4 py-3 font-mono text-slate-300">{s.executionTimeMs !== null ? `${s.executionTimeMs} ms` : '—'}</td>
                    <td className="px-5 py-3 text-right text-slate-400">{new Date(s.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}
