import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';
import { cloudflareTest, readD1Migrations } from '@cloudflare/vitest-plugin';

// The tests run inside workerd with real D1 and R2 bindings, not stubs. That is
// the point: the two things that bit us most this week -- SQL that local SQLite
// accepts and D1 rejects, and an R2 object that was missing -- are invisible to
// a mock.
const migrations = await readD1Migrations(resolve(import.meta.dirname, 'migrations'));

export default defineConfig({
  plugins: [
    cloudflareTest({
      wrangler: { configPath: './wrangler.jsonc' },
      miniflare: {
        // Handed to the setup file, which applies them to each test's own
        // isolated database.
        bindings: { TEST_MIGRATIONS: migrations },
      },
    }),
  ],
  test: {
    setupFiles: ['./test/setup.ts'],
  },
  // Note on isolation: this plugin version has no per-test storage reset -- its
  // options schema strips unknown keys, so asking for one fails silently. State
  // is shared within a test file. The tests therefore isolate themselves rather
  // than trusting the runner to do it: `seedRinks` is idempotent, and anything
  // touching the per-hour write budgets uses a fresh device id, since the budget
  // is keyed by device. That holds regardless of the order tests run in.
});
