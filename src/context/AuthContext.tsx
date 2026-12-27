'use client';

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { api, getUserToken, setAdminToken, setUserToken } from '@/lib/api';
import type { PublicUser, TelegramAuthPayload } from '@/types';

interface AuthContextValue {
  user: PublicUser | null;
  loading: boolean;
  login: (phone: string, password: string) => Promise<PublicUser>;
  register: (name: string, phone: string, password: string) => Promise<PublicUser>;
  loginWithTelegram: (payload: TelegramAuthPayload) => Promise<PublicUser>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  login: async () => {
    throw new Error('AuthProvider not mounted');
  },
  register: async () => {
    throw new Error('AuthProvider not mounted');
  },
  loginWithTelegram: async () => {
    throw new Error('AuthProvider not mounted');
  },
  logout: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getUserToken();
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .authMe()
      .then((res) => setUser(res.user))
      .catch(() => {
        setUserToken('');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (phone: string, password: string) => {
    const res = await api.authLogin({ phone, password });
    setAdminToken('');
    setUserToken(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const register = useCallback(async (name: string, phone: string, password: string) => {
    const res = await api.authRegister({ name, phone, password });
    return res.user;
  }, []);

  const loginWithTelegram = useCallback(async (payload: TelegramAuthPayload) => {
    const res = await api.authTelegram(payload);
    setAdminToken('');
    setUserToken(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.authLogout();
    } catch {}
    setAdminToken('');
    setUserToken('');
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, loginWithTelegram, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
