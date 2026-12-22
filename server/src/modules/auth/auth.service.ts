import { AppError, forbidden } from '../../lib/errors.js';
import { DUMMY_HASH, hashPassword, verifyPassword } from '../../lib/password.js';
import type { UserRepository } from '../users/user.repository.js';
import type { User } from '../users/user.types.js';
import type { LoginInput, RegisterInput } from './auth.schemas.js';

/** Same message for "no such email" and "wrong password", so nobody can test which emails exist. */
export const BAD_LOGIN_MESSAGE = 'The email or password is not correct.';

export class AuthService {
  constructor(private readonly users: UserRepository) {}

  async register(input: RegisterInput): Promise<User> {
    const passwordHash = await hashPassword(input.password);
    // The repository throws 409 if the email is taken (the database has a unique index).
    return this.users.create({
      fullName: input.fullName,
      email: input.email,
      passwordHash,
      role: input.role,
    });
  }

  async login(input: LoginInput): Promise<User> {
    const found = await this.users.findByEmailWithSecret(input.email);
    // Always run bcrypt, even when the email is unknown, so both cases take the same time.
    const ok = await verifyPassword(input.password, found?.passwordHash ?? DUMMY_HASH);
    if (!found || !ok) throw new AppError(401, 'BAD_CREDENTIALS', BAD_LOGIN_MESSAGE);
    if (found.status !== 'active') throw forbidden('This account is suspended. Contact support.');

    const { passwordHash: _hidden, ...user } = found;
    return user;
  }
}
