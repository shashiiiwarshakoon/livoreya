/**
 * Fills the database with the fixed reference data.
 *   npm run seed
 * Safe to run many times: it updates rows that exist and adds the missing ones.
 */
import { parseEnv } from '../config/env.js';
import { connectMongo, disconnectMongo } from '../db/mongo.js';
import { hashPassword } from '../lib/password.js';
import { DivisionModel } from '../modules/divisions/division.model.js';
import { DIVISIONS } from '../modules/divisions/divisions.data.js';
import { UserModel } from '../modules/users/user.model.js';

async function seed() {
  const env = parseEnv(process.env);
  await connectMongo(env.MONGODB_URI);

  await DivisionModel.bulkWrite(
    DIVISIONS.map((d) => ({
      updateOne: { filter: { slug: d.slug }, update: { $set: d }, upsert: true },
    })),
  );
  console.info(`Divisions ready: ${DIVISIONS.length}`);

  // The first admin comes from .env, because nobody can sign up as admin.
  const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME } = process.env;
  if (ADMIN_EMAIL && ADMIN_PASSWORD) {
    if (ADMIN_PASSWORD.length < 12)
      throw new Error('ADMIN_PASSWORD must be at least 12 characters.');
    const email = ADMIN_EMAIL.trim().toLowerCase();
    const exists = await UserModel.exists({ email });
    if (exists) {
      console.info(`Admin already exists: ${email}`);
    } else {
      await UserModel.create({
        fullName: ADMIN_NAME?.trim() || 'Livoreya Admin',
        email,
        passwordHash: await hashPassword(ADMIN_PASSWORD),
        role: 'admin',
      });
      console.info(`Admin created: ${email}`);
    }
  }

  await disconnectMongo();
}

seed().catch(async (err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  await disconnectMongo();
  process.exit(1);
});
