// Writes the reviewed `prices` and `hours` into data/rinks/*.json.
//
//   node scripts/promote.mjs            what it would do, and what it cannot
//   node scripts/promote.mjs --write    do it
//
// The dry run is the record: it is re-derived from the decisions every time, so
// there is no promoted-state file to keep in step with them.
//
// The two halves of the schema v2 backfill:
//
//   scripts/structure.mjs   reads the prose and proposes. Never writes the
//                           dataset; writes data/_structure-review.json.
//   scripts/decisions/      the reviewed answer, one entry per distinct note,
//                           written by hand against that review.
//   this                    puts the reviewed answer on every rink the note
//                           belongs to.
//
// A decision is keyed by one rink id, and applies to every rink whose note is
// byte-identical to that rink's. That is not a shortcut: one parks department
// page is the source for every rink it runs, so 103 distinct cost notes cover
// 124 rinks and 189 distinct hours notes cover 555. Matching on the note rather
// than on a list of ids also means an edited note stops matching, so a reading
// of old prose lapses instead of being carried forward silently.
//
// Everything it cannot do is reported rather than guessed:
//   - a decision whose rink is gone, or whose rink no longer has that note
//   - a note in the review that nobody has decided
//   - lights_until on a rink that does not say it has lights
//   - a price that charges to skate on a rink whose cost says free
// The last two are rules scripts/validate.mjs enforces, checked here so the
// dataset is never written into a state CI would reject.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PRICES, DECLINED as PRICES_DECLINED } from './decisions/prices.mjs';
import { HOURS, DECLINED as HOURS_DECLINED } from './decisions/hours.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dir = resolve(root, 'data/rinks');
const write = process.argv.includes('--write');

const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

/** 'daily' | 'mon-fri' | 'sat,sun' | 'mon,wed,fri' | 'tue' -> day list. */
function expandDays(spec) {
  if (spec === 'daily') return [...DAYS];
  const out = [];
  for (const part of spec.split(',')) {
    const range = part.split('-');
    if (range.length === 2) {
      const from = DAYS.indexOf(range[0]);
      const to = DAYS.indexOf(range[1]);
      if (from < 0 || to < 0) throw new Error(`bad day range "${part}"`);
      // Ranges wrap, because sources write them from whichever day the
      // timetable starts: "Sun-Thu 10 am-9 pm, Fri-Sat 10 am-10 pm" is a
      // normal way to say a week, and this list starts on Monday.
      for (let i = from; ; i = (i + 1) % 7) {
        out.push(DAYS[i]);
        if (i === to) break;
      }
    } else {
      if (!DAYS.includes(part)) throw new Error(`bad day "${part}"`);
      out.push(part);
    }
  }
  // Schema order, and unique: the schema asks for uniqueItems and the app reads
  // the list as written.
  return DAYS.filter((day) => out.includes(day));
}

const windows = (rows) => rows.map(([days, open, close]) => ({ days: expandDays(days), open, close }));
const closures = (rows) =>
  rows.map(([days, open, close, reason]) => ({
    days: expandDays(days),
    open,
    close,
    ...(reason ? { reason } : {}),
  }));

/**
 * The reviewed decision as the dataset wants it.
 *
 * Key order matters only for the diff, but the diff is how this gets reviewed,
 * so it follows the schema: regular, closures, lights_until, then the two
 * flags.
 */
function buildHours(decision, rink, warn) {
  const out = {};
  if (decision.regular) out.regular = windows(decision.regular);
  if (decision.closures) out.closures = closures(decision.closures);
  if (decision.lights_until) {
    // validate.mjs: lights_until without lights === true is a failure, and it
    // is right to be. "Lit 4-10 pm" says the rink has lights, but the boolean
    // is a separate claim with its own source, so this reports instead of
    // setting it.
    if (rink.lights === true) out.lights_until = decision.lights_until;
    else warn(`${rink.id}: lights_until ${decision.lights_until} not set, lights is ${JSON.stringify(rink.lights)}`);
  }
  if (decision.unposted) out.unposted = true;
  // conditions_permitting qualifies hours; on its own it qualifies nothing. It
  // is what is left when a lights_until was the whole decision and the rink
  // does not claim lights, and an `hours` holding one true is a field the app
  // would render as "we know something" when it knows nothing.
  const says = out.regular || out.closures || out.lights_until || out.unposted;
  if (!says) return null;
  if (decision.cp) out.conditions_permitting = true;
  if (out.unposted) {
    // Re-assert it last so the key order stays the schema's: conditions
    // _permitting then unposted.
    delete out.unposted;
    out.unposted = true;
  }
  return out;
}

function buildPrices(decision, rink, warn) {
  const rows = decision.rows.map(([label, amount, unit, ages]) => ({
    label,
    amount,
    currency: decision.currency,
    ...(unit ? { unit } : {}),
    ...(ages ? { ages } : {}),
  }));
  const chargesToSkate = rows.some(
    (price) => price.amount > 0 && !['rental', 'membership'].includes(price.unit ?? 'session'),
  );
  if (chargesToSkate && rink.cost === 'free') {
    warn(`${rink.id}: skipped, a row charges to skate but cost is 'free'`);
    return null;
  }
  if (chargesToSkate && rink.cost === 'unknown') {
    warn(`${rink.id}: skipped, a row charges to skate but cost is 'unknown'`);
    return null;
  }
  return rows;
}

