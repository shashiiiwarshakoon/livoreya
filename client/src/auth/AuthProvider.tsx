import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, ApiError } from '../lib/api';
import type { LoginInput, PublicUser, RegisterInput } from '../lib/types';
import { AuthContext, type AuthState } from './authContext';

/**
 * Keeps track of who is logged in. The token itself stays in an httpOnly cookie
 * that JavaScript cannot read; we only keep the public user details here.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [status, setStatus] = useState<AuthState['status']>('loading');

  useEffect(() => {
    let cancelled = false;
    api<{ user: PublicUser }>('/auth/me')
      .then((res) => !cancelled && setUser(res.user))
      .catch((err: unknown) => {
        // 401 just means "not logged in". Anything else is worth a note in the console.
        if (!(err instanceof ApiError && err.status === 401))
          console.warn('Could not check login', err);
      })
      .finally(() => !cancelled && setStatus('ready'));
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (input: LoginInput) => {
    const res = await api<{ user: PublicUser }>('/auth/login', { method: 'POST', body: input });
    setUser(res.user);
    return res.user;
  }, []);

  const register = useCallback(async (input: RegisterInput) => {
    const res = await api<{ user: PublicUser }>('/auth/register', { method: 'POST', body: input });
    setUser(res.user);
    return res.user;
  }, []);

  const logout = useCallback(async () => {
    await api<void>('/auth/logout', { method: 'POST' });
    setUser(null);
  }, []);

  const value = useMemo<AuthState>(
    () => ({ user, status, login, register, logout }),
    [user, status, login, register, logout],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
