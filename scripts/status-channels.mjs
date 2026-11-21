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
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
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
  'muni.org': {
    verdict: 'yes',
    why: 'Anchorage publishes a dated rink and lake table with an ice-depth column against each one — the most detailed status channel in the dataset.',
  },
  'concordnh.gov': {
    verdict: 'yes',
    why: 'Concord points at its Facebook page for what is open, and nowhere else. A channel, but one that lives on somebody else’s platform and cannot be linked to a rink.',
  },
  'bisparks.org': {
    verdict: 'seasonal',
    why: 'The outdoor rink page carries a Season Status line ("Closed for the 2025-2026 season"), but nothing per rink or per day.',
  },
};

/**
 * The Colorado weather-dependent rinks, checked by hand on 2026-11-21, because
 * the automated pass left them all unresolved and Colorado is the state that
 * decides whether there is a gap worth chasing.
 *
 * 'seasonal' is its own verdict. An operator page saying "closed for the
 * season" is a real channel but a coarse one: it does not tell you whether
 * there is ice today, which is the question this app exists to answer.
 */
const CHECKED = {
  'us-co-silverthorne-north-pond-park': {
    verdict: 'seasonal',
    why: 'Town activities page carries a maintained per-rink line ("The ice rink at North Pond Park is CLOSED for the 2025-26 season"); the town also issues opening and closing press releases.',
    source: 'https://www.silverthorne.org/discover-silverthorne/activities-adventures',
  },
  'us-co-telluride-core-area': {
    verdict: 'seasonal',
    why: 'Town Winter Facilities page gives each outdoor rink its own status with a date ("Core Area Outdoor Ice Rink: CLOSED for the season on February 12, 2026").',
    source: 'https://www.telluride-co.gov/481/Winter-Facilities',
  },
  'us-co-estes-park-ymca-rockies': {
    verdict: 'seasonal',
    why: 'YMCA activities page runs a "closed for season" banner over tubing and skating. Undated, so it can go stale between seasons.',
    source: 'https://ymcarockies.org/things-to-do/activities/estes-park-center/ice-skating',
  },
  'us-co-alamosa-carroll-park': {
    verdict: 'none_found',
    why: 'City rec page publishes season dates and a schedule and there is a rink office line, but no status page or conditions line was found.',
    source: 'https://alamosa-parks-rec.specialdistrict.org/ice-roller-rink',
  },
  'us-co-silverton-kendall-mountain': {
    verdict: 'none_found',
    why: 'Listed as free, dawn to dusk, weather permitting. No status page found; the only number is the ski area office.',
    source: 'https://www.uncovercolorado.com/ice-skating/kendall-mountain-ice-rink',
  },
  'us-co-lake-city-town-park': {
    verdict: 'none_found',
    why: 'Town page says the rink is "maintained when temperatures allow" and stops there. No status page or conditions line found.',
    source: 'https://www.townoflakecityco.gov/ice-skating-and-ice-hockey',
  },
  'us-co-keystone-keystone-lake': {
    verdict: 'none_found',
    why: 'No status page found for the lake. The resort publishes activity hours and a general information number, which is not a conditions channel.',
    source: 'https://www.uncovercolorado.com/ice-skating/keystone-lake',
  },
  'us-co-woodland-park-meadow-wood': {
    verdict: 'none_found',
    why: 'Run by the Woodland Park Hockey Association rather than the city. No status page found for either.',
    source: 'https://www.sportsengine.com/org/woodland-park-hockey',
  },
  'us-co-dillon-dillon-reservoir': {
    verdict: 'none_found',
    why: 'Nobody publishes skating status for the reservoir, and nobody can: the record has no maintainer. Dillon measures ice weekly only around its own Lake Loops track, Denver Water says non-motorised users go on at their own risk, and the sheriff advises staying off unmaintained ice.',
    source: 'https://www.townofdillon.com/parks-rec/lake-loops',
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

// Read the directory rather than a list: a hardcoded list silently skipped the
// first two states added after it was written.
const rinks = [];
for (const file of readdirSync(resolve(root, 'data/rinks'))) {
  if (!file.endsWith('.json') || file.startsWith('_')) continue;
  rinks.push(...JSON.parse(readFileSync(resolve(root, 'data/rinks', file), 'utf8')).rinks);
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

  const checked = CHECKED[rink.id];
  if (checked) {
    out.push({ ...pick(rink), ...checked });
    continue;
  }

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

/*
 * A verdict this file does not know about would land in the "not checked"
 * bucket and read as honest ignorance. That already happened: a hand-written
 * entry said 'live' where everything else says 'yes', and four New Hampshire
 * rinks silently counted as unchecked. Refuse rather than miscount.
 */
const VERDICTS = new Set(['yes', 'seasonal', 'none_found', 'unknown']);
const bad = out.filter((r) => !VERDICTS.has(r.verdict));
if (bad.length) {
  console.error(`${bad.length} rink(s) carry a verdict this script does not know:`);
  for (const r of bad) console.error(`  ${r.id}: '${r.verdict}'`);
  console.error(`Known verdicts: ${[...VERDICTS].join(', ')}`);
  process.exit(1);
}

writeFileSync(resolve(root, 'data/status-channels.json'), JSON.stringify({ rinks: out }, null, 2) + '\n');

const count = (f) => out.filter(f).length;
const wd = (v) => count((r) => r.weather_dependent && r.verdict === v);

console.log(`${out.length} rinks: ${count((r) => r.weather_dependent)} weather-dependent, ${count((r) => !r.weather_dependent)} refrigerated`);
console.log('');
console.log('weather-dependent rinks, where "is there ice?" is a real question:');
console.log(`  live or daily status    : ${wd('yes')}`);
console.log(`  season open/closed only : ${wd('seasonal')}`);
console.log(`  checked, nothing found  : ${wd('none_found')}`);
console.log(`  not checked             : ${wd('unknown')}`);

const byState = {};
for (const r of out.filter((x) => x.weather_dependent)) {
  byState[r.region] ??= { live: 0, seasonal: 0, none: 0, unchecked: 0, total: 0 };
  const b = byState[r.region];
  b.total += 1;
  if (r.verdict === 'yes') b.live += 1;
  else if (r.verdict === 'seasonal') b.seasonal += 1;
  else if (r.verdict === 'none_found') b.none += 1;
  else b.unchecked += 1;
}
console.log('');
console.log('by state (weather-dependent only):');
for (const [reg, b] of Object.entries(byState).sort()) {
  console.log(`  ${reg}  ${String(b.total).padStart(2)} rinks | live ${b.live} | seasonal ${b.seasonal} | none found ${b.none} | unchecked ${b.unchecked}`);
}
console.log('');
console.log('wrote data/status-channels.json');