// ---------------------------------------------------------------- load

const files = readdirSync(dir)
  .filter((f) => f.endsWith('.json') && !f.startsWith('_'))
  .sort();

const docs = new Map();
const byId = new Map();
for (const file of files) {
  const doc = JSON.parse(readFileSync(resolve(dir, file), 'utf8'));
  docs.set(file, doc);
  for (const rink of doc.rinks) byId.set(rink.id, rink);
}

const hash = (text) => createHash('sha256').update(text).digest('hex').slice(0, 12);

const warnings = [];
const warn = (message) => warnings.push(message);

/**
 * One decision set applied by note.
 *
 * `field` is the dataset field being written and `noteField` the prose it was
 * read from; a decision only reaches a rink that still carries that exact
 * prose.
 */
function applyAll(decisions, { field, noteField, build }) {
  const record = [];
  let touched = 0;

  for (const [id, decision] of Object.entries(decisions)) {
    const keyed = byId.get(id);
    if (!keyed) {
      warn(`${field}: decision keyed on ${id}, which is not in the dataset`);
      continue;
    }
    const note = keyed[noteField];
    if (!note) {
      warn(`${field}: ${id} no longer has a ${noteField}; the decision lapses`);
      continue;
    }

    const ids = [];
    for (const rink of byId.values()) {
      if (rink[noteField] !== note) continue;
      const value = build(decision, rink, warn);
      if (!value) continue;
      rink[field] = value;
      ids.push(rink.id);
      touched += 1;
    }
    record.push({ note_sha: hash(note), note, [field]: byId.get(id)[field] ?? null, rinks: ids });
  }

  return { record, touched };
}

const prices = applyAll(PRICES, { field: 'prices', noteField: 'cost_note', build: buildPrices });
const hours = applyAll(HOURS, { field: 'hours', noteField: 'hours_note', build: buildHours });

// ---------------------------------------------------------------- unreviewed

/**
 * Notes the review file found something in that no decision covers.
 *
 * Not a failure: the hours parser produces windows for 1,004 notes and only the
 * 555 it calls confident were reviewed. This is the worklist for the next pass,
 * and printing it stops it being mistaken for finished work.
 */
const review = JSON.parse(readFileSync(resolve(root, 'data/_structure-review.json'), 'utf8'));
const decided = {
  prices: new Set(Object.keys(PRICES).concat(Object.keys(PRICES_DECLINED))),
  hours: new Set(Object.keys(HOURS).concat(Object.keys(HOURS_DECLINED))),
};
const noteOf = { prices: 'cost_note', hours: 'hours_note' };
const unreviewed = { prices: 0, hours: 0, hoursUnconfident: 0 };

for (const field of ['prices', 'hours']) {
  const groups = new Map();
  for (const entry of review.review) {
    if (!entry[field]) continue;
    if (field === 'hours' && !entry.hours_confident) {
      unreviewed.hoursUnconfident += 1;
      continue;
    }
    const note = byId.get(entry.id)?.[noteOf[field]];
    if (!note) continue;
    if (!groups.has(note)) groups.set(note, []);
    groups.get(note).push(entry.id);
  }
  for (const ids of groups.values()) {
    if (!ids.some((id) => decided[field].has(id))) unreviewed[field] += ids.length;
  }
}

// ---------------------------------------------------------------- report

const count = (o) => Object.keys(o).length;
console.log(`prices  ${count(PRICES)} notes decided, ${count(PRICES_DECLINED)} declined -> ${prices.touched} rinks`);
console.log(`hours   ${count(HOURS)} notes decided, ${count(HOURS_DECLINED)} declined -> ${hours.touched} rinks`);
console.log('');
console.log(`not reviewed: ${unreviewed.prices} rinks with a priced note, ${unreviewed.hours} with a confident hours note`);
console.log(`              ${unreviewed.hoursUnconfident} rinks whose hours the parser is not confident about`);

if (warnings.length) {
  console.log('');
  console.log(`${warnings.length} thing${warnings.length === 1 ? '' : 's'} this could not do:`);
  for (const message of warnings) console.log(`  ${message}`);
}

if (!write) {
  console.log('');
  console.log('Dry run. Pass --write to put this in data/rinks/.');
  process.exit(0);
}

// ---------------------------------------------------------------- write

/**
 * Schema order, read off the schema rather than written down again.
 *
 * `prices` belongs after `cost_note` and `hours` after `hours_note`, and
 * assigning a new key in JavaScript puts it at the end instead — which works
 * and reads like an afterthought in every diff from here on.
 */
const schema = JSON.parse(readFileSync(resolve(root, 'data/rink.schema.json'), 'utf8'));
const ORDER = Object.keys(schema.$defs.rink.properties);

function ordered(rink) {
  const out = {};
  for (const key of ORDER) if (key in rink) out[key] = rink[key];
  for (const key of Object.keys(rink)) if (!(key in out)) out[key] = rink[key];
  return out;
}

for (const [file, doc] of docs) {
  doc.rinks = doc.rinks.map(ordered);
  writeFileSync(resolve(dir, file), `${JSON.stringify(doc, null, 2)}\n`);
}

console.log('');
console.log(`wrote ${docs.size} region files`);
console.log('Next: npm run validate, then npm run snapshot.');
