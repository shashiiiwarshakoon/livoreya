import type { RequestHandler } from 'express';
import { forbidden, unauthorized } from '../lib/errors.js';
import { verifyToken } from '../lib/tokens.js';
import type { UserRepository } from '../modules/users/user.repository.js';
import type { Role, User } from '../modules/users/user.types.js';

export const AUTH_COOKIE = 'livoreya_token';

// Lets TypeScript know that routes after requireAuth can read req.user.
declare module 'express-serve-static-core' {
  interface Request {
    user?: User;
  }
}

/**
 * Lets the request through only if it has a valid login cookie for an active user.
 * We load the user from the database every time, so a suspended or deleted
 * account is locked out at once, even if its token has not expired yet.
 */
export function requireAuth(users: UserRepository, jwtSecret: string): RequestHandler {
  return async (req, _res, next) => {
    const token: unknown = req.cookies?.[AUTH_COOKIE];
    const payload = typeof token === 'string' ? verifyToken(token, jwtSecret) : null;
    if (!payload) throw unauthorized();

    const user = await users.findById(payload.sub);
    if (!user) throw unauthorized();
    if (user.status !== 'active') throw forbidden('This account is suspended. Contact support.');

    req.user = user;
    next();
  };
}

/** Use after requireAuth. Example: requireRole('admin') for moderation routes. */
export function requireRole(...allowed: Role[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.user) throw unauthorized();
    if (!allowed.includes(req.user.role)) throw forbidden();
    next();
  };
}
