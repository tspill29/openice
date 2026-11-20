// Validates every data/rinks/<region>.json against data/rink.schema.json, then
// applies the rules a JSON Schema can't express. Exits non-zero on any failure —
// CI runs this on every pull request to the dataset.
import { readFileSync, readdirSync } from 'node:fs';
import { resolve, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
// The schema declares draft 2020-12, so use Ajv's 2020 build, not its draft-07 default.
import Ajv from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import { boxFor } from './boxes.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dir = resolve(root, 'data/rinks');
const schema = JSON.parse(readFileSync(resolve(root, 'data/rink.schema.json'), 'utf8'));

const ajv = new Ajv({ allErrors: true, strict: true });
addFormats(ajv);
const validate = ajv.compile(schema);

const problems = [];
const seenIds = new Map();
let total = 0;

const files = readdirSync(dir)
  .filter((f) => f.endsWith('.json') && !f.startsWith('_'))
  .sort();

if (files.length === 0) problems.push('data/rinks/ has no region files.');

for (const file of files) {
  const label = `data/rinks/${file}`;
  const raw = readFileSync(resolve(dir, file), 'utf8');

  let doc;
  try {
    doc = JSON.parse(raw);
  } catch (err) {
    problems.push(`${label}: not valid JSON — ${err.message}`);
    continue;
  }

  if (!validate(doc)) {
    for (const e of validate.errors) {
      const where = e.instancePath || '(root)';
      problems.push(`${label} ${where}: ${e.message}${e.params?.allowedValues ? ` (allowed: ${e.params.allowedValues.join(', ')})` : ''}`);
    }
    continue; // shape is wrong; the rules below would just add noise
  }

  // The filename must match what the rinks inside claim, or lookups by region break.
  const [fileCountry, fileRegion] = basename(file, '.json').split('-');

  for (const rink of doc.rinks) {
    total += 1;
    const at = `${label} ${rink.id}`;

    if (seenIds.has(rink.id)) {
      problems.push(`${at}: duplicate id, already in ${seenIds.get(rink.id)}`);
    } else {
      seenIds.set(rink.id, label);
    }

    if (rink.country.toLowerCase() !== fileCountry) {
      problems.push(`${at}: country "${rink.country}" does not match filename "${fileCountry}"`);
    }
    if (rink.region.toLowerCase() !== fileRegion) {
      problems.push(`${at}: region "${rink.region}" does not match filename "${fileRegion}"`);
    }
    if (!rink.id.startsWith(`${rink.country.toLowerCase()}-${rink.region.toLowerCase()}-`)) {
      problems.push(`${at}: id must start with "${rink.country.toLowerCase()}-${rink.region.toLowerCase()}-"`);
    }

    // Coordinates to five decimals, and not the null island.
    for (const key of ['lat', 'lon']) {
      const decimals = String(rink[key]).split('.')[1]?.length ?? 0;
      if (decimals > 5) problems.push(`${at}: ${key} has ${decimals} decimal places, max 5`);
    }
    if (rink.lat === 0 && rink.lon === 0) problems.push(`${at}: coordinates are 0,0`);

    // And inside the region they claim. This is the check that would have caught
    // the Beaver Creek rink sitting in Virginia; see scripts/boxes.mjs.
    const box = boxFor(rink.country, rink.region);
    if (!box) {
      problems.push(`${at}: no bounding box for ${rink.country}-${rink.region} — add one to scripts/boxes.mjs`);
    } else {
      const [minLon, minLat, maxLon, maxLat] = box;
      if (rink.lat < minLat || rink.lat > maxLat || rink.lon < minLon || rink.lon > maxLon) {
        problems.push(
          `${at}: ${rink.lat},${rink.lon} is outside ${rink.country}-${rink.region} — wrong place, or the box is wrong`,
        );
      }
    }

    // A rink nobody can point to is not in the dataset. Schema requires >=1 source;
    // this catches a source that is present but useless.
    for (const [i, src] of rink.sources.entries()) {
      if (!/^https?:\/\//.test(src.url)) {
        problems.push(`${at}: sources[${i}].url is not an http(s) URL`);
      }
      if (src.retrieved > new Date().toISOString().slice(0, 10)) {
        problems.push(`${at}: sources[${i}].retrieved is in the future`);
      }
    }

    // House rule: a photo without a credit does not ship. Schema requires the
    // field; this catches a placeholder.
    for (const [i, photo] of (rink.photos ?? []).entries()) {
      if (/^(tbd|todo|unknown|n\/?a)$/i.test(photo.credit.trim())) {
        problems.push(`${at}: photos[${i}].credit is a placeholder ("${photo.credit}")`);
      }
    }

    // Seasons wrap the new year, so opens > closes is normal — but equal is a typo.
    if (rink.season?.opens && rink.season?.closes && rink.season.opens === rink.season.closes) {
      problems.push(`${at}: season.opens and season.closes are the same day`);
    }

    // 'unverified' is for rinks we can't confirm. If someone set verified_at, it isn't that.
    if (rink.status === 'unverified' && rink.verified_at) {
      problems.push(`${at}: status is 'unverified' but verified_at is set — pick one`);
    }
  }
}

if (problems.length) {
  console.error(`✗ ${problems.length} problem${problems.length === 1 ? '' : 's'} in ${files.length} region file${files.length === 1 ? '' : 's'}:\n`);
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}

console.log(`✓ ${total} rinks in ${files.length} region file${files.length === 1 ? '' : 's'}, all valid`);
