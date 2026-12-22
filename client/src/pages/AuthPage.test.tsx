import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { fakeApi, renderAt } from '../test/utils';
import { AuthPage } from './AuthPage';

const NOT_LOGGED_IN = {
  status: 401,
  body: { error: { code: 'UNAUTHORIZED', message: 'Please log in.' } },
};
const nimal = {
  id: '1',
  fullName: 'Nimal Perera',
  email: 'nimal@example.com',
  role: 'user',
  createdAt: '2026-12-19T00:00:00.000Z',
};

describe('Log in', () => {
  it('sends the email, password and "remember me", then opens the map', async () => {
    const api = fakeApi({
      'GET /api/auth/me': NOT_LOGGED_IN,
      'POST /api/auth/login': { status: 200, body: { user: nimal } },
    });
    const user = userEvent.setup();
    renderAt('/auth', <AuthPage />);

    await user.type(screen.getByLabelText('Email'), 'nimal@example.com');
    await user.type(screen.getByLabelText('Password'), 'safeStreet7');
    await user.click(screen.getByLabelText('Remember me'));
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    await waitFor(() => expect(screen.getByTestId('path')).toHaveTextContent('/explore'));
    const loginCall = api.mock.calls.find(([url]) => url === '/api/auth/login');
    expect(JSON.parse(String(loginCall?.[1]?.body))).toEqual({
      email: 'nimal@example.com',
      password: 'safeStreet7',
      remember: true,
    });
    expect(loginCall?.[1]?.credentials).toBe('include');
  });

  it('shows the server message when the password is wrong', async () => {
    fakeApi({
      'GET /api/auth/me': NOT_LOGGED_IN,
      'POST /api/auth/login': {
        status: 401,
        body: {
          error: { code: 'BAD_CREDENTIALS', message: 'The email or password is not correct.' },
        },
      },
    });
    const user = userEvent.setup();
    renderAt('/auth', <AuthPage />);

    await user.type(screen.getByLabelText('Email'), 'nimal@example.com');
    await user.type(screen.getByLabelText('Password'), 'wrong1234');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'The email or password is not correct.',
    );
    expect(screen.getByTestId('path')).toHaveTextContent('/auth');
  });

  it('can show and hide the password', async () => {
    fakeApi({ 'GET /api/auth/me': NOT_LOGGED_IN });
    const user = userEvent.setup();
    renderAt('/auth', <AuthPage />);

    const password = screen.getByLabelText('Password');
    expect(password).toHaveAttribute('type', 'password');
    await user.click(screen.getByRole('button', { name: 'Show password' }));
    expect(password).toHaveAttribute('type', 'text');
  });
});

describe('Sign up', () => {
  it('opens on the Sign up tab from the link ?tab=signup', async () => {
    fakeApi({ 'GET /api/auth/me': NOT_LOGGED_IN });
    renderAt('/auth?tab=signup', <AuthPage />);
    expect(screen.getByRole('tab', { name: 'Sign up' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('heading', { name: 'Create your account' })).toBeInTheDocument();
  });

  it('creates an owner account and opens the owner dashboard', async () => {
    const api = fakeApi({
      'GET /api/auth/me': NOT_LOGGED_IN,
      'POST /api/auth/register': (body) => ({
        status: 201,
        body: { user: { ...nimal, role: (body as { role: string }).role } },
      }),
    });
    const user = userEvent.setup();
    renderAt('/auth', <AuthPage />);

    await user.click(screen.getByRole('tab', { name: 'Sign up' }));
    await user.click(screen.getByRole('radio', { name: /List my place/ }));
    await user.type(screen.getByLabelText('Full name'), 'Nimal Perera');
    await user.type(screen.getByLabelText('Email'), 'nimal@example.com');
    await user.type(screen.getByLabelText('Password'), 'safeStreet7');
    await user.click(screen.getByRole('checkbox', { name: /I agree to the terms/ }));
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    await waitFor(() => expect(screen.getByTestId('path')).toHaveTextContent('/owner'));
    const call = api.mock.calls.find(([url]) => url === '/api/auth/register');
    expect(JSON.parse(String(call?.[1]?.body))).toMatchObject({ role: 'owner', acceptTerms: true });
  });

  it('shows each field error from the server next to its field', async () => {
    fakeApi({
      'GET /api/auth/me': NOT_LOGGED_IN,
      'POST /api/auth/register': {
        status: 400,
        body: {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Please check the highlighted fields.',
            fields: {
              password: 'Use at least 8 characters.',
              acceptTerms: 'Please agree to the terms and privacy policy.',
            },
          },
        },
      },
    });
    const user = userEvent.setup();
    renderAt('/auth?tab=signup', <AuthPage />);

    await user.click(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByText('Use at least 8 characters.')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('Please agree to the terms and privacy policy.')).toBeInTheDocument();
  });
});
