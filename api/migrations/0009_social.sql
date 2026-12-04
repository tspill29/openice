-- Phase 5: check-ins, reviews, replies — and one moderation model for all of it.
--
-- Three new kinds of user content arrive here, and the reason this is one
-- migration rather than three is `flag`. The plan says replies "reuse the
-- existing flag and two-reports-auto-hide machinery; no new moderation model",
-- and the machinery as shipped cannot be reused: `flag.report_id` references
-- `condition_report (id)`, so it can only ever flag a condition report. Either
-- every content type gets its own flag table and its own hide gate — three
-- copies of the rule that matters most — or `flag` stops naming one table.
--
-- It stops naming one table. Which is a rewrite of a shipped table, and cheap
-- exactly once: production has no flags and no ratings yet (see 0008's header),
-- so this is the last moment it costs nothing.
--
-- What is NOT here: `checkin.note`. The plan's sketch had one, and a note that
-- is stored and never shown is content we hold and cannot moderate, while a
-- note that IS shown is a second, worse condition report — no ice reading, no
-- crowd, no photo, bolted onto a tally. Check-ins are a count on purpose. The
-- place to write a sentence about a rink already exists and is moderated.

-- ---------------------------------------------------------------- check-ins
--
-- "I was here." One row per device per rink per day, enforced by the primary
-- key rather than by the Worker: a second tap the same day is an upsert, and no
-- application code can get that wrong.
--
-- `day` is the date the CLIENT says it is, not UTC. A 9 pm skate in Calgary is
-- the 4th there and the 5th in UTC, and "9 skaters this week" counting one
-- skater twice across a midnight is the kind of wrong nobody can see.
--
-- No surrogate id: nothing references a check-in, nothing replies to one, and
-- there is no text in it to flag.
CREATE TABLE IF NOT EXISTS checkin (
  rink_id    TEXT NOT NULL REFERENCES rink (id) ON DELETE CASCADE,
  device_id  TEXT NOT NULL,
  day        TEXT NOT NULL,
  -- Showed up, versus got on the ice. NULL means they did not say.
  skated     INTEGER,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (rink_id, device_id, day)
);

-- The rink page's "N skaters this week": WHERE rink_id = ? AND day >= ?.
-- Not a prefix of the primary key — that index is (rink_id, device_id, day), so
-- it can find the rink and then has to read every check-in it ever had to test
-- the date. This one answers the range from the index alone. 0008 dropped two
-- indexes for duplicating a key prefix; this is the case that is not one.
CREATE INDEX IF NOT EXISTS checkin_rink_day_idx ON checkin (rink_id, day);

-- The popularity sort, which asks the opposite question: every rink's count for
-- one window, GROUP BY rink_id. Driving that from the index above would scan
-- the whole table; this one starts at the window.
CREATE INDEX IF NOT EXISTS checkin_day_rink_idx ON checkin (day, rink_id);

-- ---------------------------------------------------------------- reviews
--
-- A rating becomes a review: it already carried `review` text, and now it
-- carries a photo, an identity and a hidden flag, which is what it takes to be
-- moderated and replied to like any other content.
--
-- The identity is a surrogate and has to be. The natural key is
-- (rink_id, device_id), and a reply or a flag has to name its target in a URL —
-- so the natural key would publish, to every other phone, the device id of
-- whoever wrote the review. A device id is the only identifier we hold and the
-- whole promise of v1 is that it never identifies anybody.
ALTER TABLE rating ADD COLUMN id TEXT;
ALTER TABLE rating ADD COLUMN photo_url TEXT;
ALTER TABLE rating ADD COLUMN hidden INTEGER NOT NULL DEFAULT 0;

-- Any pre-existing row needs one before the unique index goes on. A UUID shape
-- rather than bare hex so one id format covers reports, reviews and replies and
-- the Worker needs one regex. randomblob per group, because SQLite would
-- otherwise be free to compute a single hex() once for the whole statement.
UPDATE rating SET id = lower(
  substr(hex(randomblob(4)), 1, 8) || '-' ||
  substr(hex(randomblob(2)), 1, 4) || '-' ||
  substr(hex(randomblob(2)), 1, 4) || '-' ||
  substr(hex(randomblob(2)), 1, 4) || '-' ||
  substr(hex(randomblob(6)), 1, 12)
) WHERE id IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS rating_id_idx ON rating (id);

-- Serving a review photo looks the review up BY its path, to check it has not
-- been hidden, on every image request -- the same reason 0003 indexed
-- condition_report.photo_url.
CREATE INDEX IF NOT EXISTS rating_photo_idx ON rating (photo_url);

-- ---------------------------------------------------------------- replies
--
-- One level, and the CHECK is what makes it one level: a reply's target is a
-- report or a review and can never be another reply. A thread needs its own
-- moderation thinking and this does not have it.
CREATE TABLE IF NOT EXISTS comment (
  id          TEXT PRIMARY KEY,
  target_kind TEXT NOT NULL CHECK (target_kind IN ('report', 'review')),
  target_id   TEXT NOT NULL,
  device_id   TEXT NOT NULL,
  body        TEXT NOT NULL,
  hidden      INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Replies are read per target, oldest first, which is the order a conversation
-- happened in. No foreign key is possible across two tables, so orphans are
-- swept nightly instead -- see the `scheduled` handler.
CREATE INDEX IF NOT EXISTS comment_target_idx ON comment (target_kind, target_id, created_at);

-- ---------------------------------------------------------------- flags
--
-- The same table, no longer tied to one of them.
--
-- Rebuilt rather than altered because the primary key changes, and SQLite
-- cannot alter a primary key. The copy carries the old rows across as
-- 'report' flags, so a database with flags in it keeps them -- production has
-- none, but a developer's copy might, and silently dropping somebody's
-- moderation history is not a thing a migration should do.
CREATE TABLE IF NOT EXISTS flag_v2 (
  target_kind TEXT NOT NULL CHECK (target_kind IN ('report', 'review', 'comment')),
  target_id   TEXT NOT NULL,
  device_id   TEXT NOT NULL,
  reason      TEXT,
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (target_kind, target_id, device_id)
);

INSERT OR IGNORE INTO flag_v2 (target_kind, target_id, device_id, reason, created_at)
  SELECT 'report', report_id, device_id, reason, created_at FROM flag;

DROP VIEW IF EXISTS flagged_queue;
DROP TABLE flag;
ALTER TABLE flag_v2 RENAME TO flag;

-- The human review queue, now over all three. A person reads this with
-- wrangler when something has been hidden; no code path touches it, which is
-- why it can afford to be a UNION of three scans.
--
-- `excerpt` is whatever text the thing has, because that is what the reviewer
-- is deciding about. A report's note can be NULL -- an ice rating with no words
-- can still be flagged as wrong -- and that is left as NULL rather than dressed
-- up as an empty string.
CREATE VIEW IF NOT EXISTS flagged_queue AS
SELECT 'report' AS kind, r.id, r.rink_id, r.note AS excerpt, r.created_at,
       COUNT(f.device_id) AS flags, MAX(f.created_at) AS last_flagged
  FROM condition_report r
  JOIN flag f ON f.target_kind = 'report' AND f.target_id = r.id
 WHERE r.hidden = 1
 GROUP BY r.id
UNION ALL
SELECT 'review' AS kind, t.id, t.rink_id, t.review AS excerpt, t.created_at,
       COUNT(f.device_id) AS flags, MAX(f.created_at) AS last_flagged
  FROM rating t
  JOIN flag f ON f.target_kind = 'review' AND f.target_id = t.id
 WHERE t.hidden = 1
 GROUP BY t.id
UNION ALL
SELECT 'comment' AS kind, c.id, NULL AS rink_id, c.body AS excerpt, c.created_at,
       COUNT(f.device_id) AS flags, MAX(f.created_at) AS last_flagged
  FROM comment c
  JOIN flag f ON f.target_kind = 'comment' AND f.target_id = c.id
 WHERE c.hidden = 1
 GROUP BY c.id
ORDER BY last_flagged DESC;

-- New tables and a dropped index: what sqlite_stat1 says about this database is
-- now out of date. Same reason as 0008.
ANALYZE;
