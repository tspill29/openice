// Loads api/src/snapshot.json into the D1 `rink` table.
//
// The table is a cache: this deletes rinks that have left the dataset and
// upserts the rest, so running it twice is the same as running it once.
// Condition reports, ratings and submissions are never touched.
//
//   node scripts/seed.mjs --local    # the wrangler dev database
//   node scripts/seed.mjs --remote   # the real one
//
// Emits SQL and pipes it through `wrangler d1 execute`, which is the only way to
// load a few hundred rows without a request per row.
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve, dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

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
const q = (v) => (v === null || v === undefined ? 'NULL' : `'${String(v).replace(/'/g, "''")}'`);
const b = (v) => (v === undefined || v === null ? 'NULL' : v ? 1 : 0);

// No BEGIN/COMMIT: remote D1 rejects SQL transaction statements outright, and
// it does not need them -- `d1 execute --file` sends the statements as one batch,
// which D1 already applies atomically.
const lines = [];

// Anything no longer in the dataset goes. ON DELETE CASCADE takes its reports
// and ratings with it, which is what we want — the rink isn't there any more.
const ids = snapshot.rinks.map((r) => q(r.id)).join(', ');
lines.push(`DELETE FROM rink WHERE id NOT IN (${ids || "''"});`);

for (const r of snapshot.rinks) {
  lines.push(
    `INSERT INTO rink (id, name, kind, lat, lon, city, region, country, timezone, doc, status, pickup, stick_and_puck, lights, cost, updated_at)
VALUES (${q(r.id)}, ${q(r.name)}, ${q(r.kind)}, ${r.lat}, ${r.lon}, ${q(r.city)}, ${q(r.region)}, ${q(r.country)}, ${q(r.timezone)}, ${q(JSON.stringify(r))}, ${q(r.status)}, ${b(r.pickup)}, ${b(r.stick_and_puck)}, ${b(r.lights)}, ${q(r.cost)}, datetime('now'))
ON CONFLICT (id) DO UPDATE SET
  name = excluded.name, kind = excluded.kind, lat = excluded.lat, lon = excluded.lon,
  city = excluded.city, region = excluded.region, country = excluded.country,
  timezone = excluded.timezone, doc = excluded.doc, status = excluded.status,
  pickup = excluded.pickup, stick_and_puck = excluded.stick_and_puck,
  lights = excluded.lights, cost = excluded.cost, updated_at = excluded.updated_at;`,
  );
}

const file = join(mkdtempSync(join(tmpdir(), 'openice-seed-')), 'seed.sql');
writeFileSync(file, lines.join('\n') + '\n');

console.log(`seeding ${snapshot.rinks.length} rinks (etag ${snapshot.etag}) into ${remote ? 'remote' : 'local'} D1…`);

// shell:true so this works the same from PowerShell, cmd and bash on Windows,
// where `npx` is a .cmd shim that execFile cannot spawn directly.
execFileSync(
  'npx',
  ['wrangler', 'd1', 'execute', 'openice', remote ? '--remote' : '--local', '--file', JSON.stringify(file), '--yes'],
  { cwd: root, stdio: 'inherit', shell: true },
);
console.log('done');
