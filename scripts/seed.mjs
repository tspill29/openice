// Builds every data/rinks/<country>-<region>.json from scripts/regions/.
//
// Coordinates are never typed by hand. Each record carries the address or place
// string it was published with, and this script geocodes it through OpenStreetMap
// Nominatim, caching hits in data/.geocache.json so re-runs are offline and give
// byte-identical output.
//
//   node scripts/seed.mjs                  # every region, cache first
//   node scripts/seed.mjs us-mn us-wi      # just these
//   node scripts/seed.mjs --refresh        # ignore the cache
//
// Nominatim's usage policy: at most one request per second, descriptive User-Agent.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { regions } from './regions/index.mjs';
import { boxFor } from './boxes.mjs';
import { RETRIEVED, S } from './sources.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = resolve(root, 'data/.geocache.json');
const PENDING = resolve(root, 'data/rinks/_pending.json');
const UA = 'OpenIceDatasetBuilder/1.0 (+https://rinks.fjallout.com)';

const OPTIONAL_FLAGS = ['nets', 'lights', 'warming_house', 'restrooms', 'skate_rental', 'pickup', 'stick_and_puck'];

const args = process.argv.slice(2);
const refresh = args.includes('--refresh');
const only = args.filter((a) => !a.startsWith('--'));

const wanted = only.length ? regions.filter((r) => only.includes(r.file)) : regions;
if (only.length && wanted.length !== only.length) {
  const known = regions.map((r) => r.file).join(', ');
  console.error(`unknown region. known regions: ${known}`);
  process.exit(1);
}

const cache = existsSync(CACHE) && !refresh ? JSON.parse(readFileSync(CACHE, 'utf8')) : {};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Keep only the keys that were actually set. An absent flag is "unknown", not false. */
function known(record, keys) {
  const out = {};
  for (const k of keys) if (record[k] !== undefined) out[k] = record[k];
  return out;
}

/**
 * Geocode within the region's own bounding box. The box is not a nicety: street
 * names repeat across states, and an unbounded search once put a Colorado rink
 * in Virginia. See scripts/boxes.mjs.
 *
 * The cache key carries the region, because the same query bounded differently
 * is a different question.
 */
async function geocode(q, region) {
  const box = boxFor(region.country, region.region);
  if (!box) throw new Error(`no bounding box for ${region.country}-${region.region} - add one to scripts/boxes.mjs`);

  const key = `${region.file}|${q}`;
  if (key in cache) return cache[key];

  const url = new URL('https://nominatim.openstreetmap.org/search');
  url.searchParams.set('q', q);
  url.searchParams.set('format', 'jsonv2');
  url.searchParams.set('limit', '1');
  url.searchParams.set('countrycodes', region.country.toLowerCase());
  url.searchParams.set('viewbox', box.join(','));
  url.searchParams.set('bounded', '1');
  const res = await fetch(url, { headers: { 'User-Agent': UA, 'Accept-Language': 'en' } });
  if (!res.ok) throw new Error(`Nominatim ${res.status} for "${q}"`);
  const [hit] = await res.json();
  cache[key] = hit
    ? {
        lat: Number(Number(hit.lat).toFixed(5)),
        lon: Number(Number(hit.lon).toFixed(5)),
        display: hit.display_name,
      }
    : null;
  writeFileSync(CACHE, JSON.stringify(cache, null, 2) + '\n');
  await sleep(1100);
  return cache[key];
}

/**
 * A query that names a house number should come back with that house number.
 * When it comes back as the bare street instead, Nominatim has handed us the
 * centre of the whole street - which on a long one like East Platte Avenue in
 * Colorado Springs is miles from the rink. Worth knowing about, not worth
 * failing the build over, so it prints and the record gets looked at by hand.
 */
function vagueHit(q, hit) {
  // Québec puts a comma after the number: "4000, boulevard Rosemont".
  const number = /^(\d+)[,\s]/.exec(q)?.[1];
  if (!number || !hit) return false;
  return !hit.display.split(',').some((part) => part.trim() === number);
}

const parked = [];
const vague = [];
let built = 0;

for (const region of wanted) {
  const out = resolve(root, `data/rinks/${region.file}.json`);
  const rinks = [];
  const missed = [];

  for (const record of region.records) {
    const hit = await geocode(record.q, region);
    if (!hit) {
      missed.push(record);
      continue;
    }
    if (vagueHit(record.q, hit)) vague.push({ id: record.id, q: record.q, display: hit.display });
    rinks.push({
      id: record.id,
      name: record.name,
      kind: record.kind,
      lat: hit.lat,
      lon: hit.lon,
      ...known(record, ['address']),
      city: record.city,
      region: region.region,
      country: region.country,
      timezone: record.timezone ?? region.timezone,
      ...known(record, ['elevation_ft']),
      sheets: record.sheets,
      ...known(record, ['size_ft']),
      boards: record.boards,
      ...known(record, OPTIONAL_FLAGS),
      cost: record.cost,
      ...known(record, ['cost_note', 'season', 'hours_note']),
      maintainer: record.maintainer,
      ...known(record, ['phone', 'url', 'notes']),
      sources: [...record.sources, S.nominatim],
      status: record.status,
      ...known(record, ['verified_at']),
    });
  }

  rinks.sort((a, b) => a.id.localeCompare(b.id));
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, JSON.stringify({ rinks }, null, 2) + '\n');
  built += 1;

  // Rinks we know of but cannot place. Kept out of the dataset, kept out of the bin.
  parked.push(
    ...(region.pending ?? []),
    ...missed.map((r) => ({ ...r, blocked_on: `Geocoder returned nothing for "${r.q}".` })),
  );

  console.log(
    `${region.file}: ${rinks.length} rinks` + (missed.length ? `, ${missed.length} parked (no geocode)` : ''),
  );
  if (missed.length) for (const m of missed) console.warn(`  - ${m.id} ("${m.q}")`);
}

writeFileSync(CACHE, JSON.stringify(cache, null, 2) + '\n');

if (vague.length) {
  console.warn(`\n${vague.length} quer${vague.length === 1 ? "y" : "ies"} named a house number and got the whole street back:`);
  for (const v of vague) console.warn(`  - ${v.id}\n      asked "${v.q}"\n      got   "${v.display}"`);
}

// _pending.json is rebuilt from every region, so a partial run would drop the
// regions it skipped. Only a full run writes it.
if (wanted.length === regions.length) {
  parked.sort((a, b) => a.id.localeCompare(b.id));
  writeFileSync(PENDING, JSON.stringify({ pending: parked }, null, 2) + '\n');
  console.log(`\nbuilt ${built} region files (${RETRIEVED}); parked ${parked.length} in data/rinks/_pending.json`);
} else {
  console.log(`\nbuilt ${built} of ${regions.length} region files; left _pending.json alone`);
}
