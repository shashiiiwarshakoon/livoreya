import type { AppConfig } from '../../src/config/env.js';
import { createApp } from '../../src/app.js';
import { DIVISIONS } from '../../src/modules/divisions/divisions.data.js';
import { MemoryDivisionRepository, MemoryUserRepository } from './memoryRepos.js';

export const TEST_CONFIG: AppConfig = {
  nodeEnv: 'test',
  jwtSecret: 'test-secret-that-is-long-enough-for-hs256-0123456789',
  clientOrigin: 'http://localhost:5173',
  authRateLimit: 1000,
  trustProxy: 0,
};

/** A fresh app with empty in-memory storage for each test. */
export function makeTestApp(overrides: Partial<AppConfig> = {}) {
  const users = new MemoryUserRepository();
  const divisions = new MemoryDivisionRepository(DIVISIONS);
  const config = { ...TEST_CONFIG, ...overrides };
  const app = createApp({ config, users, divisions, dbStatus: () => 'up' });
  return { app, users, config };
}
