import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import type { Role } from '../lib/types';
import { useAuth } from './authContext';

/**
 * Shows the page only to logged-in people (and, if `roles` is given, only to those roles).
 * Visitors are sent to log in, then brought back to the page they wanted.
 * Note: this is for a smooth experience only. The real protection is on the server.
 */
export function RequireAuth({ children, roles }: { children: ReactNode; roles?: Role[] }) {
  const { user, status } = useAuth();
  const location = useLocation();

  if (status === 'loading') {
    return (
      <p role="status" className="p-10 text-center text-ink-muted">
        Loading…
      </p>
    );
  }
  if (!user) return <Navigate to="/auth" replace state={{ from: location.pathname }} />;
  if (roles && !roles.includes(user.role)) {
    return (
      <div className="mx-auto max-w-xl p-10 text-center">
        <h1 className="title-gradient text-3xl font-bold">This page is not for your account</h1>
        <p className="mt-3 text-ink-muted">It is only for {roles.join(' or ')} accounts.</p>
      </div>
    );
  }
  return <>{children}</>;
}
