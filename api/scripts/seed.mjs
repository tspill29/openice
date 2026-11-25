// Loads the built snapshot into the D1 `rink` table.
//
// The table is a cache: this upserts every rink in the dataset, deletes the ones
// that have left it and rebuilds the `rink_fts` search index from the result, so
// running it twice is the same as running it once. Condition reports, ratings
// and submissions are never touched.
//
// It asks the database which ids it holds before writing anything. That read is
// what lets the upserts write only the rinks that actually changed -- see
// scripts/seed-sql.mjs, which is where the reasoning lives.
//
//   node scripts/seed.mjs --local    # the wrangler dev database
//   node scripts/seed.mjs --remote   # the real one
//
// Emits SQL and pipes it through `wrangler d1 execute`, which is the only way to
// load a few hundred rows without a request per row. The statements themselves
// are built in scripts/seed-sql.mjs, which is where the reasoning about D1's
// statement-length limit lives and what api/test/seed.test.ts exercises.
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync, execSync } from 'node:child_process';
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

/**
 * The ids the table holds now, so the seed knows what to delete.
 *
 * execSync with a whole command line rather than execFileSync with an argument
 * array, for the same reason release.mjs does it: `npx` is a .cmd on Windows, so
 * it needs a shell, and a shell re-splits an argument array. The SQL is a fixed
 * literal with nothing interpolated into it.
 *
 * A missing table is not treated as an empty one. "No rinks yet" and "the
 * migrations have not been applied" produce the same empty answer and want
 * completely different actions, and guessing the first would seed a table that
 * is the wrong shape.
 */
function existingIds() {
  let out;
  try {
    out = execSync(
      `npx wrangler d1 execute openice ${remote ? '--remote' : '--local'} --json --command "SELECT id FROM rink"`,
      { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
    );
  } catch (err) {
    console.error(
      `could not read the ids in ${remote ? 'remote' : 'local'} D1:\n${err.stderr || err.message}
If the \`rink\` table does not exist yet, apply the migrations first:
  npm run migrate${remote ? ':remote' : ''}`,
    );
    process.exit(2);
  }
  // wrangler may print a banner before the JSON.
  const start = out.indexOf('[');
  if (start < 0) throw new Error(`no JSON in wrangler output: ${out.slice(0, 200)}`);
  return (JSON.parse(out.slice(start))[0].results ?? []).map((row) => row.id);
}

// One stamp for the whole run, written onto the rows that actually change. One
// constant from here rather than `datetime('now')` per statement, so a batch
// that straddles a second boundary still reads as one release.
const stamp = new Date().toISOString();
const held = existingIds();
const sql = seedSql(snapshot.rinks, stamp, held);

const file = join(mkdtempSync(join(tmpdir(), 'openice-seed-')), 'seed.sql');
writeFileSync(file, sql);

const keep = new Set(snapshot.rinks.map((r) => r.id));
const gone = held.filter((id) => !keep.has(id)).length;
console.log(
  `seeding ${snapshot.rinks.length} rinks (etag ${snapshot.etag}) into ${remote ? 'remote' : 'local'} D1…` +
    `\n  ${held.length} already there${gone ? `, ${gone} leaving the dataset` : ''}; ` +
    'only the rinks that changed are written',
);

// shell:true so this works the same from PowerShell, cmd and bash on Windows,
// where `npx` is a .cmd shim that execFile cannot spawn directly.
execFileSync(
  'npx',
  ['wrangler', 'd1', 'execute', 'openice', remote ? '--remote' : '--local', '--file', JSON.stringify(file), '--yes'],
  { cwd: root, stdio: 'inherit', shell: true },
);
console.log('done');
