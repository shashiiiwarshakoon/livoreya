import { defineConfig } from 'vitest/config';

// Database tests: start a throw-away MongoDB in memory (mongodb-memory-server).
// The first run downloads a MongoDB binary (about 100 MB), so it is slower.
export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/db/**/*.test.ts'],
    testTimeout: 60_000,
    hookTimeout: 120_000,
  },
});
