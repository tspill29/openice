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
 * That was a judgment about time, and on time it is still right. On rows written
 * it is now the only O(size of the dataset) cost in a release -- 20,000 rows
 * written at 20,000 rinks, against roughly 180 for the rinks that changed -- so
 * it is what decides how large the directory can get before a release runs into
 * D1's free daily write limit. The arithmetic is in api/README.md.
 *
 * Making it incremental is not simply a matter of writing only the rinks that
 * changed, which is why it has not been done: FTS5 hands out rowids in insert
 * order, the ORDER BY below is what makes rowid order name order, and
 * `/v1/rinks?q=` reads that invariant to stop at LIMIT instead of sorting every
 * match. An insert appends, so a rink added in the middle of the alphabet would
 * land at the end and quietly break the order the endpoint depends on. Doing it
 * properly means rowids that come from the name rather than from insert order.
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
 * The columns the seed writes, in the order the INSERT lists them, with how each
 * value is rendered as a literal. `updated_at` is not here: it carries the run's
 * stamp rather than anything from the rink.
 *
 * One list, because three places need the same column names -- the INSERT, the
 * SET clause and the change guard below -- and when they were written out by
 * hand a column added to one and forgotten in another would have been a silent
 * wrong answer rather than an error.
 */
const COLUMNS = [
  ['id', (r) => q(r.id)],
  ['name', (r) => q(r.name)],
  ['kind', (r) => q(r.kind)],
  ['lat', (r) => r.lat],
  ['lon', (r) => r.lon],
  ['city', (r) => q(r.city)],
  ['region', (r) => q(r.region)],
  ['country', (r) => q(r.country)],
  ['timezone', (r) => q(r.timezone)],
  ['doc', (r) => q(JSON.stringify(r))],
  ['status', (r) => q(r.status)],
  ['pickup', (r) => b(r.pickup)],
  ['stick_and_puck', (r) => b(r.stick_and_puck)],
  ['lights', (r) => b(r.lights)],
  ['cost', (r) => q(r.cost)],
];

/** Everything an update rewrites: every column except the primary key. */
const UPDATED = COLUMNS.map(([name]) => name).filter((name) => name !== 'id');

/**
 * Write the row only if writing it would change something.
 *
 * SQLite allows a WHERE on `DO UPDATE`, and a conflict whose WHERE is false is
 * not an error and not a write: the row is left exactly as it was. That one
 * clause is what stops a release paying for the whole directory.
 *
 * It compares every column the SET clause would assign, not just `doc`. `doc` is
 * the whole record and would catch any change to the dataset -- but the other
 * columns are DERIVED from it by this file, so a change to how `cost` or
 * `pickup` is read out of a record would leave `doc` identical and the derived
 * column stale, and no error would mention it. Comparing what we are about to
 * write has no such blind spot.
 *
 * `IS NOT` rather than `<>` because pickup, stick_and_puck and lights are
 * nullable and `NULL <> NULL` is NULL, which is not true, so a row going from
 * unknown to unknown would compare as unchanged either way -- but a row going
 * from NULL to 1 would compare as NULL with `<>` and never be written.
 */
const CHANGED = UPDATED.map((name) => `rink.${name} IS NOT excluded.${name}`).join('\n    OR ');

/**
 * Ids that are in the table and no longer in the dataset, as DELETE statements.
 *
 * This replaces `DELETE FROM rink WHERE updated_at <> stamp`, which is how the
 * delete used to know what to keep: every upsert wrote the run's stamp, so a row
 * without it had left the dataset. That worked, and it is the reason every
 * release rewrote every rink -- a row cannot be stamped without being written.
 *
 * So the stamp stops being load-bearing and the caller says which ids the table
 * holds instead. The statement names only the ids that left, which is normally
 * none, and the old id-list form's problem does not come back: that one named
 * every id the dataset KEPT and grew past D1's statement limit at about 3,200
 * rinks. This one is bounded by what a release removes, and chunked anyway,
 * because "we deleted a region" is a thing that can happen.
 */
function removals(goneIds) {
  const statements = [];
  // Room for `DELETE FROM rink WHERE id IN (` and `);` around the list.
  const budget = D1_MAX_STATEMENT_BYTES - 64;
  let chunk = [];
  let bytes = 0;

  const flush = () => {
    if (chunk.length) statements.push(`DELETE FROM rink WHERE id IN (${chunk.join(', ')});`);
    chunk = [];
    bytes = 0;
  };

  for (const id of goneIds) {
    const literal = q(id);
    if (chunk.length && bytes + literal.length + 2 > budget) flush();
    chunk.push(literal);
    bytes += literal.length + 2;
  }
  flush();
  return statements;
}

/**
 * One statement per rink, then one per batch of departed ids, then the search
 * index, then the statistics. Nothing here grows with the size of the dataset:
 * the longest statement is a single rink's upsert, whatever the rink count.
 *
 * `existingIds` is what the table holds now, which the caller reads before
 * building this. It is required rather than optional: a caller that forgot it
 * would get a seed that adds and updates correctly and never removes anything,
 * and a rink deleted from the dataset would stay in the API forever.
 *
 * `stamp` goes into `updated_at` on the rows that are actually written, so that
 * column now means what it says -- when this rink last changed -- instead of
 * "the last release", which is what it meant when every release wrote it.
 */
export function seedStatements(rinks, stamp, existingIds) {
  if (!Array.isArray(rinks) || rinks.length === 0) {
    // Every id in the table would be a departed id, so an empty snapshot would
    // empty the table -- every rink, and its reports and ratings with it by
    // cascade. Nothing legitimate asks for that.
    throw new Error('refusing to seed an empty dataset: that would delete every rink');
  }
  if (typeof stamp !== 'string' || !stamp) throw new Error('seedStatements needs a stamp');
  if (!Array.isArray(existingIds)) {
    throw new Error('seedStatements needs the ids the table already holds, so it knows what to delete');
  }

  const names = COLUMNS.map(([name]) => name);
  const statements = rinks.map((r) => {
    const values = COLUMNS.map(([, render]) => render(r));
    return `INSERT INTO rink (${names.join(', ')}, updated_at)
VALUES (${values.join(', ')}, ${q(stamp)})
ON CONFLICT (id) DO UPDATE SET
  ${UPDATED.map((name) => `${name} = excluded.${name}`).join(', ')}, updated_at = excluded.updated_at
  WHERE ${CHANGED};`;
  });

  // Anything no longer in the dataset goes. ON DELETE CASCADE takes its reports
  // and ratings with it, which is what we want -- the rink isn't there any more.
  const keep = new Set(rinks.map((r) => String(r.id)));
  statements.push(...removals(existingIds.filter((id) => !keep.has(String(id)))));

  // After the deletes, so the index is built from what survived them rather than
  // carrying rinks that are no longer in the table.
  //
  // Still a full rebuild, and now the whole cost of a release: the upserts above
  // write only what changed, and this writes a row per rink every time. See the
  // note on SEARCH_REBUILD for what it would take to make it incremental, and
  // api/README.md for the arithmetic on when that starts to matter.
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
export function seedSql(rinks, stamp, existingIds) {
  const statements = seedStatements(rinks, stamp, existingIds);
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
