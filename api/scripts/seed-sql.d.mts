// Types for seed-sql.mjs, which stays plain JavaScript because seed.mjs runs
// under bare node with no build step. This exists so api/test/seed.test.ts --
// which runs under TypeScript in workerd -- can import it and be checked.
//
// The snapshot's rinks are `unknown` on purpose: these functions stringify
// whatever fields a rink has into `doc`, and narrowing them here would be a
// second copy of the dataset's shape, which data/SCHEMA.md already owns.

/** Cloudflare's documented maximum SQL statement length, in bytes. */
export const D1_MAX_STATEMENT_BYTES: number;

/** The two statements that rebuild the `rink_fts` search index from `rink`. */
export const SEARCH_REBUILD: readonly string[];

/** Rebuilds the query planner's statistics over the table the seed just wrote. */
export const SEED_ANALYZE: readonly string[];

/**
 * One upsert per rink, each writing only if a column would change, then the
 * deletes for ids the table holds and the dataset no longer does, then the
 * search-index rebuild, then ANALYZE.
 *
 * `existingIds` is what `SELECT id FROM rink` returns now. It is required: the
 * deletes are built by diffing it, so without it nothing is ever removed.
 */
export function seedStatements(
  rinks: readonly Record<string, unknown>[],
  stamp: string,
  existingIds: readonly string[],
): string[];

/** The same statements as one file, with D1's statement limit enforced. */
export function seedSql(
  rinks: readonly Record<string, unknown>[],
  stamp: string,
  existingIds: readonly string[],
): string;
