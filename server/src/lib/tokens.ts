import jwt from 'jsonwebtoken';
import type { Role } from '../modules/users/user.types.js';

/** What we put inside the login token. Only the user id and role: no personal details. */
export interface TokenPayload {
  sub: string;
  role: Role;
}

export const SESSION_DAYS = 1;
export const REMEMBER_DAYS = 7;
const DAY_SECONDS = 24 * 60 * 60;

export function signToken(payload: TokenPayload, secret: string, remember: boolean): string {
  const days = remember ? REMEMBER_DAYS : SESSION_DAYS;
  return jwt.sign(payload, secret, { algorithm: 'HS256', expiresIn: days * DAY_SECONDS });
}

/** Returns the payload, or null if the token is missing, broken, forged or expired. */
export function verifyToken(token: string, secret: string): TokenPayload | null {
  try {
    // Pin the algorithm so a token signed another way ("none", RS256...) is refused.
    const decoded = jwt.verify(token, secret, { algorithms: ['HS256'] });
    if (typeof decoded === 'string' || typeof decoded.sub !== 'string') return null;
    const role = (decoded as { role?: unknown }).role;
    if (role !== 'user' && role !== 'owner' && role !== 'admin') return null;
    return { sub: decoded.sub, role };
  } catch {
    return null;
  }
}
