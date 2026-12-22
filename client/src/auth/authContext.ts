import { createContext, useContext } from 'react';
import type { LoginInput, PublicUser, RegisterInput } from '../lib/types';

export interface AuthState {
  /** null = nobody is logged in. */
  user: PublicUser | null;
  /** 'loading' only while we ask the server "who is logged in?" on first load. */
  status: 'loading' | 'ready';
  login(input: LoginInput): Promise<PublicUser>;
  register(input: RegisterInput): Promise<PublicUser>;
  logout(): Promise<void>;
}

export const AuthContext = createContext<AuthState | null>(null);

export function useAuth(): AuthState {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside <AuthProvider>');
  return value;
}
