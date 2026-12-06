/**
 * Auth Store - Zustand global authentication state
 */
'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'SUPER_ADMIN' | 'INSTITUTION_ADMIN' | 'TEACHER' | 'STUDENT';
  avatar?: string | null;
  xpPoints: number;
  level: number;
  preferredMode: 'AVRO' | 'BIJOY';
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  logout: () => void;
  isAuthenticated: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: false,
      setUser: (user) => set({ user }),
      setToken: (token) => set({ token }),
      logout: () => {
        set({ user: null, token: null });
        fetch('/api/auth/logout', { method: 'POST' });
      },
      isAuthenticated: () => !!get().token && !!get().user,
    }),
    {
      name: 'bangla-typing-auth',
      partialize: (state) => ({ user: state.user, token: state.token }),
    }
  )
);
