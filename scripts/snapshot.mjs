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

/**
 * Fields worth interning in the app's copy. These repeat hard: one parks
 * department page is the source for every rink it runs, and the notes carry
 * shared boilerplate. At 110 rinks that is a third of the file, and the ratio
 * improves as states fill in, because a bigger dataset means more rinks per
 * operator rather than more operators.
 *
 * Chosen by measurement, not instinct: short enums like `kind` were left out
 * because the index costs about what the value does.
 */
const POOLED = ['sources', 'notes', 'url', 'hours_note', 'cost_note', 'timezone'];

/** Replace repeated values with an index into a pool. Lossless; the app rebuilds it. */
function intern(all) {
  const pool = Object.fromEntries(POOLED.map((f) => [f, []]));
  const seen = Object.fromEntries(POOLED.map((f) => [f, new Map()]));

  const packed = all.map((rink) => {
    const copy = { ...rink };
    for (const field of POOLED) {
      if (!(field in copy)) continue;
      const key = JSON.stringify(copy[field]);
      let index = seen[field].get(key);
      if (index === undefined) {
        index = pool[field].length;
        pool[field].push(copy[field]);
        seen[field].set(key, index);
      }
      copy[field] = index;
    }
    return copy;
  });

  return { pool, packed };
}

for (const target of targets) {
  if (!existsSync(dirname(target))) mkdirSync(dirname(target), { recursive: true });
}

const { pool, packed } = intern(rinks);

// The app's copy is interned and minified: it is parsed on every cold start and
// counts against the download size, and nobody reads it by hand.
const bundled = JSON.stringify({ ...snapshot, version: 2, pool, rinks: packed });

// The Worker's copy stays plain. GET /v1/snapshot is a public format for an open
// dataset, so it should be readable without knowing our packing scheme, and it is
// served gzipped, which recovers most of the difference anyway.
const served = JSON.stringify(snapshot);

writeFileSync(targets[0], bundled + '\n');
writeFileSync(targets[1], served + '\n');

const plain = JSON.stringify(snapshot, null, 2).length;
const saved = ((1 - bundled.length / plain) * 100).toFixed(0);
console.log(`snapshot etag ${etag}: ${rinks.length} rinks across ${snapshot.regions.join(', ')}`);
console.log(`  bundle  ${(bundled.length / 1024).toFixed(0)} KB  (${saved}% off the plain form)`);
console.log(`  served  ${(served.length / 1024).toFixed(0)} KB  plain, gzipped on the wire`);
for (const t of targets) console.log(`  -> ${t.replace(root, '.')}`);
