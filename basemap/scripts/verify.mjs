/**
 * Smoke test for a deployed basemap. Run it after every re-cut.
 *
 * Checks the things that break silently: a missing fontstack is a map with no
 * labels and no error, a tile route that 404s where it should 204 makes
 * MapLibre retry forever, and an archive whose zoom range disagrees with the
 * style means blank tiles above some zoom nobody tested.
 *
 *   node scripts/verify.mjs [--host https://tiles.fjallout.com] [--coverage]
 *
 * --coverage is the one that matters for the product rather than the plumbing.
 * The extract is cut to boxes around rinks, so a region whose boxes went
 * missing is not a broken route or a bad status code: it is a rink that opens
 * to a blank screen, in one province, and nothing else complains. It samples
 * across the region files and asks for the z-max tile at each.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const i = process.argv.indexOf('--host');
const host = (i === -1 ? 'https://tiles.fjallout.com' : process.argv[i + 1]).replace(/\/$/, '');
const withCoverage = process.argv.includes('--coverage');

/** Tiles are small; a tile with nothing in it still carries the earth polygon. */
const THIN = 500;

/** How many rinks to sample. One per region file, give or take. */
const SAMPLE = 40;

let failures = 0;
function check(name, ok, detail = '') {
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  ${detail}` : ''}`);
  if (!ok) failures++;
}

async function get(path, init) {
  const response = await fetch(`${host}${path}`, init);
  return { status: response.status, headers: response.headers, response };
}

/** The style is the contract: whatever it references has to answer. */
const styleResponse = await fetch(`${host}/style.json`);
check('style.json', styleResponse.ok, `${styleResponse.status}`);
if (!styleResponse.ok) process.exit(1);
const style = await styleResponse.json();

const source = Object.values(style.sources)[0];
check('style names one vector source', source?.type === 'vector');
check('source attributes OpenStreetMap', /openstreetmap/i.test(source?.attribution ?? ''));

// Every fontstack the style actually asks for, not the three we think it asks
// for. A layer added later with a fourth stack would otherwise go unnoticed
// until someone looked at a map with a hole in the labels.
const stacks = new Set();
for (const layer of style.layers) {
  const font = layer.layout?.['text-font'];
  if (Array.isArray(font)) {
    if (font.every((f) => typeof f === 'string')) font.forEach((f) => stacks.add(f));
    else JSON.stringify(font).replace(/"([A-Za-z][A-Za-z ]{2,38})"/g, (_m, name) => stacks.add(name));
  }
}
// The expression walk above also picks up operator names like "case"; only the
// strings that look like a font make it past the glyph fetch, and a real stack
// that 404s is the failure we are looking for.
const fontstacks = [...stacks].filter((name) => / /.test(name) && !/^(?:case|literal|step|get|zoom)$/.test(name));
check('style references fontstacks', fontstacks.length > 0, fontstacks.join(', '));
for (const stack of fontstacks) {
  const { status } = await get(`/fonts/${encodeURIComponent(stack)}/0-255.pbf`);
  check(`glyphs ${stack}`, status === 200, `${status}`);
}

if (style.sprite) {
  for (const suffix of ['.json', '.png', '@2x.json', '@2x.png']) {
    const path = new URL(style.sprite + suffix).pathname;
    const { status } = await get(path);
    check(`sprite ${suffix}`, status === 200, `${status}`);
  }
}

const tileJsonResponse = await fetch(`${host}/tiles.json`);
if (!tileJsonResponse.ok) {
  // Almost always a missing or half-uploaded archive, which the Worker reports
  // as a 503 naming the object. Stop here: every check below reads the header.
  check('tiles.json', false, `${tileJsonResponse.status} ${(await tileJsonResponse.text()).slice(0, 160).trim()}`);
  console.log(`
${failures} check${failures === 1 ? '' : 's'} failed`);
  process.exit(1);
}
const tileJson = await tileJsonResponse.json();
check('tiles.json maxzoom matches the style source', tileJson.maxzoom === source.maxzoom, `archive ${tileJson.maxzoom}, style ${source.maxzoom}`);
check('tiles.json has real bounds', tileJson.bounds?.[0] < tileJson.bounds[2] && tileJson.bounds[1] < tileJson.bounds[3], JSON.stringify(tileJson.bounds));

/** A tile over a rink we know is in the dataset, and one over open ocean. */
function tileFor(lon, lat, z) {
  const n = 2 ** z;
  const s = Math.sin((lat * Math.PI) / 180);
  return [z, Math.floor(((lon + 180) / 360) * n), Math.floor((0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n)];
}

const [z, x, y] = tileFor(-104.8214, 38.8339, tileJson.maxzoom);
const covered = await get(`/${z}/${x}/${y}.mvt`);
const bytes = covered.status === 200 ? (await covered.response.arrayBuffer()).byteLength : 0;
check(`tile ${z}/${x}/${y} over Colorado Springs`, covered.status === 200 && bytes > 1000, `${covered.status}, ${bytes} bytes`);
check('tile content type', covered.headers.get('content-type') === 'application/vnd.mapbox-vector-tile', covered.headers.get('content-type') ?? '');

// Mid-Atlantic: inside the archive's bounding box, outside every rink box. 204
// rather than 404 so MapLibre treats it as empty rather than as an error.
const [oz, ox, oy] = tileFor(-60, 45, tileJson.maxzoom);
const empty = await get(`/${oz}/${ox}/${oy}.mvt`);
check('tile outside the cut region is 204', empty.status === 204, `${empty.status}`);

const above = await get(`/${tileJson.maxzoom + 1}/0/0.mvt`);
check('tile above maxzoom is 204', above.status === 204, `${above.status}`);

const archive = await get(`/openice-${'x'.repeat(8)}.pmtiles`);
check('the archive is not served directly', archive.status === 404, `${archive.status}`);

const unauthorized = await get('/_ingest/start?key=x.pmtiles', { method: 'POST' });
check('ingest refuses an unauthenticated caller', unauthorized.status === 401, `${unauthorized.status}`);

if (withCoverage) {
  const dir = join(import.meta.dirname, '..', '..', 'data', 'rinks');
  const rinks = [];
  for (const file of readdirSync(dir)) {
    if (!file.endsWith('.json')) continue;
    const parsed = JSON.parse(readFileSync(join(dir, file), 'utf8'));
    for (const rink of Array.isArray(parsed) ? parsed : (parsed.rinks ?? [])) {
      if (typeof rink.lat === 'number' && typeof rink.lon === 'number') rinks.push(rink);
    }
  }
  // Every Nth rink rather than N random ones, so two runs sample the same rinks
  // and a regression is the same line twice instead of a new name every time.
  const step = Math.max(1, Math.floor(rinks.length / SAMPLE));
  const sample = rinks.filter((_, n) => n % step === 0).slice(0, SAMPLE);

  const thin = [];
  for (const rink of sample) {
    const [z, x, y] = tileFor(rink.lon, rink.lat, tileJson.maxzoom);
    const { status, response } = await get(`/${z}/${x}/${y}.mvt`);
    const size = status === 200 ? (await response.arrayBuffer()).byteLength : 0;
    if (size < THIN) thin.push(`${rink.region} ${rink.name} (${status}, ${size}B)`);
  }
  check(`every sampled rink has tiles`, thin.length === 0, `${sample.length - thin.length}/${sample.length} of ${rinks.length} rinks`);
  for (const line of thin) console.log(`        ${line}`);
}

console.log(failures === 0 ? '\nall checks passed' : `\n${failures} check${failures === 1 ? '' : 's'} failed`);
process.exit(failures === 0 ? 0 : 1);
