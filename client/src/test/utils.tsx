import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { vi } from 'vitest';
import { AuthProvider } from '../auth/AuthProvider';

type Reply = { status: number; body?: unknown };

/**
 * Replaces fetch with a fake server. `routes` maps "METHOD /api/path" to a reply.
 * Returns the mock so a test can check what was sent.
 */
export function fakeApi(routes: Record<string, Reply | ((body: unknown) => Reply)>) {
  const mock = vi.fn(async (url: string, init?: RequestInit) => {
    const key = `${init?.method ?? 'GET'} ${url}`;
    const route = routes[key];
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    const reply =
      typeof route === 'function'
        ? route(body)
        : (route ?? { status: 404, body: { error: { code: 'NOT_FOUND', message: 'nope' } } });
    return new Response(reply.status === 204 ? null : JSON.stringify(reply.body ?? {}), {
      status: reply.status,
      headers: { 'Content-Type': 'application/json' },
    });
  });
  vi.stubGlobal('fetch', mock);
  return mock;
}

/** Shows the current path, so tests can check where the app navigated to. */
function WhereAmI() {
  return <output data-testid="path">{useLocation().pathname}</output>;
}

export function renderAt(path: string, element: ReactElement, routePath = path.split('?')[0]) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <Routes>
          <Route path={routePath} element={element} />
          <Route path="*" element={null} />
        </Routes>
        <WhereAmI />
      </AuthProvider>
    </MemoryRouter>,
  );
}
