// Turn photo candidates into files ready to review.
//
// Reads what scripts/photo-search.mjs found, picks at most one candidate per
// rink, fetches it and re-encodes it the way the five existing photos were
// done: 1600 px wide, JPEG q72, which also drops the EXIF block.
//
// Nothing here decides a photo is good. The standard set by commit 143ab83 is
// that every photo was looked at before it was kept -- a Boston Common
// candidate turned out to be the pond in summer with children wading in it --
// so this stages files and scripts/photo-sheet.mjs is how they get looked at.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { NOT_A_RINK } from './photo-search.mjs';

const UA = 'OpenIce-dataset/1.0 (+https://github.com/tspill29/openice; outdoor rink directory)';
const OUT = 'photos';
const STAGED = 'data/_photo-staged.json';
const WIDTH = 1600;
const QUALITY = 72;

/**
 * Which licence we would rather carry, best first.
 *
 * CC0 and public domain ask nothing. CC BY asks for credit, which the rink
 * screen gives anyway. CC BY-SA asks that a modified copy travel under the
 * same licence, and these are modified copies -- resized and re-encoded. The
 * dataset is CC BY and each photo keeps its own licence, which is why Photo
 * carries the licence per photo rather than the dataset declaring one.
 */
function licenceRank(licence) {
  const l = licence.toLowerCase();
  if (l.startsWith('cc0') || l.includes('public domain') || l.includes('no restrictions')) return 0;
  if (l.startsWith('cc by-sa')) return 2;
  if (l.startsWith('cc by')) return 1;
  return 3;
}

/**
 * The best candidate for one rink.
 *
 * A geotagged file 20 m away is better evidence than any title. Past that,
 * prefer the easier licence, then the bigger image — a wider photograph has
 * more of the rink in it and survives the resize better.
 */
export function pick(candidates) {
  return [...candidates].sort((a, b) => {
    const near = (c) => (c.distance_m === null ? 1 : 0);
    if (near(a) !== near(b)) return near(a) - near(b);
    if (a.distance_m !== null && b.distance_m !== null && a.distance_m !== b.distance_m) {
      return a.distance_m - b.distance_m;
    }
    const lic = licenceRank(a.license) - licenceRank(b.license);
    if (lic !== 0) return lic;
    return b.width * b.height - a.width * a.height;
  })[0];
}

/**
 * Files a human has already looked at and said no to.
 *
 * This list is why a rejection is worth recording rather than just deleting a
 * file. The first Seattle candidate was geotagged 20 m from the rink, CC BY-SA
 * and 4896 px wide -- and is an ice-block sculpture photographed in summer,
 * with green leaves and nobody skating. Every ranking signal said yes. Only
 * looking at it said no.
 *
 * With it recorded, re-running prepare picks the next candidate for that rink
 * instead of staging the same wrong photograph again.
 */
const REJECTED = 'data/_photo-rejected.json';

export function loadRejected() {
  if (!existsSync(REJECTED)) return new Set();
  const list = JSON.parse(readFileSync(REJECTED, 'utf8'));
  return new Set(list.map((r) => `${r.rink_id}|${r.title}`));
}

export function byRink(candidates) {
  const groups = new Map();
  for (const c of candidates) {
    if (!groups.has(c.rink_id)) groups.set(c.rink_id, []);
    groups.get(c.rink_id).push(c);
  }
  return groups;
}

/**
 * Fetch the original and resize here.
 *
 * Commons will only serve a thumbnail width it has already generated: asking
 * upload.wikimedia.org for 1024px, 1600px or 2000px of a 4896 px photograph
 * all answer 400, while 1280px answers 200, and which widths exist varies per
 * file. Measured, not assumed -- it is how all seven Seattle candidates were
 * lost twice. So the original is the only dependable URL, and resizing it
 * locally is what commit 143ab83 did anyway.
 */
const MAX_FETCH = 30 * 1024 * 1024;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * One at a time, with a gap.
 *
 * These are full-resolution originals, several megabytes each, and the first
 * run over the whole list fetched them back to back and was answered 429 for
 * 27 of 39. Wikimedia asks automated clients to go serially; this obliges, and
 * backs off when told to anyway.
 */
const GAP_MS = 1200;
const ATTEMPTS = 4;

