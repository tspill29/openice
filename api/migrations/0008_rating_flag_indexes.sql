-- Two indexes that duplicate a prefix of their own table's primary key.
--
-- `rating` is PRIMARY KEY (rink_id, device_id) and `flag` is
-- PRIMARY KEY (report_id, device_id). A non-integer primary key gets an index
-- of its own -- sqlite_autoindex_rating_1, sqlite_autoindex_flag_1 -- and an
-- index on a prefix of its columns answers the same lookups. So
-- `rating_rink_idx (rink_id)` and `flag_report_idx (report_id)` from 0001 and
-- 0002 were each a second index over ground the first already covered, paid for
-- on every write.
--
-- Nothing here is hurting: production has no ratings and no flags yet, and the
-- numbers below are microseconds. This is on the same grounds as 0005 and 0007
-- -- rows read, and what the table costs to write -- not on latency.
--
-- `rating` has exactly one read, the aggregate in `getRink`, which is the app's
-- hottest endpoint. Widening the index to carry `stars` makes that read
-- covering, so it touches index entries and not table rows. Measured in
-- node:sqlite, 20,000 ratings across 40 rinks, 500 on the rink asked about,
-- median of 200:
--
--   (rink_id), as shipped     0.0362 ms   SEARCH USING INDEX
--   no second index at all    0.0451 ms   SEARCH USING sqlite_autoindex_rating_1
--   (rink_id, stars)          0.0239 ms   SEARCH USING COVERING INDEX
--
-- Same index count as before, and the only query against the table stops
-- needing the row. 20,000 upserts cost 62 ms before and 68 after, and the
-- database is 36 KB bigger at that size.
DROP INDEX IF EXISTS rating_rink_idx;
CREATE INDEX IF NOT EXISTS rating_rink_stars_idx ON rating (rink_id, stars);

-- `flag` has exactly one read in the Worker, `COUNT(*) ... WHERE report_id = ?`
-- inside the hide gate. COUNT wants no columns, so the primary key's own index
-- is already covering for it and the dedicated index buys nothing: both measure
-- 0.0015 ms on 10,000 flags. So this one is dropped rather than replaced.
--
-- What it costs to keep: 10,000 flag inserts in one transaction took 28 ms with
-- it and 22 ms without, and it held 156 KB at that size. What dropping it
-- costs: `flagged_queue`, the human review list, goes from 1.02 ms to 1.21 ms,
-- because it scans the wider primary-key index instead. That view is read by a
-- person with wrangler when something has been flagged, and no code path reads
-- it at all, so trading 0.2 ms there for a fifth off every flag write is the
-- right way round.
DROP INDEX IF EXISTS flag_report_idx;

-- 0007 added this to the seed as well, because the seed rewrites `rink`. These
-- two tables are live data that no seed touches, so their statistics are only
-- as good as the last ANALYZE -- and dropping and adding an index invalidates
-- what sqlite_stat1 says about them.
ANALYZE;
