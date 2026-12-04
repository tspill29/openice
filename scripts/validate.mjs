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

    /*
     * Schema v2 fields. JSON Schema has them shaped right; these are the rules
     * it cannot express, and they are the ones a backfill gets wrong.
     */
    for (const [i, price] of (rink.prices ?? []).entries()) {
      // Paying to skate is not free. Paying for skates might be: a free rink
      // that rents skates is normal, so rentals and memberships are exempt.
      const forSkating = !['rental', 'membership'].includes(price.unit ?? 'session');
      if (price.amount > 0 && forSkating && rink.cost === 'free') {
        problems.push(`${at}: prices[${i}] charges ${price.amount} to skate but cost is 'free'`);
      }
      if (/^\$|^ca\$|^us\$/i.test(price.label.trim())) {
        problems.push(`${at}: prices[${i}].label starts with a currency symbol — the amount is its own field`);
      }
    }
    /*
     * A price for skating settles the cost enum. A price for RENTAL does not:
     * "DCR lists skate rental at $5. It gives no admission price" is a rink
     * whose cost really is unknown and whose rental really is five dollars,
     * and the backfill in scripts/decisions/prices.mjs has 16 of them.
     */
    const chargesToSkate = (rink.prices ?? []).some(
      (price) => price.amount > 0 && !['rental', 'membership'].includes(price.unit ?? 'session'),
    );
    if (chargesToSkate && rink.cost === 'unknown') {
      problems.push(`${at}: a price charges to skate, so cost is not 'unknown'`);
    }

    if (rink.hours) {
      // The prose is the authoritative version and the app always shows it.
      // Structured hours without it means the source text was thrown away.
      if (!rink.hours_note) {
        problems.push(`${at}: hours is set without hours_note — keep the prose, it is what the app shows`);
      }
      if (rink.hours.lights_until && rink.lights !== true) {
        problems.push(`${at}: hours.lights_until is set but lights is not true`);
      }
      // A window has to last some time. Equal open and close is a typo, not a
      // 24-hour rink; those are written 00:00 to 23:59 by the source.
      for (const key of ['regular', 'closures']) {
        for (const [i, w] of (rink.hours[key] ?? []).entries()) {
          if (w.open === w.close) {
            problems.push(`${at}: hours.${key}[${i}] opens and closes at ${w.open}`);
          }
        }
      }
    }

    /*
     * Where the rink came from decides what it must carry.
     *
     * A 'published' rink cites at least one operator page — that is rule 1 and
     * it is the default, so a record that says nothing is held to it.
     *
     * A 'contributed' rink came from a skater through the app. There is no page
     * to cite, which is the whole point: the rinks with no operator at all are
     * exactly the ones only a skater can add. It carries a date instead, and the
     * app marks it as unconfirmed so nobody reads it as a parks department's word.
     */
    const provenance = rink.provenance ?? 'published';
    if (provenance === 'contributed') {
      if (!rink.contributed_at) {
        problems.push(`${at}: contributed rinks need contributed_at (the day it was accepted)`);
      }
      if (rink.verified_at && rink.sources.length === 0) {
        problems.push(`${at}: verified_at says a person confirmed it, so it needs the source they confirmed against`);
      }
    } else if (rink.sources.length === 0) {
      problems.push(`${at}: a published rink must cite at least one source (AGENTS.md rule 1)`);
    }

    if (rink.contributed_at && provenance !== 'contributed') {
      problems.push(`${at}: contributed_at is set but provenance is '${provenance}'`);
    }

    // A rink nobody can point to is not in the dataset. This catches a source
    // that is present but useless.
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
