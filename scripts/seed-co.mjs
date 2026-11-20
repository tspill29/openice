// Builds data/rinks/us-co.json from scripts/records-co.mjs.
//
// Coordinates are never typed by hand. Each record carries the address or place
// string it was published with, and this script geocodes it through OpenStreetMap
// Nominatim, caching hits in data/.geocache.json so re-runs are offline and give
// byte-identical output.
//
//   node scripts/seed-co.mjs            # use the cache, geocode what's missing
//   node scripts/seed-co.mjs --refresh  # ignore the cache
//
// Nominatim's usage policy: at most one request per second, descriptive User-Agent.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { records, pending } from './records-co.mjs';
import { RETRIEVED, S } from './sources.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = resolve(root, 'data/.geocache.json');
const OUT = resolve(root, 'data/rinks/us-co.json');
const PENDING = resolve(root, 'data/rinks/_pending.json');
const UA = 'OpenIceDatasetBuilder/1.0 (+https://rinks.fjallout.com)';

const OPTIONAL_FLAGS = ['nets', 'lights', 'warming_house', 'restrooms', 'skate_rental', 'pickup', 'stick_and_puck'];

const cache = existsSync(CACHE) && !process.argv.includes('--refresh')
  ? JSON.parse(readFileSync(CACHE, 'utf8'))
  : {};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Keep only the keys that were actually set. An absent flag is "unknown", not false. */
function known(record, keys) {
  const out = {};
  for (const k of keys) if (record[k] !== undefined) out[k] = record[k];
  return out;
}

async function geocode(q) {
  if (q in cache) return cache[q];
  const url = new URL('https://nominatim.openstreetmap.org/search');
  url.searchParams.set('q', q);
  url.searchParams.set('format', 'jsonv2');
  url.searchParams.set('limit', '1');
  url.searchParams.set('countrycodes', 'us');
  const res = await fetch(url, { headers: { 'User-Agent': UA, 'Accept-Language': 'en' } });
  if (!res.ok) throw new Error(`Nominatim ${res.status} for "${q}"`);
  const [hit] = await res.json();
  cache[q] = hit
    ? {
        lat: Number(Number(hit.lat).toFixed(5)),
        lon: Number(Number(hit.lon).toFixed(5)),
        display: hit.display_name,
      }
    : null;
  writeFileSync(CACHE, JSON.stringify(cache, null, 2) + '\n');
  await sleep(1100);
  return cache[q];
}

const rinks = [];
const missed = [];

for (const record of records) {
  const hit = await geocode(record.q);
  if (!hit) {
    missed.push({ record });
    continue;
  }
  rinks.push({
    id: record.id,
    name: record.name,
    kind: record.kind,
    lat: hit.lat,
    lon: hit.lon,
    ...known(record, ['address']),
    city: record.city,
    region: 'CO',
    country: 'US',
    timezone: 'America/Denver',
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
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify({ rinks }, null, 2) + '\n');
writeFileSync(CACHE, JSON.stringify(cache, null, 2) + '\n');

// Rinks we know of but cannot place. Kept out of the dataset, kept out of the bin.
const parked = [
  ...pending,
  ...missed.map((m) => ({ ...m.record, blocked_on: `Geocoder returned nothing for "${m.record.q}".` })),
];
writeFileSync(PENDING, JSON.stringify({ pending: parked }, null, 2) + '\n');

console.log(`wrote ${rinks.length} rinks to data/rinks/us-co.json (built ${RETRIEVED})`);
console.log(`parked ${parked.length} in data/rinks/_pending.json`);
if (missed.length) {
  console.warn(`\ncould not geocode ${missed.length}, parked instead of guessed:`);
  for (const m of missed) console.warn(`  - ${m.record.id} ("${m.record.q}")`);
}
