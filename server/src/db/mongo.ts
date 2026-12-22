import mongoose from 'mongoose';

export async function connectMongo(uri: string): Promise<void> {
  // Refuse query fields that are not in the schema (helps stop NoSQL injection like {"$gt": ""}).
  mongoose.set('strictQuery', true);
  mongoose.set('sanitizeFilter', true);
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10_000 });
  } catch (err) {
    // The two usual causes, named so they are quick to fix.
    throw new Error(
      `Could not connect to MongoDB. Check MONGODB_URI in server/.env, and in Atlas allow your IP ` +
        `under Network Access. (${err instanceof Error ? err.message : String(err)})`,
      { cause: err },
    );
  }
}

export function mongoStatus(): 'up' | 'down' {
  return mongoose.connection.readyState === 1 ? 'up' : 'down';
}

export function disconnectMongo(): Promise<void> {
  return mongoose.disconnect();
}
