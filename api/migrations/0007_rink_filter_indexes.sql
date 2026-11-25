-- Let the browse filters stop at LIMIT instead of walking the name index.
--
-- Migration 0005 gave every listing an index that carries `ORDER BY name`, so
-- the temp B-tree went away and an unfiltered page costs 50 rows. A FILTERED
-- page does not. SQLite walks `rink_name_idx` in name order and tests the
-- filter on each row, which stops at 50 matches -- so the rows it reads are
-- 50 / (the fraction of rinks that match), and a selective filter reads the
-- whole table. Production, 1,211 rinks, `limit=50`, rows returned / rows read:
--
--   no filter              50 /   50
--   region=CA-QC           50 /   50   covered by rink_region_idx since 0005
--   cost=free              50 /  150
--   lights=1               50 /  198
--   pickup=1               50 /  480   rink_pickup_idx cannot carry the order
--   kind=pond              35 / 1211   the whole table, for 35 rinks
--   kind=rink&lights=1      0 / 1211   the whole table, for nothing
--
-- D1 bills rows read and the free tier is 5M a day, so `kind=` is already the
-- most expensive thing a browsing user can ask for: at the 20,000 rinks the
-- builder is aimed at it is 20,000 rows a tap, and about 250 taps a day would
-- spend the quota on its own.
--
-- 0005 considered an index on `cost` and decided against it -- "an index on a
-- four-value column earns little, and 4.29 ms at 20,000 rinks is not a problem
-- worth a second index to solve". That was a judgment about latency, and on
-- latency it was right. It is reversed here because the metric that matters is
-- the one 0005's own header makes the case about: 4.29 ms is cheap, and the
-- 2,500 rows read to find 50 are not.
--
-- Measured on the real dataset grown to 20,000 rows, median of 15, before and
-- after the four indexes below:
--
--   kind=pond              0.29 ms -> 0.09 ms    SEARCH rink_kind_name_idx
--   pickup=1               1.62 ms -> 0.09 ms    SEARCH rink_pickup_name_idx   19x
--   kind=rink&lights=1     6.99 ms -> 1.44 ms    SEARCH rink_lights_name_idx    5x
--   kind=pond&cost=free    1.43 ms -> 0.71 ms    SEARCH rink_cost_name_idx
--
-- They cost 2,524 KB, 7.6% on the database, and they make the seed slower,
-- because every upsert now maintains four more indexes. Measured on the same
-- 20,000 rows, one transaction, median of 5: the upserts go from 209 ms to
-- 340 ms and ANALYZE adds 15, so a seed costs about 70% more. At today's 1,211
-- it is 9 ms to 12. That is paid once per release, by `npm run seed:remote`,
-- and never on a user's request -- which is the trade: the seed is the only
-- thing that writes `rink`, and everything else only reads it.
--
-- `name` is the second column in each so that one index serves both the filter
-- and the order. `stick_and_puck` is a column here but not a filter in
-- `listRinks`, so it gets no index: an index for a query nobody makes is pure
-- cost.
CREATE INDEX IF NOT EXISTS rink_kind_name_idx   ON rink (kind, name);
CREATE INDEX IF NOT EXISTS rink_cost_name_idx   ON rink (cost, name);
CREATE INDEX IF NOT EXISTS rink_lights_name_idx ON rink (lights, name);

-- The same partial index as 0001 with `name` on the end. Partial so it stays
-- the size of the pickup rinks rather than the table, which is why `pickup = 0`
-- and `pickup IS NULL` are not in it -- and they are not asked for: the API
-- treats unknown as "not a yes", so only `pickup=1` ever reaches SQL.
DROP INDEX IF EXISTS rink_pickup_idx;
CREATE INDEX IF NOT EXISTS rink_pickup_name_idx ON rink (pickup, name) WHERE pickup = 1;

-- With four candidate indexes and no statistics, SQLite guesses which to drive
-- from, and for two filters at once it guessed wrong every time: `kind=rink`
-- with `lights=1` drove from lights, read every lit rink and returned none.
-- ANALYZE writes sqlite_stat1 and the guess becomes a choice. At 20,000 rinks,
-- all four indexes present:
--
--                          no stats                  with stats
--   kind=rink&lights=1     1.30 ms  lights_name       0.00 ms  kind_name
--   kind=pond&cost=free    0.69 ms  cost_name         0.14 ms  kind_name
--   kind=pond&lights=1     0.97 ms  lights_name       0.32 ms  kind_name
--   cost=free&pickup=1     0.16 ms  pickup_name       0.10 ms  pickup_name
--
-- It costs 11 ms at 20,000 rinks. Statistics go stale as the table grows, and
-- `rink` is rebuilt from the files on every release, so the seed runs ANALYZE
-- too -- see SEED_ANALYZE in api/scripts/seed-sql.mjs. This one is here so the
-- migration leaves the database in the state the seed would, rather than
-- waiting for the next release to be correct.
ANALYZE;
