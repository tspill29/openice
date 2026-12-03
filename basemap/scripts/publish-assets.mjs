/**
 * Publishes the small half of the basemap: the style document, the three Noto
 * Sans stacks and the v4 light sprite sheet.
 *
 * These are not optional extras. A MapLibre style names its glyph and sprite
 * endpoints, and a missing fontstack is a map with no labels at all — not a
 * fallback font, nothing. They go into R2 beside the archive rather than being
 * hotlinked from protomaps.github.io because the whole point of this work is a
 * map that draws with the phone in airplane mode.
 *
 * The fonts are Noto Sans under the SIL Open Font License and the sprites are
 * Protomaps' under BSD-3-Clause; OFL.txt is uploaded with them because the OFL
 * requires the licence to travel with the font.
 *
 *   node scripts/publish-assets.mjs --from <basemaps-assets checkout> [--style ../tiles/style.json]
 *
 * Get that checkout with:
 *   git clone --depth 1 https://github.com/protomaps/basemaps-assets
 *
 * Needs BASEMAP_HOST and BASEMAP_INGEST_SECRET in the environment.
 */
import { readFile, readdir, stat } from 'node:fs/promises';
import { join, resolve } from 'node:path';

// The style asks for exactly these. "Noto Sans Devanagari Regular v1" is in the
// upstream checkout too, and is left there: nothing in the style references it,
// and 256 more objects to serve a script the dataset has no labels in is cost
// without a reader.
const STACKS = ['Noto Sans Regular', 'Noto Sans Medium', 'Noto Sans Italic'];

// Only the light flavor. The app is light-only in v1 by docs/SPEC.md, and
// uploading the other four flavors would be four sprite sheets nothing loads.
const SPRITES = ['light.json', 'light.png', 'light@2x.json', 'light@2x.png'];

const CONCURRENCY = 8;

function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  return i === -1 ? fallback : process.argv[i + 1];
}

const host = process.env.BASEMAP_HOST;
const secret = process.env.BASEMAP_INGEST_SECRET;
const from = arg('from');
const stylePath = resolve(arg('style', join(import.meta.dirname, '..', '..', 'tiles', 'style.json')));
const dryRun = process.argv.includes('--dry-run');

if (!host || !secret) {
  console.error('set BASEMAP_HOST (e.g. https://tiles.fjallout.com) and BASEMAP_INGEST_SECRET');
  process.exit(1);
}
if (!from) {
  console.error('--from <basemaps-assets checkout> is required; see the header of this file');
  process.exit(1);
}

/** Collects every file to publish as [key, absolute path], before sending any of it. */
async function plan() {
  const jobs = [];
  const root = resolve(from);

  for (const stack of STACKS) {
    const dir = join(root, 'fonts', stack);
    let entries;
    try {
      entries = await readdir(dir);
    } catch {
      throw new Error(`fontstack "${stack}" is not in ${root}/fonts — wrong checkout?`);
    }
    const ranges = entries.filter((name) => /^\d+-\d+\.pbf$/.test(name));
    // 0-255 through 65280-65535. A short count means a partial checkout, and
    // the gap would show up as missing labels in one script only, which is the
    // kind of bug nobody finds for a month.
    if (ranges.length !== 256) throw new Error(`"${stack}" has ${ranges.length} ranges, expected 256`);
    for (const name of ranges) jobs.push([`fonts/${stack}/${name}`, join(dir, name)]);
  }

  jobs.push(['fonts/OFL.txt', join(root, 'fonts', 'OFL.txt')]);
  for (const name of SPRITES) jobs.push([`sprites/v4/${name}`, join(root, 'sprites', 'v4', name)]);
  jobs.push(['style.json', stylePath]);

  for (const [, path] of jobs) await stat(path); // fail before uploading anything
  return jobs;
}

async function put(key, path) {
  const body = await readFile(path);
  const url = `${host.replace(/\/$/, '')}/_ingest/object?key=${encodeURIComponent(key)}`;
  const response = await fetch(url, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${secret}`, 'Content-Length': String(body.byteLength) },
    body,
  });
  if (!response.ok) throw new Error(`${key}: ${response.status} ${(await response.text()).slice(0, 200)}`);
  return body.byteLength;
}

const jobs = await plan();
const bytes = (await Promise.all(jobs.map(async ([, p]) => (await stat(p)).size))).reduce((a, b) => a + b, 0);
console.log(`${jobs.length} objects, ${(bytes / 1048576).toFixed(2)} MB -> ${host}`);

if (dryRun) {
  console.log('dry run; nothing uploaded');
  for (const [key] of jobs.slice(0, 3)) console.log(`  ${key}`);
  console.log(`  ... and ${jobs.length - 3} more`);
  process.exit(0);
}

let done = 0;
let sent = 0;
const queue = jobs.slice();
await Promise.all(
  Array.from({ length: CONCURRENCY }, async () => {
    for (let job = queue.shift(); job; job = queue.shift()) {
      // `sent += await put(...)` would read `sent` before awaiting and write
      // back a stale value, so with eight workers in flight the total came out
      // at a ninth of the real figure. Add after the await, not across it.
      const wrote = await put(job[0], job[1]);
      sent += wrote;
      if (++done % 100 === 0 || done === jobs.length) {
        console.log(`  ${done}/${jobs.length} objects, ${(sent / 1048576).toFixed(1)} MB`);
      }
    }
  }),
);
if (sent !== bytes) throw new Error(`sent ${sent} bytes but the plan was ${bytes}`);
console.log(`published ${done} objects, ${(sent / 1048576).toFixed(2)} MB`);
