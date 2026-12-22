import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { AUTH_COOKIE } from '../src/middleware/auth.js';
import { signToken } from '../src/lib/tokens.js';
import { makeTestApp } from './helpers/testApp.js';

const newUser = {
  fullName: 'Nimal Perera',
  email: 'Nimal@Example.com ',
  password: 'safeStreet7',
  role: 'user',
  acceptTerms: true,
};

/** The Set-Cookie header for our login cookie, as one string. */
function authCookie(res: request.Response): string {
  const raw = res.headers['set-cookie'] as unknown as string[] | undefined;
  return (raw ?? []).find((c) => c.startsWith(`${AUTH_COOKIE}=`)) ?? '';
}

describe('POST /api/auth/register', () => {
  let ctx: ReturnType<typeof makeTestApp>;
  beforeEach(() => {
    ctx = makeTestApp();
  });

  it('creates the account, logs the person in and never returns the password hash', async () => {
    const res = await request(ctx.app).post('/api/auth/register').send(newUser);

    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({
      fullName: 'Nimal Perera',
      email: 'nimal@example.com',
      role: 'user',
    });
    expect(JSON.stringify(res.body)).not.toMatch(/password/i);

    const cookie = authCookie(res);
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('SameSite=Lax');
    expect(cookie).not.toContain('Max-Age'); // a session cookie after sign up
  });

  it('stores a bcrypt hash, not the password', async () => {
    await request(ctx.app).post('/api/auth/register').send(newUser);
    const [stored] = [...ctx.users.rows.values()];
    expect(stored?.passwordHash).toMatch(/^\$2[aby]\$12\$/);
    expect(stored?.passwordHash).not.toContain(newUser.password);
  });

  it('refuses a second account with the same email (any letter case)', async () => {
    await request(ctx.app).post('/api/auth/register').send(newUser);
    const res = await request(ctx.app)
      .post('/api/auth/register')
      .send({ ...newUser, email: 'NIMAL@example.com' });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('CONFLICT');
  });

  it('does not let anyone sign up as admin', async () => {
    const res = await request(ctx.app)
      .post('/api/auth/register')
      .send({ ...newUser, role: 'admin' });
    expect(res.status).toBe(400);
    expect(res.body.error.fields.role).toBeDefined();
  });

  it.each([
    ['too short', 'abc12'],
    ['no number', 'onlyletters'],
    ['no letter', '12345678'],
  ])('refuses a weak password (%s)', async (_label, password) => {
    const res = await request(ctx.app)
      .post('/api/auth/register')
      .send({ ...newUser, password });
    expect(res.status).toBe(400);
    expect(res.body.error.fields.password).toBeDefined();
  });

  it('needs the terms to be accepted', async () => {
    const res = await request(ctx.app)
      .post('/api/auth/register')
      .send({ ...newUser, acceptTerms: false });
    expect(res.status).toBe(400);
    expect(res.body.error.fields.acceptTerms).toBeDefined();
  });

  it('asks for the email when it is empty, and for a valid one when it is wrong', async () => {
    const empty = await request(ctx.app)
      .post('/api/auth/register')
      .send({ ...newUser, email: '  ' });
    expect(empty.body.error.fields.email).toBe('Enter your email.');
    const wrong = await request(ctx.app)
      .post('/api/auth/register')
      .send({ ...newUser, email: 'nimal@' });
    expect(wrong.body.error.fields.email).toMatch(/valid email/);
  });

  it('names every bad field in one reply', async () => {
    const res = await request(ctx.app).post('/api/auth/register').send({ email: 'not-an-email' });
    expect(res.status).toBe(400);
    expect(Object.keys(res.body.error.fields)).toEqual(
      expect.arrayContaining(['fullName', 'email', 'password', 'role', 'acceptTerms']),
    );
  });

  it('ignores extra fields like "status" (no mass assignment)', async () => {
    const res = await request(ctx.app)
      .post('/api/auth/register')
      .send({ ...newUser, status: 'active', isAdmin: true });
    expect(res.status).toBe(201);
    const [stored] = [...ctx.users.rows.values()];
    expect(stored).not.toHaveProperty('isAdmin');
  });
});

