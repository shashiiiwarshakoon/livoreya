import { isValidObjectId } from 'mongoose';
import { conflict } from '../../lib/errors.js';
import { UserModel } from './user.model.js';
import type { UserRepository } from './user.repository.js';
import type { NewUser, Role, User, UserStatus, UserWithSecret } from './user.types.js';

interface StoredUser {
  _id: { toString(): string };
  fullName: string;
  email: string;
  role: string;
  status: string;
  createdAt: Date;
  passwordHash?: string;
}

function toUser(doc: StoredUser): User {
  return {
    id: doc._id.toString(),
    fullName: doc.fullName,
    email: doc.email,
    role: doc.role as Role,
    status: doc.status as UserStatus,
    createdAt: doc.createdAt,
  };
}

/** MongoDB error code for "this unique value already exists". */
const DUPLICATE_KEY = 11000;

export class MongoUserRepository implements UserRepository {
  async findById(id: string): Promise<User | null> {
    // A badly formed id can never match, so skip the query (and avoid a CastError).
    if (!isValidObjectId(id)) return null;
    const doc = await UserModel.findById(id).lean<StoredUser>();
    return doc ? toUser(doc) : null;
  }

  async findByEmailWithSecret(email: string): Promise<UserWithSecret | null> {
    const doc = await UserModel.findOne({ email: email.toLowerCase() })
      .select('+passwordHash')
      .lean<StoredUser>();
    if (!doc || !doc.passwordHash) return null;
    return { ...toUser(doc), passwordHash: doc.passwordHash };
  }

  async create(input: NewUser): Promise<User> {
    try {
      const doc = await UserModel.create(input);
      return toUser(doc.toObject() as StoredUser);
    } catch (err) {
      if ((err as { code?: number }).code === DUPLICATE_KEY) {
        throw conflict('An account with this email already exists.');
      }
      throw err;
    }
  }
}
