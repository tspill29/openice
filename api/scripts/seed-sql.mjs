// The SQL that loads a snapshot into the `rink` table.
//
// Split out of seed.mjs so the statements can be exercised against real D1 in
// api/test/seed.test.ts, rather than only by running a release and looking at
// what came out.

/**
 * D1 refuses any single SQL statement longer than this.
 *
 * Not a guess and not a round number we picked: it is Cloudflare's documented
 * "Maximum SQL statement length", 100,000 bytes. A statement over it fails the
 * whole batch, which means the whole seed, which means the release.
 *
 * It is worth knowing because this file used to walk straight into it. The
 * delete named every id the dataset still had, inlined as literals:
 *
 *   DELETE FROM rink WHERE id NOT IN ('us-ak-...', 'us-co-...', ...)
 *
 * which is 16,162 bytes at 521 rinks and 31 bytes per rink after that. So
 * `npm run release` would have started failing at about 3,200 rinks -- a number
 * the hourly builder is aimed straight through on its way to a national
 * dataset -- and the error would have arrived during a release, pointing at a
 * statement length rather than at anything a reader could act on.
 */
export const D1_MAX_STATEMENT_BYTES = 100_000;

const q = (v) => (v === null || v === undefined ? 'NULL' : `'${String(v).replace(/'/g, "''")}'`);
const b = (v) => (v === undefined || v === null ? 'NULL' : v ? 1 : 0);

/**
 * One statement per rink, then one to remove whatever is no longer in the
 * dataset. Nothing here grows with the size of the dataset: the longest
 * statement is a single rink's upsert, whatever the rink count.
 *
 * `stamp` is how the delete knows what to keep, and it replaces the id list.
 * Every upsert writes the same stamp into `updated_at`, so once they have all
 * run, a row that does not carry it was not in this snapshot. One constant from
 * the caller rather than `datetime('now')` per statement, because a batch that
 * straddles a second boundary would otherwise stamp its rows differently and
 * the delete would take live rinks with it.
 *
 * The delete must therefore come last. It did come first, when it carried the
 * ids and the order did not matter.
 */
export function seedStatements(rinks, stamp) {
  if (!Array.isArray(rinks) || rinks.length === 0) {
    // The delete keeps only what this run stamped, so an empty snapshot would
    // empty the table -- every rink, and its reports and ratings with it by
    // cascade. Nothing legitimate asks for that, and the old id-list form would
    // have done it just as quietly.
    throw new Error('refusing to seed an empty dataset: that would delete every rink');
  }
  if (typeof stamp !== 'string' || !stamp) throw new Error('seedStatements needs a stamp');

  const statements = rinks.map(
    (r) =>
      `INSERT INTO rink (id, name, kind, lat, lon, city, region, country, timezone, doc, status, pickup, stick_and_puck, lights, cost, updated_at)
VALUES (${q(r.id)}, ${q(r.name)}, ${q(r.kind)}, ${r.lat}, ${r.lon}, ${q(r.city)}, ${q(r.region)}, ${q(r.country)}, ${q(r.timezone)}, ${q(JSON.stringify(r))}, ${q(r.status)}, ${b(r.pickup)}, ${b(r.stick_and_puck)}, ${b(r.lights)}, ${q(r.cost)}, ${q(stamp)})
ON CONFLICT (id) DO UPDATE SET
  name = excluded.name, kind = excluded.kind, lat = excluded.lat, lon = excluded.lon,
  city = excluded.city, region = excluded.region, country = excluded.country,
  timezone = excluded.timezone, doc = excluded.doc, status = excluded.status,
  pickup = excluded.pickup, stick_and_puck = excluded.stick_and_puck,
  lights = excluded.lights, cost = excluded.cost, updated_at = excluded.updated_at;`,
  );

  // Anything no longer in the dataset goes. ON DELETE CASCADE takes its reports
  // and ratings with it, which is what we want -- the rink isn't there any more.
  statements.push(`DELETE FROM rink WHERE updated_at <> ${q(stamp)};`);
  return statements;
}

/**
 * The same statements as one file, with the limit enforced rather than trusted.
 *
 * The check is cheap and it is the only thing standing between a dataset that
 * grew and a release that fails at the wrong layer. It names the rink, because
 * if it ever fires again it will be one enormous row rather than the whole
 * list, and the id is what somebody would need.
 */
export function seedSql(rinks, stamp) {
  const statements = seedStatements(rinks, stamp);
  for (const [i, sql] of statements.entries()) {
    if (sql.length <= D1_MAX_STATEMENT_BYTES) continue;
    const who = i < rinks.length ? `rink ${rinks[i].id}` : 'the delete';
    throw new Error(
      `${who} makes a ${sql.length.toLocaleString()}-byte statement; ` +
        `D1 refuses anything over ${D1_MAX_STATEMENT_BYTES.toLocaleString()}`,
    );
  }
  return statements.join('\n') + '\n';
}
