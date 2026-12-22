/**
 * Runs the real MongoDB repositories against a throw-away in-memory MongoDB.
 *   npm run test:db
 */
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { connectMongo } from '../../src/db/mongo.js';
import { DivisionModel } from '../../src/modules/divisions/division.model.js';
import { DIVISIONS } from '../../src/modules/divisions/divisions.data.js';
import { MongoDivisionRepository } from '../../src/modules/divisions/divisions.repository.mongo.js';
import { UserModel } from '../../src/modules/users/user.model.js';
import { MongoUserRepository } from '../../src/modules/users/user.repository.mongo.js';

let mongo: MongoMemoryServer;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await connectMongo(mongo.getUri());
  await UserModel.syncIndexes(); // builds the unique email index
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo?.stop();
});

beforeEach(async () => {
  await UserModel.deleteMany({});
  await DivisionModel.deleteMany({});
});

describe('MongoUserRepository', () => {
  const repo = new MongoUserRepository();
  const input = {
    fullName: 'Ayesha Silva',
    email: 'ayesha@example.com',
    passwordHash: '$2b$12$hash',
    role: 'owner' as const,
  };

  it('creates a user and hides the hash in normal reads', async () => {
    const created = await repo.create(input);
    expect(created).toMatchObject({ fullName: 'Ayesha Silva', role: 'owner', status: 'active' });
    expect(created).not.toHaveProperty('passwordHash');

    const found = await repo.findById(created.id);
    expect(found?.email).toBe('ayesha@example.com');
    expect(found).not.toHaveProperty('passwordHash');
  });

  it('loads the hash only through findByEmailWithSecret', async () => {
    await repo.create(input);
    const withSecret = await repo.findByEmailWithSecret('AYESHA@example.com');
    expect(withSecret?.passwordHash).toBe('$2b$12$hash');
  });

  it('turns a duplicate email into a 409', async () => {
    await repo.create(input);
    await expect(repo.create(input)).rejects.toMatchObject({ status: 409 });
  });

  it('returns null for a badly formed id instead of crashing', async () => {
    expect(await repo.findById('not-an-object-id')).toBeNull();
  });
});

describe('MongoDivisionRepository', () => {
  it('lists divisions in order without database ids', async () => {
    await DivisionModel.insertMany([...DIVISIONS].reverse());
    const list = await new MongoDivisionRepository().list();
    expect(list.map((d) => d.order)).toEqual(DIVISIONS.map((d) => d.order));
    expect(list[0]).not.toHaveProperty('_id');
  });
});
