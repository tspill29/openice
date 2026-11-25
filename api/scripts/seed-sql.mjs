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
 * Rebuild the search index `/v1/rinks?q=` reads.
 *
 * `rink_fts` is a standalone FTS5 table rather than an external-content one, so
 * it holds its own copy of name and city and something has to keep it in step.
 * That something is here, and nothing else writes `rink`: a rebuild in the same
 * atomic batch as the upserts cannot half-apply, and it cannot drift the way a
 * set of triggers can. See api/migrations/0006_rink_search.sql.
 *
 * Two statements rather than a diff because the whole index is 2.5 MB at 20,000
 * rinks and 206 ms to build, which is cheaper than working out what changed.
 *
 * ORDER BY name is load-bearing. FTS5 returns matches in rowid order and rowids
 * are handed out in insert order, so this is what makes rowid order name order
 * -- which is what lets the endpoint stop at LIMIT instead of sorting every
 * match. Built in any other order the index returns the right rinks in the
 * wrong order, which no error would ever mention.
 *
 * Exported so api/test/helpers.ts can seed the way a release does rather than
 * keeping a second copy of these two statements that could disagree.
 */
export const SEARCH_REBUILD = [
  'DELETE FROM rink_fts;',
  'INSERT INTO rink_fts (rink_id, name, city) SELECT id, name, city FROM rink ORDER BY name;',
];

/**
 * Rebuild the query planner's statistics, last of all.
 *
 * `rink` has four candidate indexes for the browse filters (migration 0007) and
 * SQLite picks between them by guessing unless sqlite_stat1 says otherwise. With
 * no statistics it guessed wrong on every two-filter query measured: `kind=rink`
 * with `lights=1` drove from lights, read every lit rink and returned none.
 *
 * It belongs in the seed rather than only in the migration because this script
 * rewrites the whole table on every release, and statistics taken when the
 * directory held 521 rinks describe a table that no longer exists. 11 ms at
 * 20,000 rinks.
 *
 * Exported for the same reason as SEARCH_REBUILD: the tests seed the way a
 * release does, so a plan test sees the plans production will use.
 */
export const SEED_ANALYZE = ['ANALYZE;'];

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

  // After the delete, so the index is built from what survived it rather than
  // carrying rinks that are no longer in the table.
  statements.push(...SEARCH_REBUILD);

  // Last, so the statistics describe the table and the index as they now are.
  statements.push(...SEED_ANALYZE);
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
    const who =
      i < rinks.length
        ? `rink ${rinks[i].id}`
        : `statement ${i - rinks.length + 1} of the ${statements.length - rinks.length} after the upserts`;
    throw new Error(
      `${who} makes a ${sql.length.toLocaleString()}-byte statement; ` +
        `D1 refuses anything over ${D1_MAX_STATEMENT_BYTES.toLocaleString()}`,
    );
  }
  return statements.join('\n') + '\n';
}
