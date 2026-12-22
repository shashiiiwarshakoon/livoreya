import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import type { AppConfig } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/error.js';
import { authRouter } from './modules/auth/auth.routes.js';
import type { DivisionRepository } from './modules/divisions/divisions.repository.js';
import { divisionsRouter } from './modules/divisions/divisions.routes.js';
import type { UserRepository } from './modules/users/user.repository.js';

/** What the app needs from outside. server.ts passes MongoDB versions; tests pass in-memory ones. */
export interface AppDeps {
  config: AppConfig;
  users: UserRepository;
  divisions: DivisionRepository;
  /** Reports whether the database is reachable, for the health check. */
  dbStatus?: () => 'up' | 'down';
}

export function createApp({ config, users, divisions, dbStatus }: AppDeps): Express {
  const app = express();

  // Behind a host like Render or Railway, trust its proxy so rate limiting sees real IPs.
  app.set('trust proxy', config.trustProxy);

  // Security headers (no-sniff, frame blocking, HSTS...) and no "X-Powered-By: Express".
  app.use(helmet());
  // Only our React app may call the API with cookies.
  app.use(cors({ origin: config.clientOrigin, credentials: true }));
  app.use(express.json({ limit: '100kb' }));
  app.use(cookieParser());
  if (config.nodeEnv === 'development') app.use(morgan('dev'));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', db: dbStatus?.() ?? 'unknown', time: new Date().toISOString() });
  });

  app.use('/api/auth', authRouter(users, config));
  app.use('/api/divisions', divisionsRouter(divisions));

  app.use(notFoundHandler);
  app.use(errorHandler(config.nodeEnv === 'production'));

  return app;
}
