import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../auth/authContext';

const ROLE_LABEL = {
  user: 'Finding a place',
  owner: 'Place owner',
  admin: 'Administrator',
} as const;

/** Sprint 1: proves the login works end to end. The full My account page comes later. */
export function AccountPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  if (!user) return null; // RequireAuth makes sure we have a user

  async function onLogout() {
    setBusy(true);
    // Leave this protected page first. Otherwise, the moment we are logged out,
    // RequireAuth would bounce us to the log in page instead of home.
    navigate('/', { replace: true });
    await logout().catch((err: unknown) => console.warn('Log out failed', err));
  }

  return (
    <section className="mx-auto max-w-[720px] px-6 pt-16 pb-40 sm:px-10">
      <h1 className="title-gradient m-0 text-[34px] font-bold">My account</h1>
      <dl className="card mt-8 grid grid-cols-[max-content_1fr] gap-x-8 gap-y-4 p-6 sm:p-8">
        <dt className="text-ink-muted">Name</dt>
        <dd className="m-0 font-semibold">{user.fullName}</dd>
        <dt className="text-ink-muted">Email</dt>
        <dd className="m-0 font-semibold break-all">{user.email}</dd>
        <dt className="text-ink-muted">Account type</dt>
        <dd className="m-0 font-semibold">{ROLE_LABEL[user.role]}</dd>
        <dt className="text-ink-muted">Member since</dt>
        <dd className="m-0 font-semibold">
          {new Date(user.createdAt).toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        </dd>
      </dl>
      <button type="button" className="btn bw mt-6" onClick={onLogout} disabled={busy}>
        {busy ? 'Logging out…' : 'Log out'}
      </button>
    </section>
  );
}
