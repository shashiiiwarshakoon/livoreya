import { randomUUID } from 'node:crypto';
import { conflict } from '../../src/lib/errors.js';
import type { Division } from '../../src/modules/divisions/division.types.js';
import type { DivisionRepository } from '../../src/modules/divisions/divisions.repository.js';
import type { UserRepository } from '../../src/modules/users/user.repository.js';
import type { NewUser, User, UserWithSecret } from '../../src/modules/users/user.types.js';

/** A stand-in for MongoDB that keeps users in a Map. Same rules: unique emails, hash hidden. */
export class MemoryUserRepository implements UserRepository {
  readonly rows = new Map<string, UserWithSecret>();

  async findById(id: string): Promise<User | null> {
    const row = this.rows.get(id);
    if (!row) return null;
    const { passwordHash: _hidden, ...user } = row;
    return user;
  }

  async findByEmailWithSecret(email: string): Promise<UserWithSecret | null> {
    for (const row of this.rows.values()) if (row.email === email.toLowerCase()) return { ...row };
    return null;
  }

  async create(input: NewUser): Promise<User> {
    if (await this.findByEmailWithSecret(input.email)) {
      throw conflict('An account with this email already exists.');
    }
    const row: UserWithSecret = {
      ...input,
      id: randomUUID(),
      status: 'active',
      createdAt: new Date(),
    };
    this.rows.set(row.id, row);
    const { passwordHash: _hidden, ...user } = row;
    return user;
  }
}

export class MemoryDivisionRepository implements DivisionRepository {
  constructor(private readonly rows: readonly Division[]) {}

  async list(): Promise<Division[]> {
    return [...this.rows].sort((a, b) => a.order - b.order);
  }

  async findBySlug(slug: string): Promise<Division | null> {
    return this.rows.find((d) => d.slug === slug.toLowerCase()) ?? null;
  }
}
