import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { UserProfile, UserRole } from '../types';

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  isConfigured: boolean;
  signInWithGoogle: () => Promise<{ error?: string }>;
  signInWithEmail: (email: string, password: string) => Promise<{ error?: string }>;
  signUpWithEmail: (email: string, password: string, displayName: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  hasRole: (roles: UserRole[]) => boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const LOCAL_USER_KEY = 'ck_library_user_v1';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isSupabaseConfigured && supabase) {
      supabase.auth.getSession().then(({ data }) => {
        if (data.session?.user) {
          const u = data.session.user;
          setUser({
            id: u.id,
            email: u.email || '',
            displayName: (u.user_metadata?.full_name as string) || u.email?.split('@')[0] || 'Reader',
            avatarUrl: u.user_metadata?.avatar_url as string | undefined,
            role: ((u.app_metadata?.role as UserRole) || 'user'),
            createdAt: u.created_at,
            readingGoal: 24,
            readingStreak: 7,
          });
        }
        setLoading(false);
      });

      const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
        if (session?.user) {
          const u = session.user;
          setUser({
            id: u.id,
            email: u.email || '',
            displayName: (u.user_metadata?.full_name as string) || u.email?.split('@')[0] || 'Reader',
            avatarUrl: u.user_metadata?.avatar_url as string | undefined,
            role: ((u.app_metadata?.role as UserRole) || 'user'),
            createdAt: u.created_at,
            readingGoal: 24,
            readingStreak: 7,
          });
        } else {
          setUser(null);
        }
      });

      return () => {
        listener.subscription.unsubscribe();
      };
    }

    // Local preview fallback when Supabase env vars are not set yet
    try {
      const saved = localStorage.getItem(LOCAL_USER_KEY);
      if (saved) setUser(JSON.parse(saved));
    } catch {
      // ignore storage errors
    }
    setLoading(false);
  }, []);

  const signInWithGoogle = async () => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin + window.location.pathname,
        },
      });
      return { error: error?.message };
    }
    return {
      error:
        'Supabase Google OAuth is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file (see OAUTH_SETUP.md).',
    };
  };

  const signInWithEmail = async (email: string, password: string) => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      return { error: error?.message };
    }
    const role: UserRole = email.toLowerCase().includes('admin') ? 'admin' : 'user';
    const profile: UserProfile = {
      id: `local-${Date.now()}`,
      email,
      displayName: email.split('@')[0],
      role,
      createdAt: new Date().toISOString(),
      readingGoal: 24,
      readingStreak: 5,
    };
    setUser(profile);
    localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(profile));
    return {};
  };

  const signUpWithEmail = async (email: string, password: string, displayName: string) => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: displayName } },
      });
      return { error: error?.message };
    }
    const profile: UserProfile = {
      id: `local-${Date.now()}`,
      email,
      displayName: displayName || email.split('@')[0],
      role: 'user',
      createdAt: new Date().toISOString(),
      readingGoal: 12,
      readingStreak: 1,
    };
    setUser(profile);
    localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(profile));
    return {};
  };

  const signOut = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    localStorage.removeItem(LOCAL_USER_KEY);
  };

  const hasRole = (roles: UserRole[]) => {
    if (!user) return false;
    return roles.includes(user.role);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isConfigured: isSupabaseConfigured,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        signOut,
        hasRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
