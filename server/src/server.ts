import { createApp } from './app.js';
import { parseEnv, toAppConfig } from './config/env.js';
import { connectMongo, disconnectMongo, mongoStatus } from './db/mongo.js';
import { MongoDivisionRepository } from './modules/divisions/divisions.repository.mongo.js';
import { MongoUserRepository } from './modules/users/user.repository.mongo.js';

async function main() {
  const env = parseEnv(process.env);
  await connectMongo(env.MONGODB_URI);

  const app = createApp({
    config: toAppConfig(env),
    users: new MongoUserRepository(),
    divisions: new MongoDivisionRepository(),
    dbStatus: mongoStatus,
  });

  const server = app.listen(env.PORT, () => {
    console.info(`Livoreya API running on http://localhost:${env.PORT} (${env.NODE_ENV})`);
  });

  // Close cleanly on Ctrl+C or when the host restarts us.
  const shutdown = () => {
    server.close(() => {
      void disconnectMongo().then(() => process.exit(0));
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
