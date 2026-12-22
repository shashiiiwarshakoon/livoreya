import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { fakeApi, renderAt } from '../test/utils';
import { RequireAuth } from './RequireAuth';

const owner = {
  id: '2',
  fullName: 'Ayesha Silva',
  email: 'ayesha@example.com',
  role: 'owner',
  createdAt: '2026-12-19T00:00:00.000Z',
};

describe('RequireAuth', () => {
  it('sends visitors to log in', async () => {
    fakeApi({
      'GET /api/auth/me': { status: 401, body: { error: { code: 'UNAUTHORIZED', message: 'x' } } },
    });
    renderAt('/account', <RequireAuth>secret page</RequireAuth>);
    await waitFor(() => expect(screen.getByTestId('path')).toHaveTextContent('/auth'));
  });

  it('shows the page to a logged-in user with the right role', async () => {
    fakeApi({ 'GET /api/auth/me': { status: 200, body: { user: owner } } });
    renderAt('/owner', <RequireAuth roles={['owner']}>owner tools</RequireAuth>);
    expect(await screen.findByText('owner tools')).toBeInTheDocument();
  });

  it('blocks a logged-in user with the wrong role', async () => {
    fakeApi({ 'GET /api/auth/me': { status: 200, body: { user: owner } } });
    renderAt('/admin', <RequireAuth roles={['admin']}>admin tools</RequireAuth>);
    expect(await screen.findByText('This page is not for your account')).toBeInTheDocument();
    expect(screen.queryByText('admin tools')).not.toBeInTheDocument();
  });
});
