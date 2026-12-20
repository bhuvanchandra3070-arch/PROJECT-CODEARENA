'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { SOCKET_EVENTS } from '@codearena/shared';
import { apiFetch } from '@/lib/api';
import { getSocket } from '@/lib/socket';
import { useToast } from '@/components/ui/toast';

export interface AuthUserProfile {
  displayName: string;
  bio: string;
  avatarUrl: string | null;
  location: string;
  countryCode: string;
  rating: number;
  maxRating: number;
  xp: number;
  solvedCount: number;
  streakDays: number;
  longestStreak: number;
}

export interface AuthUser {
  id: string;
  email: string;
  username: string;
  role: 'USER' | 'ADMIN';
  isEmailVerified: boolean;
  createdAt: string;
  profile: AuthUserProfile | null;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
  setUser: (user: AuthUser | null) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  refreshUser: async () => undefined,
  setUser: () => undefined,
  logout: async () => undefined,
});

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const { pushToast } = useToast();

  const refreshUser = useCallback(async () => {
    try {
      const data = await apiFetch<{ user: AuthUser }>('/auth/me');
      setUser(data.user);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    if (!user) return;
    const socket = getSocket();
    const onNotification = (payload: { title: string; message: string }) => {
      pushToast('info', payload.title, payload.message);
    };
    socket.on(SOCKET_EVENTS.NOTIFICATION, onNotification);
    return () => {
      socket.off(SOCKET_EVENTS.NOTIFICATION, onNotification);
    };
  }, [user, pushToast]);

  const logout = useCallback(async () => {
    try {
      await apiFetch('/auth/logout', { method: 'POST' }, false);
    } finally {
      setUser(null);
      pushToast('info', 'Signed out', 'Your session has been cleared.');
    }
  }, [pushToast]);

  return (
    <AuthContext.Provider value={{ user, loading, refreshUser, setUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
