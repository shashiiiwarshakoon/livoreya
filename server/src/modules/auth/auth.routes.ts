import { Router, type CookieOptions, type Response } from 'express';
import type { AppConfig } from '../../config/env.js';
import { REMEMBER_DAYS, signToken } from '../../lib/tokens.js';
import { AUTH_COOKIE, requireAuth } from '../../middleware/auth.js';
import { authRateLimit } from '../../middleware/rateLimit.js';
import { validateBody } from '../../middleware/validate.js';
import type { UserRepository } from '../users/user.repository.js';
import { toPublicUser, type User } from '../users/user.types.js';
import {
  loginSchema,
  registerSchema,
  type LoginInput,
  type RegisterInput,
} from './auth.schemas.js';
import { AuthService } from './auth.service.js';

export function authRouter(users: UserRepository, config: AppConfig): Router {
  const router = Router();
  const service = new AuthService(users);
  const limiter = authRateLimit(config.authRateLimit);

  /**
   * The token lives in an httpOnly cookie: page scripts cannot read it, so an XSS bug
   * cannot steal it. SameSite=Lax stops other sites from sending it with their forms.
   * Secure=true in production means it only travels over HTTPS.
   */
  const cookieOptions = (remember: boolean): CookieOptions => ({
    httpOnly: true,
    sameSite: 'lax',
    secure: config.nodeEnv === 'production',
    path: '/',
    // No maxAge = the cookie is deleted when the browser closes ("Remember me" not ticked).
    ...(remember ? { maxAge: REMEMBER_DAYS * 24 * 60 * 60 * 1000 } : {}),
  });

  const startSession = (res: Response, user: User, remember: boolean) => {
    const token = signToken({ sub: user.id, role: user.role }, config.jwtSecret, remember);
    res.cookie(AUTH_COOKIE, token, cookieOptions(remember));
  };

  // POST /api/auth/register  { fullName, email, password, role, acceptTerms }
  router.post('/register', limiter, validateBody(registerSchema), async (req, res) => {
    const user = await service.register(req.body as RegisterInput);
    startSession(res, user, false);
    res.status(201).json({ user: toPublicUser(user) });
  });

  // POST /api/auth/login  { email, password, remember }
  router.post('/login', limiter, validateBody(loginSchema), async (req, res) => {
    const input = req.body as LoginInput;
    const user = await service.login(input);
    startSession(res, user, input.remember);
    res.json({ user: toPublicUser(user) });
  });

  // POST /api/auth/logout
  router.post('/logout', (_req, res) => {
    res.clearCookie(AUTH_COOKIE, cookieOptions(false));
    res.status(204).end();
  });

  // GET /api/auth/me -> who is logged in (the React app calls this on load)
  router.get('/me', requireAuth(users, config.jwtSecret), (req, res) => {
    res.json({ user: toPublicUser(req.user!) });
  });

  return router;
}
