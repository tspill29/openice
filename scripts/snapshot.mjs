// Merges data/rinks/*.json into one snapshot the app bundles and the Worker serves.
//
//   app/assets/data/rinks.json   shipped inside the build, so the directory works
//                                with no network at all
//   api/src/snapshot.json        what GET /v1/snapshot returns, with its ETag
//
// Run after any dataset change: `npm run snapshot`.
import { readFileSync, readdirSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dir = resolve(root, 'data/rinks');
const targets = [
  resolve(root, 'app/assets/data/rinks.json'),
  resolve(root, 'api/src/snapshot.json'),
];

const rinks = [];
for (const file of readdirSync(dir).filter((f) => f.endsWith('.json') && !f.startsWith('_')).sort()) {
  rinks.push(...JSON.parse(readFileSync(resolve(dir, file), 'utf8')).rinks);
}
rinks.sort((a, b) => a.id.localeCompare(b.id));

// Content-addressed: the same dataset always produces the same etag, so a build
// that hasn't changed doesn't force every phone to re-download.
const body = JSON.stringify({ rinks });
const etag = createHash('sha256').update(body).digest('hex').slice(0, 16);
const snapshot = {
  version: 1,
  etag,
  count: rinks.length,
  regions: [...new Set(rinks.map((r) => `${r.country}-${r.region}`))].sort(),
  rinks,
};

const out = JSON.stringify(snapshot, null, 2) + '\n';
for (const target of targets) {
  if (!existsSync(dirname(target))) mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, out);
}

console.log(`snapshot etag ${etag}: ${rinks.length} rinks across ${snapshot.regions.join(', ')}`);
for (const t of targets) console.log(`  -> ${t.replace(root, '.')}`);
