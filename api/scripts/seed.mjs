// Loads the built snapshot into the D1 `rink` table.
//
// The table is a cache: this upserts every rink in the dataset, deletes whatever
// is left over and rebuilds the `rink_fts` search index from the result, so
// running it twice is the same as running it once. Condition reports, ratings
// and submissions are never touched.
//
//   node scripts/seed.mjs --local    # the wrangler dev database
//   node scripts/seed.mjs --remote   # the real one
//
// Emits SQL and pipes it through `wrangler d1 execute`, which is the only way to
// load a few hundred rows without a request per row. The statements themselves
// are built in scripts/seed-sql.mjs, which is where the reasoning about D1's
// statement-length limit lives and what api/test/seed.test.ts exercises.
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve, dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { seedSql } from './seed-sql.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');

const remote = process.argv.includes('--remote');
const local = process.argv.includes('--local');
if (remote === local) {
  console.error('Pick exactly one: --local or --remote');
  process.exit(2);
}

// `snapshot.dist.json` is the plain, unpacked dataset that `npm run snapshot`
// builds at the repo root. It is gitignored and not compiled into the Worker --
// the Worker streams the same bytes from R2 -- so if it is missing, say what to
// run rather than dying on an ENOENT stack.
const snapshotPath = resolve(root, 'snapshot.dist.json');
if (!existsSync(snapshotPath)) {
  console.error(
    `${snapshotPath} is missing.
Run \`npm run snapshot\` at the repo root first; it builds this file.`,
  );
  process.exit(2);
}
const snapshot = JSON.parse(readFileSync(snapshotPath, 'utf8'));

// One stamp for the whole run: every upsert writes it and the delete keeps only
// what carries it. See scripts/seed-sql.mjs.
const stamp = new Date().toISOString();
const sql = seedSql(snapshot.rinks, stamp);

const file = join(mkdtempSync(join(tmpdir(), 'openice-seed-')), 'seed.sql');
writeFileSync(file, sql);

console.log(`seeding ${snapshot.rinks.length} rinks (etag ${snapshot.etag}) into ${remote ? 'remote' : 'local'} D1…`);

// shell:true so this works the same from PowerShell, cmd and bash on Windows,
// where `npx` is a .cmd shim that execFile cannot spawn directly.
execFileSync(
  'npx',
  ['wrangler', 'd1', 'execute', 'openice', remote ? '--remote' : '--local', '--file', JSON.stringify(file), '--yes'],
  { cwd: root, stdio: 'inherit', shell: true },
);
console.log('done');
