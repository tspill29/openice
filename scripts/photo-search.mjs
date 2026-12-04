// Look for a licensed photograph of each rink.
//
// Only sources that state a licence, because data/types' Photo makes credit,
// license, license_url and source_url all required and docs/SPEC.md line 221
// says a photo without a credit line does not ship. Google Images cannot fill
// those fields; Wikimedia Commons can, and it needs no API key.
//
// Two searches per rink, because they fail differently:
//
//   geosearch  Files Commons knows the coordinates of, within a radius. Finds
//              photographs nobody titled usefully, and misses anything
//              untagged — which is most phone photos.
//   text       Files whose title or description mentions the rink and the town.
//              Finds the untagged ones, and happily returns a photo of a
//              different rink with a similar name, so the distance check does
//              not apply and a human has to look.
//
// Writes candidates to a file. Nothing goes into the dataset from here: a hit
// near a rink is as likely to be a photo of the church across the road, and
// the dataset is reviewed.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const API = 'https://commons.wikimedia.org/w/api.php';

// Wikimedia asks automated clients to identify themselves and to point at
// something a maintainer can read. The dataset's own public repository is that.
const UA = 'OpenIce-dataset/1.0 (+https://github.com/tspill29/openice; outdoor rink directory)';

/** Metres around a rink that a geotagged photo could plausibly be of it. */
const RADIUS_M = 400;

/** Licences we can actually ship. Anything else is a candidate we throw away. */
const OK_LICENCE = /^(cc0|cc[- ]by([- ]sa)?|public domain|pd|no restrictions)/i;

/**
 * Word boundaries, and the reason is three false positives from the first run:
 * "Saskatoon" matched a bare `skat`, and "Police" and "license" both matched a
 * bare `ice`. A substring match on `ice` will find a photograph of anything.
 */
const KEYWORDS = /\b(rinks?|skating|skaters?|skate|ice|hockey|arena|patinoire|oval|curling)\b/i;

/**
 * Words that mean the file is not a photograph of a rink however it matched.
 * A park sign has the park's name on it and is geotagged to the park.
 */
export const NOT_A_RINK = /\b(sign|signage|map|logo|plaque|diagram|poster|seal|flag|coat of arms|statue|sculpture|hazard|bocce|bucket|immigration|protest|banner|rally|detention|memorial service)\b/i;

function rinkFiles() {
  const dir = join('data', 'rinks');
  return readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .map((f) => ({ file: f, path: join(dir, f) }));
}

export function loadRinks() {
  const out = [];
  for (const { file, path } of rinkFiles()) {
    const parsed = JSON.parse(readFileSync(path, 'utf8'));
    const rinks = Array.isArray(parsed) ? parsed : (parsed.rinks ?? []);
    for (const rink of rinks) out.push({ ...rink, _file: file });
  }
  return out;
}

async function api(params) {
  const url = new URL(API);
  url.search = new URLSearchParams({ format: 'json', origin: '*', ...params }).toString();
  const res = await fetch(url, { headers: { 'user-agent': UA } });
  if (!res.ok) throw new Error(`commons ${res.status} for ${JSON.stringify(params)}`);
  return res.json();
}

