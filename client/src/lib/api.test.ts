import { describe, expect, it, vi } from 'vitest';
import { api, ApiError } from './api';

describe('api()', () => {
  it('turns an error reply into an ApiError with the server message and fields', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        Response.json(
          {
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Check the fields.',
              fields: { email: 'Bad email' },
            },
          },
          { status: 400 },
        ),
      ),
    );
    await expect(api('/auth/login', { method: 'POST', body: {} })).rejects.toMatchObject({
      status: 400,
      code: 'VALIDATION_ERROR',
      message: 'Check the fields.',
      fields: { email: 'Bad email' },
    });
  });

  it('gives a friendly message when the server cannot be reached', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Promise.reject(new TypeError('Failed to fetch'))),
    );
    const err = await api('/divisions').catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect((err as ApiError).code).toBe('NETWORK');
  });

  it('returns nothing for 204 No Content', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(null, { status: 204 })),
    );
    await expect(api('/auth/logout', { method: 'POST' })).resolves.toBeUndefined();
  });
});
