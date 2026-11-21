// One builder at a time.
//
//   npm run lock            # is anyone working? exit 0 if free, 1 if held
//   npm run lock -- take    # claim it;  exit 1 if somebody else holds it
//   npm run lock -- drop    # release it
//
// The builder runs hourly and a run can take a while. Two runs in the same
// repository would both edit scripts/regions/index.mjs, scripts/boxes.mjs and
// the snapshot, then both try to commit — and the loser's work is silently
// lost, or worse, half-applied. This makes the second one stop instead.
//
// The lock is a file, not a process check: the runs are separate sessions and
// may not even be on the same machine's process tree. A lock older than
// STALE_MINUTES is assumed abandoned — a crashed run must not block the queue
// forever.
import { existsSync, readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const LOCK = resolve(root, 'data/.builder-lock');
const STALE_MINUTES = 90;

const action = process.argv[2] ?? 'status';
const now = new Date();

function read() {
  if (!existsSync(LOCK)) return null;
  try {
    const held = JSON.parse(readFileSync(LOCK, 'utf8'));
    const age = (now - new Date(held.since)) / 60000;
    return { ...held, age };
  } catch {
    // An unreadable lock is worse than none: it would block forever.
    return { since: null, note: 'unreadable', age: Infinity };
  }
}

const held = read();
const stale = held !== null && held.age > STALE_MINUTES;

if (action === 'take') {
  if (held && !stale) {
    console.error(`Held since ${held.since} (${held.age.toFixed(0)} min ago)${held.note ? ` — ${held.note}` : ''}.`);
    console.error('Another builder run is working. Stop here; the next hour will pick it up.');
    process.exit(1);
  }
  if (stale) {
    console.log(`Breaking a stale lock from ${held.since} (${held.age.toFixed(0)} min, limit ${STALE_MINUTES}).`);
  }
  writeFileSync(
    LOCK,
    JSON.stringify({ since: now.toISOString(), note: process.argv[3] ?? 'builder run' }, null, 2) + '\n',
  );
  console.log('Lock taken.');
  process.exit(0);
}

if (action === 'drop') {
  if (existsSync(LOCK)) unlinkSync(LOCK);
  console.log('Lock released.');
  process.exit(0);
}

if (!held) {
  console.log('Free.');
  process.exit(0);
}

console.log(`Held since ${held.since} (${held.age.toFixed(0)} min)${stale ? ' — STALE, a run may take it' : ''}.`);
process.exit(stale ? 0 : 1);
