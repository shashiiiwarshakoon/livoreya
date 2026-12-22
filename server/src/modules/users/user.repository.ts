import type { NewUser, User, UserWithSecret } from './user.types.js';

/**
 * Everything the app needs to do with stored users.
 * The real app uses MongoDB (user.repository.mongo.ts). Tests use a simple
 * in-memory version, so they run fast without a database.
 */
export interface UserRepository {
  findById(id: string): Promise<User | null>;
  findByEmailWithSecret(email: string): Promise<UserWithSecret | null>;
  /** Throws a 409 AppError if the email is already used. */
  create(input: NewUser): Promise<User>;
}
