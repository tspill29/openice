import { applyD1Migrations, env } from 'cloudflare:test';

// Storage is shared within a test file, so this is the base state every test in
// a file starts from: schema applied, no rows.
if (!env.TEST_MIGRATIONS) {
  throw new Error('TEST_MIGRATIONS is missing — vitest.config.ts should inject it.');
}
await applyD1Migrations(env.DB, env.TEST_MIGRATIONS);
