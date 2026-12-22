import { defineConfig } from 'vitest/config';

// Fast tests: no real database. They use in-memory repositories (tests/helpers).
export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    exclude: ['tests/db/**'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: [
        'src/server.ts',
        'src/scripts/**',
        'src/db/**',
        'src/**/*.mongo.ts',
        'src/**/*.model.ts',
      ],
      reporter: ['text', 'html'],
    },
  },
});
