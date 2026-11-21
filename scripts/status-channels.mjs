// Does the rink's OPERATOR already publish whether it is skateable right now?
//
//   node scripts/status-channels.mjs            # use the cache
//   node scripts/status-channels.mjs --refresh  # refetch every page
//
// This answers one question: is Open Ice filling a gap, or aggregating what is
// already published? That changes the pitch to a sponsor or a parks department,
// so it is worth having a real number rather than an impression.
//
// The test is deliberately narrow. A status channel means the operator says,
// during the season, whether THIS rink is open or skateable NOW: a status map,
// a per-rink open/closed field that is maintained, a conditions hotline, a
// status app, an alerts list. Published opening hours are NOT a status channel,
// and neither is a season-dates page or a social account.
//
// Verdicts are 'yes', 'no' or 'unknown', and 'unknown' is used freely. A page
// that renders its status in JavaScript looks empty to a fetch, so absence of
// evidence here is not evidence of absence — those come back 'unknown'.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = resolve(root, 'data/.statuscache.json');
const UA = 'OpenIceStatusChecker/1.0 (+https://rinks.fjallout.com)';
const refresh = process.argv.includes('--refresh');

/**
 * Operators read first-hand while building the dataset on 2026-11-20. These are
 * not inferred from a keyword match — the page was opened and the per-rink
 * status was on it.
 */
const SEEN = {
  'minneapolisparks.org': {
    verdict: 'yes',
    why: 'MPRB publishes a Rink Locations and Status Map, "updated daily during winter with the status of each rink".',
  },
  'stpaul.gov': {
    verdict: 'yes',
    why: 'The city rink table carries a Status column per rink, plus a weather hotline for the McMurray rinks.',
  },
  'cityofmadison.com': {
    verdict: 'yes',
    why: 'Every rink and lagoon is listed with its own status line, and the page says each "status is listed and updated promptly".',
  },
  'chicagoparkdistrict.com': {
    verdict: 'yes',
    why: 'The ice rink facility list shows an open/closed state against each rink.',
  },
};

const STATUS_HINTS = [
  /closed for (the )?season/i,
  /open for (the )?season/i,
  /rink status/i,
  /current conditions/i,
  /conditions? (hot ?line|line)/i,
  /ice (conditions|status|report)/i,
  /status (map|page|updates?)/i,
  /statusfy/i,
  /rainoutline/i,
  /check (the )?status/i,
  /(text|email) alerts?/i,
  /updated daily/i,
  /today'?s (hours|status|conditions)/i,
];

/**
 * Evidence already written into the rink's own record while seeding, when the
 * operator page was read. A hotline number or a named status app IS a status
 * channel, and ignoring our own notes was the first version's mistake.
 * These patterns demand an explicit channel — "check conditions first" is an
 * instruction, not a channel, and does not match.
 */
const RECORD_HINTS = [
  /posts the status[^.]*/i,
  /status map[^.]*/i,
  /statusfy[^.]*/i,
  /(weather |conditions? )?hotline[^.]*/i,
  /status (app|page|line)[^.]*/i,
];

const rinks = [];
for (const file of ['us-co', 'us-il', 'us-ma', 'us-mi', 'us-mn', 'us-ny', 'us-wi']) {
  const path = resolve(root, `data/rinks/${file}.json`);
  if (!existsSync(path)) continue;
  rinks.push(...JSON.parse(readFileSync(path, 'utf8')).rinks);
}

const cache = existsSync(CACHE) && !refresh ? JSON.parse(readFileSync(CACHE, 'utf8')) : {};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function page(url) {
  if (url in cache) return cache[url];
  let entry;
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': UA, accept: 'text/html' },
      redirect: 'follow',
      signal: AbortSignal.timeout(20000),
    });
    const body = res.ok ? await res.text() : '';
    // Strip scripts and tags: a status word inside a tracking blob is not a
    // status channel, and raw markup produces false positives.
    const text = body
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ');
    entry = { ok: res.ok, status: res.status, text: text.slice(0, 20000) };
  } catch (err) {
    entry = { ok: false, status: 0, text: '', error: String(err).slice(0, 120) };
  }
  cache[url] = entry;
  writeFileSync(CACHE, JSON.stringify(cache, null, 2) + '\n');
  await sleep(700);
  return entry;
}

function seenFor(url) {
  if (!url) return null;
  for (const [host, verdict] of Object.entries(SEEN)) if (url.includes(host)) return verdict;
  return null;
}

const out = [];
for (const rink of rinks) {
  const url = rink.url ?? null;

  // Our own record first: it was written from the operator's page.
  const recordText = [rink.notes, rink.hours_note, rink.cost_note].filter(Boolean).join(' ');
  const fromRecord = RECORD_HINTS.map((re) => re.exec(recordText)).find(Boolean);
  if (fromRecord) {
    out.push({
      ...pick(rink),
      verdict: 'yes',
      why: `The rink's own record records a channel: "${fromRecord[0].trim().slice(0, 110)}".`,
      source: url,
    });
    continue;
  }

  const known = seenFor(url);

  if (known) {
    out.push({ ...pick(rink), verdict: known.verdict, why: known.why, source: url });
    continue;
  }

  if (!url) {
    out.push({
      ...pick(rink),
      verdict: 'unknown',
      why: 'No operator page in the dataset, so nothing was checked. Not a finding either way.',
      source: null,
    });
    continue;
  }

  const got = await page(url);
  if (!got.ok) {
    out.push({
      ...pick(rink),
      verdict: 'unknown',
      why: `The operator page could not be read (${got.error ?? `HTTP ${got.status}`}).`,
      source: url,
    });
    continue;
  }

  const hit = STATUS_HINTS.map((re) => re.exec(got.text)).find(Boolean);
  out.push({
    ...pick(rink),
    verdict: hit ? 'yes' : 'unknown',
    why: hit
      ? `Operator page says "${hit[0]}".`
      : 'Operator page loaded but showed no live status wording. It may render status in JavaScript, so this is unknown rather than no.',
    source: url,
  });
}

function pick(r) {
  return {
    id: r.id,
    name: r.name,
    region: r.region,
    city: r.city,
    kind: r.kind,
    maintainer: r.maintainer,
    // The gap only matters where the ice itself is in doubt. A refrigerated
    // sheet is open when it says it is open; a flooded one is a question.
    weather_dependent: r.kind !== 'refrigerated',
  };
}

writeFileSync(resolve(root, 'data/status-channels.json'), JSON.stringify({ rinks: out }, null, 2) + '\n');

const count = (f) => out.filter(f).length;
const wd = (v) => count((r) => r.weather_dependent && r.verdict === v);

console.log(`${out.length} rinks\n`);
console.log(`  operator publishes live status : ${count((r) => r.verdict === 'yes')}`);
console.log(`  operator does not              : ${count((r) => r.verdict === 'no')}`);
console.log(`  not established                : ${count((r) => r.verdict === 'unknown')}`);
console.log(`\nweather-dependent rinks only (${count((r) => r.weather_dependent)} of ${out.length}) — where status actually varies:`);
console.log(`  operator publishes live status : ${wd('yes')}`);
console.log(`  not established                : ${wd('unknown')}`);
console.log('\nwrote data/status-channels.json');
