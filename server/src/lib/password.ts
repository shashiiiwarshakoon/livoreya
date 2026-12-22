import bcrypt from 'bcryptjs';

/**
 * Passwords are never stored. We store a bcrypt hash: a one-way scramble with a random salt.
 * Cost 12 means 2^12 rounds, slow enough to make guessing expensive but still fast for one login.
 */
const COST = 12;

export function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, COST);
}

export function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

/**
 * A real bcrypt hash of a random value. When someone logs in with an unknown email we still
 * compare against this, so the reply takes the same time. Otherwise an attacker could tell
 * which emails have accounts just by timing the reply.
 */
export const DUMMY_HASH = '$2b$12$UeQ5TKe9AhWK3W5lZe0yz.8by4g2IaUctdI66JyeXuEpErHfGKIwu';
