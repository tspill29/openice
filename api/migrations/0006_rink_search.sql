-- Make `/v1/rinks?q=` an index lookup instead of a table scan.
--
-- The filter was `name LIKE '%q%' OR city LIKE '%q%'`, which no index can
-- satisfy. With rink_name_idx in place SQLite walks the table in name order and
-- stops at LIMIT, so what a search costs depends entirely on where the matches
-- fall: a term that matches early is nearly free, and a term that matches late
-- or not at all reads every row. Measured on production D1 at 521 rinks:
--
--   q=park        70 rows read   50 returned   the scan stopped at LIMIT
--   q=memorial   521 rows read    3 returned   the whole table
--   q=zzzz       521 rows read    0 returned   the whole table
--
-- Nothing at 521. At the 20,000 the builder is aimed at, every typo and every
-- half-typed word reads 20,000 rows, and D1 bills rows read with 5M a day on
-- the free tier -- about 250 searches. Measured on a copy of the real dataset
-- grown to 20,319 rows, median of 25 runs:
--
--                  matches    LIKE      FTS5
--   q=park          13,806    0.13 ms   0.51 ms
--   q=lake           1,053    5.43 ms   0.16 ms
--   q=memorial         117   88.74 ms   0.18 ms
--   q=zzzz               0  138.89 ms   0.01 ms
--
-- The index costs 2.5 MB at 20,319 rinks and 206 ms to build, which the seed
-- pays once per release.
--
-- Two things about the shape below.
--
-- `rink_id UNINDEXED` and no `content=` option: this is a standalone index, not
-- an external-content one, so it duplicates name and city rather than reaching
-- into `rink`. That is deliberate. External content has to be kept in step with
-- triggers on every insert, update and delete, and an index that silently falls
-- out of step returns the wrong rinks. `rink` is a cache with exactly one
-- writer -- `npm run seed` -- so the index is simply rebuilt there, in the same
-- atomic batch, by the statements in scripts/seed-sql.mjs. Nothing else can put
-- it out of date.
--
-- ORDER BY name, and the INSERT below is not the only place it matters. FTS5
-- returns matches in rowid order, and rowids are handed out in insert order, so
-- inserting in name order makes rowid order name order -- which lets the
-- endpoint say `ORDER BY f.rowid` and stop at LIMIT instead of sorting every
-- match into a temp B-tree. Sorting them is what made q=park 94.91 ms in the
-- measurement above; this is the same temp B-tree that 0005 removed from the
-- listings. api/test/rinks.test.ts asserts the invariant directly, because an
-- index built in the wrong order still returns the right rinks and quietly
-- returns the wrong page of them.
--
-- remove_diacritics 2 so "Montreal" finds "Montréal". unicode61 is the default
-- tokenizer and splits on punctuation, so "Smith-Jones" indexes as two words
-- and "O'Brien's" as three.
CREATE VIRTUAL TABLE IF NOT EXISTS rink_fts USING fts5(
  rink_id UNINDEXED,
  name,
  city,
  tokenize = 'unicode61 remove_diacritics 2'
);

-- Fill it from what is already there, so search keeps working between this
-- migration and the next release rather than going blank until one happens.
INSERT INTO rink_fts (rink_id, name, city) SELECT id, name, city FROM rink ORDER BY name;
