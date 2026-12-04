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
  // Bundled in the app: packed, machine-only, and committed because the app
  // build reads it straight off disk.
  resolve(root, 'app/assets/data/rinks.json'),
  // Imported by the Worker: counts and the etag, nothing else. The dataset
  // itself used to live here and was 94% of the Worker's upload.
  resolve(root, 'api/src/snapshot-meta.json'),
  // The plain dataset, uploaded to R2 at deploy time rather than compiled into
  // the Worker. Build output, not committed — `npm run snapshot` rebuilds it.
  resolve(root, 'api/snapshot.dist.json'),
  // The same dataset packed, uploaded alongside it and served by
  // `/v1/snapshot?format=packed`. Byte-identical to the app bundle above, by
  // construction rather than by promise — both are the same `bundled` string
  // below. It is written out a second time instead of uploading the app's asset
  // so that api/ builds and publishes only out of api/; a publish step that
  // reached into app/assets would break the next time either tree moved.
  // Build output, not committed.
  resolve(root, 'api/snapshot.packed.dist.json'),
];

const rinks = [];
for (const file of readdirSync(dir).filter((f) => f.endsWith('.json') && !f.startsWith('_')).sort()) {
  rinks.push(...JSON.parse(readFileSync(resolve(dir, file), 'utf8')).rinks);
}
// Name order, with the id breaking ties, because that is the order the app
// shows the directory in. It used to be id order, which says nothing about a
// name -- `us-mt-helena-memorial-park` could sort anywhere -- so every phone
// sorted the whole dataset on every launch, twice on a launch that adopts a
// cached copy. Measured on desktop V8 at 20,000 rinks, that put the app's
// unpack at 77.1 ms against 57.9 ms for a name-ordered snapshot. The app checks
// rather than trusting it (see `byName` in app/src/data/dataset.ts), so
// emitting any other order is slower, not wrong. The id tie-break is only there
// to keep the file byte-identical between two runs over the same data.
rinks.sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));

// Content-addressed: the same dataset always produces the same etag, so a build
// that hasn't changed doesn't force every phone to re-download.
const body = JSON.stringify({ rinks });
const etag = createHash('sha256').update(body).digest('hex').slice(0, 16);

/**
 * When this snapshot was built.
 *
 * The app holds up to three copies of the dataset -- the one in its build, one
 * it fetched earlier and kept, and whatever GET /v1/snapshot answers now -- and
 * adopts a copy only if this stamp is later than the one it is already showing.
 * The etag cannot do that job: it is a content hash, so it tells you two copies
 * differ but not which came first, and production has legitimately been behind
 * the bundle for days at a time. Without an order, a refresh could delete rinks
 * off a skater's map.
 *
 * Kept byte-stable when the dataset has not changed. The etag is
 * content-addressed on purpose, so that an unchanged build does not make every
 * phone re-download what it already holds; a timestamp that moved on every run
 * would undo exactly that.
 */
const previousMeta = existsSync(targets[1]) ? JSON.parse(readFileSync(targets[1], 'utf8')) : null;
const generated =
  previousMeta && previousMeta.etag === etag && typeof previousMeta.generated === 'string'
    ? previousMeta.generated
    : new Date().toISOString();

