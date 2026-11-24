-- Let /v1/rinks order by name without sorting the whole table first.
--
-- Every listing ends `ORDER BY name LIMIT ?`, and nothing could satisfy that
-- order, so SQLite read the rows it was allowed to read and then built a temp
-- B-tree to sort them -- which means the work was proportional to the table and
-- not to the 50 rows asked for. Production D1 reported 1042 rows read to return
-- 50 of 521 rinks: the scan, and then the sort reading them again. D1 bills rows
-- read, and the free tier is 5M a day.
--
-- Measured on a copy of the real dataset grown to 20,319 rows, median of 40
-- runs, before and after both statements below:
--
--                 before                            after
--   no filter     38.36 ms  SCAN + TEMP B-TREE       0.13 ms  SCAN USING rink_name_idx
--   one region    14.75 ms  SEARCH + TEMP B-TREE     0.15 ms  SEARCH USING rink_region_idx
--   cost=free     38.98 ms  SCAN + TEMP B-TREE       4.29 ms  SCAN USING rink_name_idx
--
-- The temp B-tree is gone in all three, which is the point: the query now stops
-- at LIMIT. At today's 521 rinks none of this is visible -- 0.69 ms becomes
-- 0.13 -- so this is for the size the builder is aimed at, and it is an index
-- rather than a rewrite because the queries were already right.
--
-- `cost=free` still scans, because `cost` is not indexed and a filter it cannot
-- use must be checked row by row until 50 rinks match. Left alone deliberately:
-- an index on a four-value column earns little, and 4.29 ms at 20,000 rinks is
-- not a problem worth a second index to solve.
CREATE INDEX IF NOT EXISTS rink_name_idx ON rink (name);

-- The same index as before with `name` on the end, so the region filter and the
-- ordering come out of one index instead of a search followed by a sort. A
-- prefix-compatible superset: every query that used (country, region) uses this.
DROP INDEX IF EXISTS rink_region_idx;
CREATE INDEX IF NOT EXISTS rink_region_idx ON rink (country, region, name);
