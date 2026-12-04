// Put approved photos in R2 and write them into the dataset.
//
// Hosting is the DATA bucket under rink-photos/, not the photos bucket. The
// photos bucket is user content: it is served only while its report is visible
// and swept of any object no report points at, so a curated photo with no
// report behind it would be deleted by the next cron run -- correctly, by that
// sweep's own rule. commit 143ab83 learned this the first time.
//
// Takes the numbers to SKIP, because the contact sheets number every photo and
// a review comes back as "drop 4, 11 and 23".
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const BUCKET = 'openice-data';
const ACCOUNT = 'b6509987f73c0d82b0e9c5bbdecbc4be';

function upload(entry) {
  // wrangler lives in api/, where it is a local dependency -- running it from
  // the repo root makes npx try to install it into a cache that is in use.
  execFileSync(
    'npx',
    [
      'wrangler',
      'r2',
      'object',
      'put',
      `${BUCKET}/rink-photos/${entry.rink_id}.jpg`,
      `--file=${join('..', entry.path)}`,
      '--content-type=image/jpeg',
      '--remote',
    ],
    { cwd: 'api', stdio: 'inherit', env: { ...process.env, CLOUDFLARE_ACCOUNT_ID: ACCOUNT }, shell: true },
  );
}

/** The dataset entry. Shape fixed by data/rink.schema.json and app/src/data/types.ts. */
export function photoRecord(entry) {
  return {
    url: `/v1/rink-photos/${entry.rink_id}.jpg`,
    credit: entry.credit,
    license: entry.license,
    license_url: entry.license_url,
    source_url: entry.source_url,
    modified: 'Resized to 1600 px and re-encoded.',
    ...(entry.caption ? { caption: entry.caption } : {}),
  };
}

function writeIntoDataset(approved) {
  const byId = new Map(approved.map((e) => [e.rink_id, e]));
  const dir = join('data', 'rinks');
  const changed = new Set();

  // Only the region files that actually hold an approved rink get rewritten:
  // the hourly builder owns this directory and a no-op rewrite of all 60 files
  // is a conflict waiting to happen.
  for (const name of readdirSync(dir).filter((f) => f.endsWith('.json') && !f.startsWith('_'))) {
    const path = join(dir, name);
    const parsed = JSON.parse(readFileSync(path, 'utf8'));
    const rinks = Array.isArray(parsed) ? parsed : parsed.rinks;
    let touched = 0;

    for (const rink of rinks) {
      const entry = byId.get(rink.id);
      if (!entry) continue;
      // Never overwrite a photo that is already there. The five curated ones
      // were chosen by hand and this script has no opinion worth more.
      if (rink.photos?.length) continue;
      rink.photos = [photoRecord(entry)];
      touched += 1;
    }

    if (touched > 0) {
      writeFileSync(path, `${JSON.stringify(parsed, null, 2)}\n`);
      console.log(`${name}: ${touched} photo${touched === 1 ? '' : 's'}`);
      changed.add(name);
    }
  }
  return changed;
}

async function main() {
  const skip = new Set(
    (process.argv.find((a) => a.startsWith('--skip='))?.split('=')[1] ?? '')
      .split(',')
      .filter(Boolean)
      .map(Number),
  );
  const dryRun = process.argv.includes('--dry-run');

  const staged = JSON.parse(readFileSync('data/_photo-staged.json', 'utf8'));
  const approved = staged.filter((_, i) => !skip.has(i + 1));

  console.log(`${staged.length} staged, ${skip.size} skipped, ${approved.length} to publish`);
  const missing = approved.filter((e) => !e.credit || !e.license || !e.license_url || !e.source_url);
  if (missing.length) {
    // docs/SPEC.md line 221: a photo without a credit line does not ship.
    throw new Error(`${missing.length} approved photos are missing a required licence field: ${missing.map((m) => m.rink_id).join(', ')}`);
  }
  if (dryRun) {
    for (const entry of approved) console.log(`  would upload ${entry.rink_id}.jpg (${entry.kb} KB, ${entry.license})`);
    return;
  }

  for (const entry of approved) upload(entry);
  const files = writeIntoDataset(approved);
  console.log(`\npublished ${approved.length}; changed ${files.size} region file${files.size === 1 ? '' : 's'}`);
  console.log('next: npm run validate, then npm run snapshot, then commit');
}

// process.argv[1] is undefined when this module is imported by `node -e`,
// and pathToFileURL throws on undefined rather than returning nothing.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