const snapshot = {
  version: 1,
  etag,
  generated,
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
/**
 * Fields worth interning. These repeat hard: one parks department page is the
 * source for every rink it runs, and the notes carry shared boilerplate.
 *
 * `sources` is handled separately and more finely. Interning whole source
 * ARRAYS only helps when two rinks cite exactly the same set; interning each
 * source OBJECT helps whenever they share even one, which at 399 rinks is 911
 * citations drawn from 269 distinct pages.
 */
const POOLED = ['notes', 'url', 'hours_note', 'cost_note', 'timezone', 'hours', 'prices'];

/**
 * Pack for the app: intern the repeated values, then drop the key names by
 * writing each rink as a row against a shared column list.
 *
 * The key names were 22% of the file — `"country":` costs ten bytes on every
 * rink forever. The column list is built from the data rather than written
 * down here, so a field the builder starts using is packed automatically and
 * there is no second list to keep in step with the first.
 */
function pack(all) {
  const pool = Object.fromEntries(POOLED.map((f) => [f, []]));
  const seen = Object.fromEntries(POOLED.map((f) => [f, new Map()]));
  const sourcePool = [];
  const sourceSeen = new Map();

  const columns = [];
  for (const rink of all) for (const key of Object.keys(rink)) {
    if (!columns.includes(key)) columns.push(key);
  }

  const intern = (field, value) => {
    const key = JSON.stringify(value);
    let index = seen[field].get(key);
    if (index === undefined) {
      index = pool[field].length;
      pool[field].push(value);
      seen[field].set(key, index);
    }
    return index;
  };

  const rows = all.map((rink) => {
    const copy = { ...rink };
    copy.sources = rink.sources.map((source) => {
      const key = JSON.stringify(source);
      let index = sourceSeen.get(key);
      if (index === undefined) {
        index = sourcePool.length;
        sourcePool.push(source);
        sourceSeen.set(key, index);
      }
      return index;
    });
    for (const field of POOLED) if (field in copy) copy[field] = intern(field, copy[field]);
    // null, not undefined: JSON drops undefined and the row would lose its shape.
    return columns.map((c) => (c in copy ? copy[c] : null));
  });

  return { columns, pool, sourcePool, rows };
}

for (const target of targets) {
  if (!existsSync(dirname(target))) mkdirSync(dirname(target), { recursive: true });
}

const { columns, pool, sourcePool, rows } = pack(rinks);

// The app's copy is packed and minified: it is parsed on every cold start and
// counts against the download size, and nobody reads it by hand.
const bundled = JSON.stringify({ ...snapshot, version: 3, columns, pool, sourcePool, rinks: rows });

// The Worker's default copy stays plain. GET /v1/snapshot is a public format for
// an open dataset, so it should be readable without knowing our packing scheme,
// and it is served gzipped, which recovers most of the difference anyway.
//
// `?format=packed` serves `bundled` instead, for our own client. Gzip does NOT
// recover the difference where the app pays it: the phone parses what it stores,
// and it stores 2.3x more bytes and spends 2.3x the parse to hold the plain form
// in its cache directory. See startDataset in app/src/data/dataset.ts.
const served = JSON.stringify(snapshot);

// What the Worker imports: a few hundred bytes, so its upload stops growing
// with the dataset. The rinks themselves are in D1 and in R2.
const meta = JSON.stringify(
  { version: snapshot.version, etag, generated, count: snapshot.count, regions: snapshot.regions },
  null,
  2,
);

writeFileSync(targets[0], bundled + '\n');
writeFileSync(targets[1], meta + '\n');
writeFileSync(targets[2], served + '\n');
writeFileSync(targets[3], bundled + '\n');

const plain = JSON.stringify(snapshot, null, 2).length;
const saved = ((1 - bundled.length / plain) * 100).toFixed(0);
console.log(`snapshot etag ${etag}: ${rinks.length} rinks across ${snapshot.regions.length} regions`);
console.log(`  built   ${generated}${generated === previousMeta?.generated ? '  (unchanged)' : ''}`);
console.log(`  bundle  ${(bundled.length / 1024).toFixed(0)} KB  (${saved}% off the plain form, ${columns.length} columns, ${sourcePool.length} distinct sources)`);
console.log(`  served  ${(served.length / 1024).toFixed(0)} KB  plain, for R2, and ${(bundled.length / 1024).toFixed(0)} KB packed — upload both with: cd api; npm run publish:snapshot`);
console.log(`  meta    ${(meta.length / 1024).toFixed(1)} KB  compiled into the Worker`);
for (const t of targets) console.log(`  -> ${t.replace(root, '.')}`);