async function fetchOne(candidate) {
  let res;
  for (let attempt = 1; ; attempt += 1) {
    res = await fetch(candidate.file_url, { headers: { 'user-agent': UA } });
    if (res.status !== 429 || attempt === ATTEMPTS) break;
    const after = Number(res.headers.get('retry-after'));
    const wait = Number.isFinite(after) && after > 0 ? after * 1000 : 2000 * 2 ** (attempt - 1);
    console.log(`  429, waiting ${Math.round(wait / 1000)}s`);
    await sleep(wait);
  }
  if (!res.ok) throw new Error(`${res.status} fetching ${candidate.title}`);

  // Commons holds gigapixel panoramas. One of those is not worth the download
  // for a 1600 px hero, and sharp would have to decode all of it first.
  const length = Number(res.headers.get('content-length') ?? 0);
  if (length > MAX_FETCH) {
    throw new Error(`${candidate.title} is ${(length / 1e6).toFixed(0)} MB, skipped`);
  }
  return Buffer.from(await res.arrayBuffer());
}

async function main() {
  const file = process.argv[2] ?? 'data/_photo-candidates.json';
  const rejected = loadRejected();
  // The width floor is re-applied here as well as in the search, because a
  // candidates file may predate a change to it -- the first full sweep was cut
  // with the floor at 800 px, which is soft at the size the hero draws.
  // NOT_A_RINK is re-applied here for the same reason as the width floor: a
  // candidates file outlives the filter that produced it. The first sweep
  // predates the terms that drop an "ICE OUT OF MN" banner, an ALS ice bucket
  // challenge, a falling-ice hazard notice and a skate park statue.
  const candidates = JSON.parse(readFileSync(file, 'utf8')).filter(
    (c) => c.width >= 1200 && !NOT_A_RINK.test(c.title) && !rejected.has(`${c.rink_id}|${c.title}`),
  );
  const groups = byRink(candidates);
  if (rejected.size) console.log(`${rejected.size} candidate(s) already rejected by review`);
  mkdirSync(OUT, { recursive: true });

  console.log(`${candidates.length} candidates over ${groups.size} rinks\n`);
  const staged = [];

  // What a previous run already fetched, so an interrupted sweep resumes
  // instead of pulling every original again.
  const already = new Map(
    (existsSync(STAGED) ? JSON.parse(readFileSync(STAGED, 'utf8')) : []).map((e) => [e.rink_id, e]),
  );

  for (const [rinkId, group] of groups) {
    const chosen = pick(group);
    const path = join(OUT, `${rinkId}.jpg`);
    const done = already.get(rinkId);
    if (done && done.title === chosen.title && existsSync(path)) {
      staged.push(done);
      console.log(`${rinkId.padEnd(44)} already staged`);
      continue;
    }
    try {
      await sleep(GAP_MS);
      const bytes = await fetchOne(chosen);
      const info = await sharp(bytes)
        .resize({ width: WIDTH, withoutEnlargement: true })
        .jpeg({ quality: QUALITY })
        .toFile(path);
      staged.push({
        rink_id: rinkId,
        rink_name: chosen.rink_name,
        rink_where: chosen.rink_where,
        path,
        title: chosen.title,
        credit: chosen.credit,
        license: chosen.license,
        license_url: chosen.license_url,
        source_url: chosen.source_url,
        how: chosen.how,
        distance_m: chosen.distance_m,
        alternatives: group.length - 1,
        kb: Math.round(info.size / 1024),
        px: `${info.width}x${info.height}`,
      });
      console.log(`${rinkId.padEnd(44)} ${String(info.width).padStart(4)}x${String(info.height).padEnd(4)} ${String(Math.round(info.size / 1024)).padStart(4)} KB  ${chosen.license}`);
    } catch (error) {
      console.error(`${rinkId}: ${error.message}`);
    }
  }

  writeFileSync(STAGED, `${JSON.stringify(staged, null, 2)}\n`);
  console.log(`\nstaged ${staged.length} photos in ${OUT}/, listed in data/_photo-staged.json`);
  console.log('next: node scripts/photo-sheet.mjs — look at them before any of this ships');
}

// process.argv[1] is undefined when this module is imported by `node -e`,
// and pathToFileURL throws on undefined rather than returning nothing.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
