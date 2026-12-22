import express from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { parseEnv } from '../src/config/env.js';
import { errorHandler } from '../src/middleware/error.js';
import { requireRole } from '../src/middleware/auth.js';
import { signToken, verifyToken } from '../src/lib/tokens.js';
import { DIVISIONS } from '../src/modules/divisions/divisions.data.js';

const SECRET = 'unit-test-secret-that-is-long-enough-0123456789';

describe('login tokens', () => {
  it('round-trips the user id and role', () => {
    const token = signToken({ sub: 'u1', role: 'owner' }, SECRET, false);
    expect(verifyToken(token, SECRET)).toEqual({ sub: 'u1', role: 'owner' });
  });

  it('rejects tampered, wrongly signed and garbage tokens', () => {
    const token = signToken({ sub: 'u1', role: 'user' }, SECRET, false);
    const [head, , sig] = token.split('.');
    const fakeBody = Buffer.from(JSON.stringify({ sub: 'u1', role: 'admin' })).toString(
      'base64url',
    );
    expect(verifyToken(`${head}.${fakeBody}.${sig}`, SECRET)).toBeNull();
    expect(verifyToken(token, 'a-different-secret-that-is-long-enough-000')).toBeNull();
    expect(verifyToken('not.a.token', SECRET)).toBeNull();
  });

  it('rejects an unsigned token (alg "none")', () => {
    const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url');
    const unsigned = `${b64({ alg: 'none', typ: 'JWT' })}.${b64({ sub: 'u1', role: 'admin' })}.`;
    expect(verifyToken(unsigned, SECRET)).toBeNull();
  });
});

describe('environment settings', () => {
  const good = { MONGODB_URI: 'mongodb://localhost/x', JWT_SECRET: 'x'.repeat(32) };

  it('fills in safe defaults', () => {
    expect(parseEnv(good)).toMatchObject({
      NODE_ENV: 'development',
      PORT: 4000,
      AUTH_RATE_LIMIT: 20,
    });
  });

  it('stops with a clear message when the JWT secret is too short', () => {
    expect(() => parseEnv({ ...good, JWT_SECRET: 'short' })).toThrow(
      /JWT_SECRET: must be at least 32 characters/,
    );
  });

  it('stops when the database address is missing', () => {
    expect(() => parseEnv({ JWT_SECRET: good.JWT_SECRET })).toThrow(/MONGODB_URI: is missing/);
  });
});

describe('requireRole', () => {
  const appFor = (role: 'user' | 'admin' | null) => {
    const app = express();
    app.use((req, _res, next) => {
      if (role) {
        req.user = {
          id: '1',
          fullName: 'A',
          email: 'a@b.com',
          role,
          status: 'active',
          createdAt: new Date(),
        };
      }
      next();
    });
    app.get('/admin-only', requireRole('admin'), (_req, res) => {
      res.json({ ok: true });
    });
    app.use(errorHandler(true));
    return app;
  };

  it('lets an admin in', () => request(appFor('admin')).get('/admin-only').expect(200));
  it('blocks a normal user with 403', () => request(appFor('user')).get('/admin-only').expect(403));
  it('asks a visitor to log in with 401', () =>
    request(appFor(null)).get('/admin-only').expect(401));
});

describe('error handler', () => {
  it('hides the details of unexpected errors in production', async () => {
    const app = express();
    app.get('/boom', () => {
      throw new Error('database password is hunter2');
    });
    app.use(errorHandler(true));

    const original = console.error;
    console.error = () => {}; // keep the test output clean
    const res = await request(app).get('/boom');
    console.error = original;

    expect(res.status).toBe(500);
    expect(JSON.stringify(res.body)).not.toContain('hunter2');
  });
});

describe('division reference data', () => {
  it('has 13 unique slugs and orders 1 to 13', () => {
    expect(new Set(DIVISIONS.map((d) => d.slug)).size).toBe(13);
    expect(DIVISIONS.map((d) => d.order)).toEqual(Array.from({ length: 13 }, (_, i) => i + 1));
  });
});
