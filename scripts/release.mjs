// One command that makes every copy of the dataset agree.
//
// There are four of them, and they drift independently:
//
//   api/snapshot.dist.json        -> the R2 object /v1/snapshot streams
//   api/snapshot.packed.dist.json -> the R2 object ?format=packed streams
//   the D1 `rink` table           -> what /v1/rinks queries
//   api/src/snapshot-meta.json    -> the count and etag compiled into the Worker
//
// Deploying used to publish the R2 object and the Worker but not re-seed D1.
// The hourly builder is deliberately told not to deploy, so it just commits;
// the dataset reached 401 rinks while production's D1 still held the 95 from an
// old seed, and /v1/rinks quietly served a quarter of the directory for days.
// Nothing was broken, so nothing complained. Hence this: the steps in order,
// from one snapshot build, with a check at the end that the live answers match.
import { execFileSync, execSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const api = resolve(root, 'api');
const BASE = process.env.OPENICE_BASE ?? 'https://rinks.fjallout.com';

function run(label, cmd, args, cwd) {
  process.stdout.write(`\n== ${label}\n`);
  execFileSync(cmd, args, { cwd, stdio: 'inherit', shell: process.platform === 'win32' });
}

// Tests before anything leaves the machine. The release used to validate the
// dataset and then deploy whatever code happened to be in the tree.
run('typecheck the Worker', 'npm', ['run', 'typecheck'], api);
run('test the Worker', 'npm', ['test'], api);
run('validate the dataset', 'npm', ['run', 'validate'], root);
run('build the snapshot', 'npm', ['run', 'snapshot'], root);
/**
 * One read against remote D1, returning its rows.
 *
 * execSync with a whole command line rather than execFileSync with an argument
 * array: `npx` is a .cmd on Windows, so it needs a shell, and a shell re-splits
 * the arguments -- which turned `--command "SELECT name FROM d1_migrations"`
 * into four unknown arguments. The SQL below is a fixed literal with nothing
 * interpolated into it, so quoting it here is the end of the problem.
 */
function d1(sql) {
  const out = execSync(`npx wrangler d1 execute openice --remote --json --command "${sql}"`, {
    cwd: api,
    encoding: 'utf8',
  });
  // wrangler may print a banner before the JSON.
  const start = out.indexOf('[');
  if (start < 0) throw new Error(`no JSON in wrangler output: ${out.slice(0, 200)}`);
  return JSON.parse(out.slice(start))[0].results ?? [];
}

// Production's schema must not be behind the migrations in the tree.
//
// It was, and nothing said so. 0003 and 0004 were committed and never applied,
// because nothing in this file ever looked: GET /v1/photos/:key scanned
// condition_report on every image request, and POST /v1/submissions -- the
// app's entire Add a rink flow -- answered 500, "no such column:
// terms_version". This script deployed happily over the top of it every time,
// because it checked the data and never the shape the data goes into.
//
// It refuses rather than applying them. A schema change should be somebody's
// decision, not a side effect of publishing a dataset.
process.stdout.write('\n== check production migrations\n');
const onDisk = readdirSync(resolve(api, 'migrations'))
  .filter((file) => file.endsWith('.sql'))
  .sort();
let appliedMigrations;
try {
  appliedMigrations = new Set(d1('SELECT name FROM d1_migrations').map((row) => row.name));
} catch {
  // No d1_migrations table at all means none of them have been applied.
  appliedMigrations = new Set();
}
const unapplied = onDisk.filter((file) => !appliedMigrations.has(file));
if (unapplied.length > 0) {
  process.stdout.write(`  BAD  ${unapplied.length} migration(s) not applied to production:\n`);
  for (const file of unapplied) process.stdout.write(`       ${file}\n`);
  process.stdout.write('\n  Apply them first:  cd api; npm run migrate:remote\n');
  process.exit(1);
}
process.stdout.write(`  ok   all ${onDisk.length} migrations applied\n`);

run('seed remote D1', 'npm', ['run', 'seed:remote'], api);
run('publish the R2 objects, plain and packed', 'npm', ['run', 'publish:snapshot'], api);
run('deploy the Worker', 'npx', ['wrangler', 'deploy'], api);

// The point of the whole exercise: prove the three copies agree, from outside.
process.stdout.write('\n== verify\n');
const meta = JSON.parse(readFileSync(resolve(api, 'src/snapshot-meta.json'), 'utf8'));
const expected = { count: meta.count, etag: meta.etag, generated: meta.generated };

/**
 * /v1/health, once the version we just deployed is the one answering.
 *
 * `wrangler deploy` returns when Cloudflare accepts the upload, not when every
 * edge is serving it, and /v1/health answers from the snapshot meta COMPILED
 * INTO the Worker. So for a few seconds after a deploy it can still be the old
 * build's answer -- and this script called that a failed release. It happened:
 * the release of migration 0008 reported three BAD checks and matched a few
 * seconds later, which is the worst kind of wrong, because a check that cries
 * wolf is a check you stop reading.
 *
 * Only the Worker's own copy can lag like this. `publish:snapshot` finishes
 * before the deploy starts, so /v1/snapshot is already streaming the new R2
 * object, and D1 was seeded before that.
 *
 * Bounded, and it reports the wait rather than hiding it: after this it fails
 * exactly as it did before, because a deploy that has not landed in half a
 * minute has not landed.
 *
 * Returns health, but waits on health AND on the new code answering -- see the
 * second condition in the loop for why the first is not enough on its own.
 */
async function healthOnceDeployed() {
  const deadline = Date.now() + 30_000;
  let waited = 0;

  for (;;) {
    const health = await (await fetch(`${BASE}/v1/health`)).json();
    const agrees =
      health.rinks === expected.count &&
      health.etag === expected.etag &&
      health.generated === expected.generated;

    // ...and that the new CODE is answering, not just the right data.
    //
    // src/snapshot-meta.json is only rebuilt when the dataset changes, so on a
    // release that changes code alone -- which the one that added ?format=packed
    // did -- the OLD build agrees with all three checks above and this loop
    // returned at once. The packed fetch below then hit an edge still serving
    // the old Worker, which ignores an unknown query string and answered with
    // the plain body: BAD packed version: 1 on a release that was in fact fine,
    // and correct a few seconds later. Exactly the cried wolf this function
    // exists to stop, arriving by the one route it did not cover.
    //
    // The question an old build cannot answer right: a conditional request for
    // the packed form carrying the PACKED tag. Only a Worker that knows the
    // parameter has that tag to compare against, so only it answers 304; one
    // that does not sees a plain request whose tag does not match and sends the
    // body. Which is 2 MB, so it is cancelled rather than read -- only the
    // status is wanted, and this runs every two seconds while waiting.
    const servesPacked = await (async () => {
      try {
        const res = await fetch(`${BASE}/v1/snapshot?format=packed`, {
          headers: { 'if-none-match': `"${expected.etag}-packed"` },
        });
        await res.body?.cancel();
        return res.status === 304;
      } catch {
        return false;
      }
    })();

    if ((agrees && servesPacked) || Date.now() >= deadline) {
      if (waited) process.stdout.write(`  ..   ${waited}s for the new version to serve\n`);
      return health;
    }

    await new Promise((resolve) => setTimeout(resolve, 2000));
    waited += 2;
  }
}

const health = await healthOnceDeployed();
const snapshot = await (await fetch(`${BASE}/v1/snapshot`)).json();
/**
 * The packed copy, checked as its own object rather than assumed.
 *
 * Two uploads out of one build can half-succeed, and the half that fails is the
 * one nothing looks at: the app would download a stale packed body, find it no
 * newer than what it already holds, discard it, and go on looking exactly like
 * a phone with nothing new to fetch. Silent, indefinitely. That is the failure
 * mode this whole script exists to refuse, so the second object gets the same
 * treatment as the first.
 */
const packed = await (await fetch(`${BASE}/v1/snapshot?format=packed`)).json();
const near = await (await fetch(`${BASE}/v1/rinks?limit=1`)).json();

const checks = [
  ['health count', health.rinks, expected.count],
  ['health etag', health.etag, expected.etag],
  ['snapshot count', snapshot.rinks.length, expected.count],
  ['snapshot etag', snapshot.etag, expected.etag],
  // The stamp the app orders its copies by. If production's is older than the
  // one just built, a phone would refuse the download -- correctly, but it
  // would mean the release did not take, which is the failure this file exists
  // to catch.
  ['health built', health.generated, expected.generated],
  ['snapshot built', snapshot.generated, expected.generated],
  // Packed is a separate R2 object, so it needs its own checks. `version` is in
  // there because a plain body answering this URL would pass the other two:
  // both forms carry the same etag and the same stamp, and only the version
  // tells them apart.
  ['packed version', packed.version, 3],
  ['packed count', packed.rinks?.length, expected.count],
  ['packed built', packed.generated, expected.generated],
];

let bad = 0;
for (const [what, got, want] of checks) {
  const ok = got === want;
  if (!ok) bad += 1;
  process.stdout.write(`  ${ok ? 'ok  ' : 'BAD '} ${what}: ${got}${ok ? '' : ` (expected ${want})`}\n`);
}
// D1 is the copy that drifts silently, so check it answers at all.
const served = near.rinks?.length ?? 0;
if (served < 1) {
  bad += 1;
  process.stdout.write('  BAD /v1/rinks returned nothing — D1 is empty or unseeded\n');
} else {
  process.stdout.write(`  ok   /v1/rinks answers from D1 (${near.rinks[0].name})\n`);
}

if (bad > 0) {
  process.stdout.write(`\n${bad} check(s) failed. Production does not match what was just built.\n`);
  process.exit(1);
}
process.stdout.write(`\nEvery copy agrees: ${expected.count} rinks, etag ${expected.etag}, built ${expected.generated}.\n`);
