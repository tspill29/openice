// Reads the prose in cost_note and hours_note and reports how much of it can be
// turned into the structured `prices` and `hours` fields from docs/V2-PLAN.md.
//
// Dry run by default and on purpose. These parsers are guesses about English,
// not about ice, and a wrong price or a wrong closing time is worse than none.
// It writes a review file; a person promotes from it.
//
//   node scripts/structure.mjs            counts and samples
//   node scripts/structure.mjs --write    also write data/_structure-review.json
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dir = resolve(root, 'data/rinks');

const rinks = readdirSync(dir)
  .filter((f) => f.endsWith('.json') && !f.startsWith('_'))
  .flatMap((f) => JSON.parse(readFileSync(resolve(dir, f), 'utf8')).rinks);

// ---------------------------------------------------------------- times

const DASH = '[-‐‑‒–—―]';
// A clock time: 9, 9:30, 9 am, 9:30 p.m. The meridiem is optional because
// ranges write it once ("3-5 pm"), but a range needs it on at least one side.
const TIME = '(\\d{1,2})(?::(\\d{2}))?\\s*(a\\.?m\\.?|p\\.?m\\.?)?';
const RANGE = new RegExp(TIME + '\\s*' + DASH + '\\s*' + TIME, 'gi');

function toMinutes(h, m, mer, fallbackMer) {
  let hour = Number(h);
  const min = m ? Number(m) : 0;
  const which = (mer || fallbackMer || '').toLowerCase().replace(/[.\s]/g, '');
  if (hour > 12 || hour < 1) return which ? null : hour * 60 + min;
  if (which === 'pm' && hour !== 12) hour += 12;
  if (which === 'am' && hour === 12) hour = 0;
  return hour * 60 + min;
}

const hhmm = (mins) =>
  String(Math.floor(mins / 60) % 24).padStart(2, '0') + ':' + String(mins % 60).padStart(2, '0');

const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const WEEK = [...DAYS];
const WEEKDAYS = DAYS.slice(0, 5);
const WEEKEND = DAYS.slice(5);

// What days does the text just before a range refer to? Order matters: the
// narrower phrase has to win over the word it contains.
function daysBefore(text) {
  const t = text.toLowerCase();
  if (/\b(mon|m)\s*(to|through|[-–])\s*(fri|f)\b|\bweekday/.test(t)) return WEEKDAYS;
  if (/\bweekend|\bsat\w*\s*(and|&|,|[-–])\s*sun/.test(t)) return WEEKEND;
  if (/\bdaily\b|\bevery day\b|\ball week\b|\b7 days\b|\bseven days\b/.test(t)) return WEEK;
  const named = DAYS.filter((d) => new RegExp('\\b' + d).test(t));
  if (named.length) return named;
  return null;
}

const CONDITIONAL =
  /weather permitting|conditions permitting|when conditions|conditions allow|if the ice|when the ice|once the temperature|freezes|flooded when|ice permitting|weather dependent|when open|subject to/i;
const UNPOSTED =
  /vary by|varies|posted (by|at|on)|check (the|with)|confirm (the|with)|see the (city|parks)|schedules? (are )?posted/i;
const MESSY = /closed for|maintenance|resurfac|booked|warming h|washroom|pavilion|building hours/i;

function parseHours(note) {
  const windows = [];
  let m;
  RANGE.lastIndex = 0;
  while ((m = RANGE.exec(note))) {
    const [full, h1, m1, mer1, h2, m2, mer2] = m;
    // A range with no meridiem and no colon on either side is probably not a
    // clock: "-10 to -15", "zones 3-5", "2013-2014".
    if (!mer1 && !mer2 && !m1 && !m2) continue;
    const around = note.slice(Math.max(0, m.index - 2), m.index + full.length + 2);
    if (/°/.test(around) || /\b(19|20)\d\d\b/.test(full)) continue;
    const open = toMinutes(h1, m1, mer1, mer2);
    const close = toMinutes(h2, m2, mer2, mer2 || mer1);
    if (open == null || close == null) continue;
    const scope = daysBefore(note.slice(Math.max(0, m.index - 48), m.index));
    windows.push({ days: scope ?? WEEK, open: hhmm(open), close: hhmm(close) });
  }
  const conditional = CONDITIONAL.test(note);
  const unposted = UNPOSTED.test(note);
  if (!windows.length) return { hours: null, conditional, unposted };
  return {
    hours: {
      regular: windows,
      ...(conditional ? { conditions_permitting: true } : {}),
      ...(unposted ? { unposted: true } : {}),
    },
    conditional,
    unposted,
    // An unscoped single window reads as daily, which is fine. What is not fine
    // is several windows, or closure and building language sitting next to them
    // — that is when a parser starts reporting the warming hut as the rink.
    confident: windows.length <= 2 && !MESSY.test(note),
    count: windows.length,
  };
}

// ---------------------------------------------------------------- prices

const UNITS = [
  [/rental|rent\b|loan|hire|sharpening|helmet/i, 'rental'],
  [/punch|10.visit|book of|multi.visit/i, 'punch_card'],
  [/season|annual/i, 'season'],
  [/hour/i, 'hour'],
  [/all.day|day pass|per day/i, 'day'],
  [/member/i, 'membership'],
];

