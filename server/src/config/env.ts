import { z } from 'zod';

/**
 * All settings the server needs, checked once at start-up.
 * If a setting is missing or wrong, the server stops with a clear message
 * instead of failing later in a confusing way.
 */
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  MONGODB_URI: z
    .string({ error: 'is missing. Copy server/.env.example to server/.env and fill it in.' })
    .min(1, 'is empty'),
  JWT_SECRET: z
    .string({ error: 'is missing. Copy server/.env.example to server/.env and fill it in.' })
    .min(32, 'must be at least 32 characters'),
  CLIENT_ORIGIN: z.url().default('http://localhost:5173'),
  ML_SERVICE_URL: z.url().default('http://127.0.0.1:8000'),
  AUTH_RATE_LIMIT: z.coerce.number().int().min(1).default(20),
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),
});

export type Env = z.infer<typeof envSchema>;

/** Settings the Express app uses. Kept separate from Env so tests can build it directly. */
export interface AppConfig {
  nodeEnv: Env['NODE_ENV'];
  jwtSecret: string;
  clientOrigin: string;
  authRateLimit: number;
  trustProxy: number;
}

export function parseEnv(source: NodeJS.ProcessEnv): Env {
  const result = envSchema.safeParse(source);
  if (!result.success) {
    const problems = result.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`);
    throw new Error(`Invalid environment settings:\n${problems.join('\n')}`);
  }
  return result.data;
}

export function toAppConfig(env: Env): AppConfig {
  return {
    nodeEnv: env.NODE_ENV,
    jwtSecret: env.JWT_SECRET,
    clientOrigin: env.CLIENT_ORIGIN,
    authRateLimit: env.AUTH_RATE_LIMIT,
    trustProxy: env.TRUST_PROXY,
  };
}