/** extmetadata values arrive as HTML. The credit line is text, so strip it. */
function plain(value) {
  if (!value) return '';
  return String(value)
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function metres(a, b) {
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/**
 * Words too common in rink names to tell two rinks apart. Almost every entry in
 * the dataset is some arrangement of park, community, memorial and arena.
 */
const COMMON = new Set([
  'park', 'parks', 'rink', 'rinks', 'ice', 'skating', 'skate', 'arena', 'outdoor',
  'community', 'centre', 'center', 'municipal', 'city', 'town', 'the', 'and',
  'memorial', 'recreation', 'oval', 'pond', 'lake', 'north', 'south', 'east',
  'west', 'upper', 'lower', 'public', 'school', 'field', 'sports', 'complex',
]);

/** The distinctive words in a rink's name: what would identify it in a filename. */
function nameTokens(rink) {
  const city = rink.city.toLowerCase();
  return rink.name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 4 && !COMMON.has(t) && !city.includes(t));
}

/**
 * Is this file plausibly OF this rink, rather than merely of the same town?
 *
 * Toronto is why this exists. A town search for a Toronto rink returns nine
 * photographs of Nathan Phillips Square and City Hall, five to seven
 * kilometres away, every one of them with "Toronto" in the title. Coordinates
 * settle it where a file has them; where it has none, the file has to name
 * something distinctive from the rink's own name.
 */
const NEAR_M = 1200;

function plausible(hit, rink) {
  if (hit.distance_m !== null) return hit.distance_m <= NEAR_M;
  const title = hit.title.toLowerCase();
  const tokens = nameTokens(rink);
  return tokens.length > 0 && tokens.some((t) => title.includes(t));
}

function candidate(page, rink, how) {
  const info = page.imageinfo?.[0];
  if (!info) return null;
  const meta = info.extmetadata ?? {};
  const licence = plain(meta.LicenseShortName?.value);
  if (!OK_LICENCE.test(licence)) return null;
  // A thumbnail is not a photograph, and the rink page draws its hero at the
  // full width of the screen: an 800 px photograph is visibly soft there, and
  // the drawn scene it would replace is not. 1200 is the floor.
  if ((info.width ?? 0) < 1200) return null;
  if (!/\.(jpe?g|png)$/i.test(page.title)) return null;
  if (NOT_A_RINK.test(page.title)) return null;

  const coords = page.coordinates?.[0];
  return {
    rink_id: rink.id,
    rink_name: rink.name,
    rink_where: `${rink.city}, ${rink.region}`,
    how,
    title: page.title,
    width: info.width,
    height: info.height,
    credit: plain(meta.Artist?.value) || plain(meta.Credit?.value) || null,
    license: licence,
    license_url: plain(meta.LicenseUrl?.value) || null,
    source_url: info.descriptionurl,
    thumb: info.thumburl,
    file_url: info.url,
    distance_m:
      coords && typeof coords.lat === 'number'
        ? Math.round(metres(rink, { lat: coords.lat, lon: coords.lon }))
        : null,
  };
}

async function nearby(rink) {
  const data = await api({
    action: 'query',
    generator: 'geosearch',
    ggscoord: `${rink.lat}|${rink.lon}`,
    ggsradius: String(RADIUS_M),
    ggslimit: '40',
    ggsnamespace: '6',
    prop: 'imageinfo|coordinates',
    iiprop: 'url|size|extmetadata',
    iiurlwidth: '600',
  });
  const pages = Object.values(data.query?.pages ?? {});
  return pages
    .map((page) => candidate(page, rink, 'geosearch'))
    .filter((c) => c && KEYWORDS.test(c.title));
}

async function byName(rink) {
  const data = await api({
    action: 'query',
    generator: 'search',
    gsrsearch: `${rink.name} ${rink.city}`,
    gsrnamespace: '6',
    gsrlimit: '8',
    prop: 'imageinfo|coordinates',
    iiprop: 'url|size|extmetadata',
    iiurlwidth: '600',
  });
  const pages = Object.values(data.query?.pages ?? {});
  return pages
    .map((page) => candidate(page, rink, 'text'))
    .filter((c) => c && KEYWORDS.test(c.title) && plausible(c, rink));
}

/**
 * The town plus what we are looking for, rather than the rink's own name.
 *
 * Most of these rinks are named after a park or a person and Commons has them
 * filed under whatever the photographer called them. This is the search that
 * found "Christmas ice rink at Belmar.jpg" when the rink's own name, "Belmar",
 * did not.
 */
async function byTown(rink) {
  const data = await api({
    action: 'query',
    generator: 'search',
    gsrsearch: `${rink.city} ${rink.region} ice rink skating`,
    gsrnamespace: '6',
    gsrlimit: '10',
    prop: 'imageinfo|coordinates',
    iiprop: 'url|size|extmetadata',
    iiurlwidth: '600',
  });
  const pages = Object.values(data.query?.pages ?? {});
  return pages
    .map((page) => candidate(page, rink, 'town'))
    .filter((c) => c && KEYWORDS.test(c.title) && plausible(c, rink));
}

export async function searchRink(rink) {
  const found = [];
  for (const run of [nearby, byName, byTown]) {
    try {
      found.push(...(await run(rink)));
    } catch (error) {
      console.error(`  ${rink.id}: ${error.message}`);
    }
  }
  // One file can match both ways; keep the geosearch copy, which carries a distance.
  const seen = new Set();
  return found.filter((c) => (seen.has(c.title) ? false : seen.add(c.title)));
}

async function main() {
  const args = process.argv.slice(2);
  const sampleArg = args.find((a) => a.startsWith('--sample='));
  const out = args.find((a) => a.startsWith('--out='))?.split('=')[1];

  let rinks = loadRinks().filter((r) => !r.photos?.length);

  // Named rinks, for trying the pipeline on a known hit without a full sweep.
  const ids = args.find((a) => a.startsWith('--ids='))?.split('=')[1];
  if (ids) {
    const wanted = new Set(ids.split(','));
    rinks = rinks.filter((r) => wanted.has(r.id));
  }

  if (sampleArg) {
    // Every Nth rink across the region files, so the sample spans the country
    // rather than being the first N of Alberta.
    const n = Number(sampleArg.split('=')[1]);
    const step = Math.max(1, Math.floor(rinks.length / n));
    rinks = rinks.filter((_, i) => i % step === 0).slice(0, n);
  }

  console.log(`searching ${rinks.length} rinks without a photo\n`);
  const all = [];
  let hits = 0;
  for (const [i, rink] of rinks.entries()) {
    const found = await searchRink(rink);
    if (found.length) {
      hits += 1;
      console.log(`${rink.id}  ${found.length} candidate${found.length === 1 ? '' : 's'}`);
      for (const c of found) {
        console.log(`    ${c.how.padEnd(9)} ${c.license.padEnd(14)} ${c.distance_m === null ? '   -' : `${String(c.distance_m).padStart(4)}m`}  ${c.title.replace('File:', '')}`);
      }
      all.push(...found);
    }
    if ((i + 1) % 25 === 0) console.log(`  ... ${i + 1}/${rinks.length}, ${hits} with something`);
  }

  console.log(
    `\n${hits} of ${rinks.length} rinks have at least one candidate (${((hits / rinks.length) * 100).toFixed(1)}%), ${all.length} candidates in all`,
  );
  if (out) {
    writeFileSync(out, `${JSON.stringify(all, null, 2)}\n`);
    console.log(`wrote ${out}`);
  }
}

// pathToFileURL, not a hand-built file:// string: on Windows the drive letter
// and the backslashes make the naive version never match, so the script runs
// and silently does nothing.
// process.argv[1] is undefined when this module is imported by `node -e`,
// and pathToFileURL throws on undefined rather than returning nothing.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