// Canadian sources write CA$5 and C$5, American ones occasionally US$5. Strip
// the prefix and remember it: the symbol is the only place the currency is
// stated, and getting it wrong misprices two fifths of the dataset.
function normaliseCurrency(note) {
  let hint = null;
  const text = note.replace(/\b(CA|C|US|U\.S\.)\s?\$/g, (_m, cur) => {
    hint = cur === 'CA' || cur === 'C' ? 'CAD' : 'USD';
    return '$';
  });
  return { text, hint };
}

const AMOUNT = /\$\s?(\d+(?:\.\d{2})?)|\b(free)\b/gi;

function cleanLabel(s) {
  return s
    .replace(/\s+/g, ' ')
    .replace(/^[^A-Za-z0-9]+/, '')
    .replace(/[^A-Za-z0-9+)]+$/, '')
    .replace(/^(and|or|a|an|the|for|is|are|plus|with|at|cost|costs|admission is)\s+/i, '')
    .replace(/\s+(is|are|cost|costs|each|a visit|per visit)$/i, '')
    .trim();
}

function parsePrices(note, country) {
  const { text, hint } = normaliseCurrency(note);
  const currency = hint ?? (country === 'CA' ? 'CAD' : 'USD');
  const out = [];
  // Clauses, so "ages 0-5 free, 6-13 $4, 14 and up $5" splits into three.
  for (const clause of text.split(/[;]|\.(?=\s|$)|,(?=[^,]*(?:\$|\bfree\b))/)) {
    AMOUNT.lastIndex = 0;
    let m;
    let cursor = 0;
    while ((m = AMOUNT.exec(clause))) {
      const label = cleanLabel(clause.slice(cursor, m.index));
      cursor = m.index + m[0].length;
      const amount = m[1] != null ? Number(m[1]) : 0;
      // A bare "free" with no label is the whole rink being free, which the
      // cost enum already says. Only keep it when it names who or what.
      if (m[2] && !label) continue;
      const unit = (UNITS.find(([re]) => re.test(label)) || [])[1] || 'session';
      out.push({ label: label || 'Admission', amount, currency, unit, labelled: label.length > 1 });
    }
  }
  return out;
}

// ---------------------------------------------------------------- report

const stats = {
  rinks: rinks.length,
  hours_note: 0,
  hours_parsed: 0,
  hours_confident: 0,
  hours_conditional: 0,
  hours_unposted: 0,
  cost_note: 0,
  prices_parsed: 0,
  prices_all_labelled: 0,
};
const review = [];

for (const r of rinks) {
  const entry = { id: r.id, name: r.name, country: r.country };
  if (r.hours_note) {
    stats.hours_note += 1;
    const h = parseHours(r.hours_note);
    if (h.conditional) stats.hours_conditional += 1;
    if (h.unposted) stats.hours_unposted += 1;
    if (h.hours) {
      stats.hours_parsed += 1;
      if (h.confident) stats.hours_confident += 1;
      entry.hours_note = r.hours_note;
      entry.hours = h.hours;
      entry.hours_confident = !!h.confident;
    }
  }
  if (r.cost_note) {
    stats.cost_note += 1;
    const p = parsePrices(r.cost_note, r.country);
    if (p.length) {
      stats.prices_parsed += 1;
      const allLabelled = p.every((x) => x.labelled);
      if (allLabelled) stats.prices_all_labelled += 1;
      entry.cost_note = r.cost_note;
      entry.prices = p.map((x) => ({ label: x.label, amount: x.amount, currency: x.currency, unit: x.unit }));
      entry.prices_all_labelled = allLabelled;
    }
  }
  if (entry.hours || entry.prices) review.push(entry);
}

console.log('rinks                        ', stats.rinks);
console.log('');
console.log('hours_note present           ', stats.hours_note);
console.log('  yielded windows            ', stats.hours_parsed);
console.log('  of those, confident        ', stats.hours_confident);
console.log('  conditions_permitting      ', stats.hours_conditional);
console.log('  unposted                   ', stats.hours_unposted);
console.log('');
console.log('cost_note present            ', stats.cost_note);
console.log('  yielded prices             ', stats.prices_parsed);
console.log('  every price labelled       ', stats.prices_all_labelled);
console.log('');

const show = (title, rows, keys) => {
  console.log('--- ' + title);
  for (const r of rows) {
    console.log('  ' + r.id);
    for (const k of keys) if (r[k] != null) console.log('    ' + k + ': ' + JSON.stringify(r[k]));
  }
  console.log('');
};
show('hours, confident', review.filter((r) => r.hours && r.hours_confident).slice(0, 3), ['hours_note', 'hours']);
show('hours, needs a person', review.filter((r) => r.hours && !r.hours_confident).slice(0, 3), ['hours_note', 'hours']);
show('prices', review.filter((r) => r.prices).slice(0, 5), ['cost_note', 'prices']);

if (process.argv.includes('--write')) {
  const path = resolve(root, 'data/_structure-review.json');
  writeFileSync(path, JSON.stringify({ generated: new Date().toISOString(), stats, review }, null, 2) + '\n');
  console.log('wrote', path, '(' + review.length + ' entries)');
} else {
  console.log('Dry run. Pass --write to produce data/_structure-review.json.');
}
