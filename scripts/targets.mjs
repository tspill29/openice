// What is left to cover, and what to do next.
//
//   npm run targets              # progress, and the next batch to work
//   npm run targets -- --batch 8 # a different batch size
//   npm run targets -- --state MN   # a province works too: --state ON
//   npm run targets -- --json    # machine-readable, for a scheduled run
//
// Status is COMPUTED from data/rinks/, never stored. A place is 'done' when the
// dataset holds a rink in it, 'partial' when it is listed in PARTIAL, 'closed'
// when it is listed in CLOSED, and 'todo' otherwise. That way the queue cannot
// claim progress the dataset does not have.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CLOSED, PARTIAL, PLACES, countryOf } from './places.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? fallback : args[i + 1];
};
const batchSize = Number(flag('batch', 6));
const onlyState = flag('state', null);
const asJson = args.includes('--json');

// What the dataset actually holds, by region and city.
const have = new Map();
for (const file of readdirSync(resolve(root, 'data/rinks'))) {
  if (!file.endsWith('.json') || file.startsWith('_')) continue;
  for (const rink of JSON.parse(readFileSync(resolve(root, 'data/rinks', file), 'utf8')).rinks) {
    const key = `${rink.region}/${rink.city}`;
    have.set(key, (have.get(key) ?? 0) + 1);
  }
}

const targets = [];
for (const [region, places] of Object.entries(PLACES)) {
  if (onlyState && region !== onlyState.toUpperCase()) continue;
  for (const place of places) {
    const key = `${region}/${place}`;
    const rinks = have.get(key) ?? 0;
    let status = 'todo';
    if (CLOSED[key]) status = 'closed';
    else if (PARTIAL[key]) status = 'partial';
    else if (rinks > 0) status = 'done';
    targets.push({ key, region, place, rinks, status, note: CLOSED[key] ?? PARTIAL[key] ?? null });
  }
}

const count = (s) => targets.filter((t) => t.status === s).length;
const summary = {
  places: targets.length,
  done: count('done'),
  partial: count('partial'),
  closed: count('closed'),
  todo: count('todo'),
  rinks: [...have.values()].reduce((a, b) => a + b, 0),
};

/**
 * The next batch is ONE STATE's (or province's) worth, not one place from each.
 *
 * A run that touches six states has to find six sources, write six modules and
 * add six bounding boxes. A run that takes six places in one state writes one
 * module and commits one region. The work is per state, so the batch is too.
 *
 * Which state: an untouched one first, so coverage spreads, then the one with
 * fewest rinks. Inside a state, list order, which puts the biggest place first.
 */
const rinksByRegion = {};
for (const t of targets) rinksByRegion[t.region] = (rinksByRegion[t.region] ?? 0) + t.rinks;

// A state whose only open places are partials has already been looked at, and
// a partial usually waits on something (a season's page, a phone call). Offer
// states with untouched places first, or the queue loops on the same partials
// every hour. Partials come back once no 'todo' place is left anywhere.
const open = targets.filter((t) => t.status === 'todo' || t.status === 'partial');
const hasTodo = new Set(targets.filter((t) => t.status === 'todo').map((t) => t.region));
const nextRegion = open
  .map((t) => t.region)
  .sort((a, b) => (hasTodo.has(b) - hasTodo.has(a)) || (rinksByRegion[a] - rinksByRegion[b]))[0];

const next = open
  .filter((t) => t.region === nextRegion)
  .sort((a, b) =>
    ((a.status === 'partial') - (b.status === 'partial')) ||
    (PLACES[a.region].indexOf(a.place) - PLACES[b.region].indexOf(b.place)))
  .slice(0, batchSize);

writeFileSync(resolve(root, 'data/targets.json'), JSON.stringify({ summary, targets }, null, 2) + '\n');

if (asJson) {
  console.log(JSON.stringify({ summary, next }, null, 2));
} else {
  const pct = ((summary.done / summary.places) * 100).toFixed(0);
  console.log(`${summary.rinks} rinks; the queue covers ${Object.keys(PLACES).length} states and provinces.`);
  console.log(`${summary.done} of ${summary.places} places done (${pct}%), ${summary.partial} partial, ${summary.closed} closed, ${summary.todo} to go.`);
  console.log('');

  const perState = {};
  for (const t of targets) {
    perState[t.region] ??= { done: 0, total: 0, rinks: 0 };
    perState[t.region].total += 1;
    perState[t.region].rinks += t.rinks;
    if (t.status === 'done') perState[t.region].done += 1;
  }
  const empty = Object.entries(perState).filter(([, b]) => b.rinks === 0).map(([r]) => r);
  if (empty.length) console.log(`states and provinces with nothing yet: ${empty.join(' ')}`);
  console.log('');

  console.log(`next up — ${countryOf(nextRegion)}-${nextRegion}, ${next.length} place${next.length === 1 ? '' : 's'}:`);
  for (const t of next) {
    const why = t.status === 'partial' ? ` — partial: ${t.note}` : '';
    console.log(`  ${t.region}  ${t.place}${why}`);
  }
  console.log('');
  console.log('Procedure for each: docs/BUILDING.md');
}
