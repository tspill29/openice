// The review queue for what skaters send in.
//
//   npm run submissions                      # what is waiting
//   npm run submissions -- --local           # against the dev database
//   npm run submissions -- --accept <id>
//   npm run submissions -- --reject <id> "why"
//
// Until this existed, a submission landed in D1 and stayed there forever while
// the API told the sender "a person reviews every submission". This is that
// person's tooling.
//
// Accepting here only marks the row. It does NOT put a rink on the map — that
// takes an edit to the region module, because the dataset is files in git and
// not a table. The order matters: write the record, seed, validate, and only
// then mark the submission accepted, so the queue never claims something is
// live that is not.
import { execFileSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'api');
const args = process.argv.slice(2);
const local = args.includes('--local');
const take = (name) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? null : args[i + 1];
};

function d1(sql) {
  // One line only. A newline inside the quoted argument survives JSON.stringify
  // as a two-character escape and wrangler receives a broken command.
  const flat = sql.replace(/\s+/g, ' ').trim();
  const out = execFileSync(
    'npx',
    ['wrangler', 'd1', 'execute', 'openice', local ? '--local' : '--remote', '--yes', '--json', '--command', JSON.stringify(flat)],
    { cwd: root, encoding: 'utf8', shell: true, stdio: ['ignore', 'pipe', 'inherit'] },
  );
  const start = out.indexOf('[');
  if (start === -1) throw new Error('no JSON came back from wrangler');
  return JSON.parse(out.slice(start))[0]?.results ?? [];
}

/** Single quotes are the only thing that can break out of these statements. */
const q = (value) => `'${String(value).replace(/'/g, "''")}'`;

const accept = take('accept');
const reject = take('reject');

if (accept || reject) {
  const id = accept ?? reject;
  if (!/^[0-9a-f-]{36}$/.test(id)) {
    console.error('That is not a submission id.');
    process.exit(1);
  }
  const status = accept ? 'accepted' : 'rejected';
  const reason = reject ? args[args.indexOf('--reject') + 2] : null;

  const [row] = d1(`SELECT id, status FROM submission WHERE id = ${q(id)}`);
  if (!row) {
    console.error('No submission with that id.');
    process.exit(1);
  }
  if (row.status !== 'pending') {
    console.error(`That one is already ${row.status}.`);
    process.exit(1);
  }

  const note = reason ? `, note = ${q(reason)}` : '';
  d1(`UPDATE submission SET status = ${q(status)}${note} WHERE id = ${q(id)}`);
  console.log(`${id} marked ${status}.`);
  if (accept) {
    console.log('\nRemember: marking it accepted did not put it on the map.');
    console.log('Write the record into the region module with provenance "contributed"');
    console.log('and contributed_at set to today, then seed, validate and snapshot.');
  }
  process.exit(0);
}

const rows = d1(
  `SELECT id, kind, rink_id, payload, note, terms_version, created_at
     FROM submission WHERE status = 'pending' ORDER BY created_at ASC LIMIT 50`,
);

if (rows.length === 0) {
  console.log(`No submissions waiting${local ? ' (local database)' : ''}.`);
  process.exit(0);
}

console.log(`${rows.length} waiting${local ? ' (local database)' : ''}:\n`);
for (const row of rows) {
  let payload;
  try {
    payload = JSON.parse(row.payload);
  } catch {
    payload = { unparseable: row.payload?.slice(0, 200) };
  }

  console.log(`${row.id}  ${row.kind}${row.rink_id ? ` -> ${row.rink_id}` : ''}  ${row.created_at}`);

  // A row with no terms version predates the contributor terms, which means we
  // have no licence to publish it. Say so loudly rather than quietly skipping.
  if (!row.terms_version) {
    console.log('   !! no contributor terms recorded — DO NOT PUBLISH THIS ONE');
  }

  for (const [key, value] of Object.entries(payload)) {
    console.log(`   ${key}: ${typeof value === 'object' ? JSON.stringify(value) : String(value).slice(0, 90)}`);
  }
  if (row.note) console.log(`   note: ${row.note}`);
  console.log('');
}

console.log('Accepting one is three steps, in this order:');
console.log('  1. write it into scripts/regions/<country>-<region>.mjs with provenance: "contributed"');
console.log('  2. npm run seed <country>-<region>; npm run validate; npm run snapshot');
console.log('  3. npm run submissions -- --accept <id>');