describe('POST /api/auth/login', () => {
  let ctx: ReturnType<typeof makeTestApp>;
  beforeEach(async () => {
    ctx = makeTestApp();
    await request(ctx.app).post('/api/auth/register').send(newUser);
  });

  it('logs in with the right password', async () => {
    const res = await request(ctx.app)
      .post('/api/auth/login')
      .send({ email: 'nimal@example.com', password: newUser.password });
    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe('nimal@example.com');
    expect(authCookie(res)).toContain('HttpOnly');
  });

  it('keeps the person logged in for 7 days when "Remember me" is ticked', async () => {
    const res = await request(ctx.app)
      .post('/api/auth/login')
      .send({ email: 'nimal@example.com', password: newUser.password, remember: true });
    expect(authCookie(res)).toContain(`Max-Age=${7 * 24 * 60 * 60}`);
  });

  it('gives the same answer for a wrong password and an unknown email', async () => {
    const wrongPassword = await request(ctx.app)
      .post('/api/auth/login')
      .send({ email: 'nimal@example.com', password: 'wrongPass9' });
    const unknownEmail = await request(ctx.app)
      .post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: 'wrongPass9' });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.body).toEqual(unknownEmail.body);
    expect(authCookie(wrongPassword)).toBe('');
  });

  it('refuses a suspended account', async () => {
    const [row] = [...ctx.users.rows.values()];
    row!.status = 'suspended';
    const res = await request(ctx.app)
      .post('/api/auth/login')
      .send({ email: 'nimal@example.com', password: newUser.password });
    expect(res.status).toBe(403);
  });

  it('refuses NoSQL-injection style input', async () => {
    const res = await request(ctx.app)
      .post('/api/auth/login')
      .send({ email: { $gt: '' }, password: { $gt: '' } });
    expect(res.status).toBe(400);
  });

  it('answers 400 for broken JSON', async () => {
    const res = await request(ctx.app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email":');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('BAD_JSON');
  });
});

describe('GET /api/auth/me and POST /api/auth/logout', () => {
  it('returns the logged-in user from the cookie, then logs out', async () => {
    const { app } = makeTestApp();
    const agent = request.agent(app); // keeps cookies between calls, like a browser

    await agent.post('/api/auth/register').send(newUser).expect(201);
    const me = await agent.get('/api/auth/me').expect(200);
    expect(me.body.user.fullName).toBe('Nimal Perera');

    const out = await agent.post('/api/auth/logout').expect(204);
    expect(authCookie(out)).toMatch(/Expires=Thu, 01 Jan 1970/);
    await agent.get('/api/auth/me').expect(401);
  });

  it('refuses requests with no cookie, a forged token, or a deleted user', async () => {
    const { app, config } = makeTestApp();
    await request(app).get('/api/auth/me').expect(401);

    const forged = signToken(
      { sub: 'x', role: 'admin' },
      'some-other-secret-that-is-long-enough',
      false,
    );
    await request(app).get('/api/auth/me').set('Cookie', `${AUTH_COOKIE}=${forged}`).expect(401);

    const ghost = signToken({ sub: 'deleted-user-id', role: 'user' }, config.jwtSecret, false);
    await request(app).get('/api/auth/me').set('Cookie', `${AUTH_COOKIE}=${ghost}`).expect(401);
  });
});

describe('rate limiting', () => {
  it('blocks an IP after too many log in tries', async () => {
    const { app } = makeTestApp({ authRateLimit: 3 });
    const tryLogin = () =>
      request(app).post('/api/auth/login').send({ email: 'a@b.com', password: 'whatever1' });

    for (let i = 0; i < 3; i++) expect((await tryLogin()).status).toBe(401);
    const blocked = await tryLogin();
    expect(blocked.status).toBe(429);
    expect(blocked.body.error.code).toBe('TOO_MANY_REQUESTS');
  });
});
