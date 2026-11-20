-- Open Ice, D1 schema.
--
-- `rink` is a CACHE of data/rinks/*.json, rebuilt by `npm run seed`. Never edit it
-- by hand: the file is the source of truth and the next seed will overwrite you.
-- Everything else is live data that cannot live in a file.

CREATE TABLE IF NOT EXISTS rink (
  id            TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  kind          TEXT NOT NULL,
  lat           REAL NOT NULL,
  lon           REAL NOT NULL,
  city          TEXT NOT NULL,
  region        TEXT NOT NULL,
  country       TEXT NOT NULL,
  timezone      TEXT NOT NULL,
  -- the whole record, so the API can return a rink without 30 columns
  doc           TEXT NOT NULL,
  status        TEXT NOT NULL,
  -- denormalised for cheap filtering; NULL means "unknown", not "no"
  pickup        INTEGER,
  stick_and_puck INTEGER,
  lights        INTEGER,
  cost          TEXT NOT NULL,
  updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS rink_region_idx ON rink (country, region);
CREATE INDEX IF NOT EXISTS rink_bbox_idx   ON rink (lat, lon);
CREATE INDEX IF NOT EXISTS rink_pickup_idx ON rink (pickup) WHERE pickup = 1;

-- What skaters report from the ice. The newest report for a rink is the single
-- most useful thing in the app, so it is indexed for that.
CREATE TABLE IF NOT EXISTS condition_report (
  id         TEXT PRIMARY KEY,
  rink_id    TEXT NOT NULL REFERENCES rink (id) ON DELETE CASCADE,
  device_id  TEXT NOT NULL,
  ice        TEXT NOT NULL CHECK (ice IN ('great', 'good', 'fair', 'rough', 'unskateable', 'no_ice')),
  crowd      TEXT          CHECK (crowd IN ('empty', 'light', 'busy', 'packed')),
  cleared    INTEGER,
  note       TEXT,
  photo_url  TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS condition_rink_time_idx ON condition_report (rink_id, created_at DESC);
CREATE INDEX IF NOT EXISTS condition_device_idx    ON condition_report (device_id, created_at DESC);

-- One rating per device per rink; re-rating replaces the old one.
CREATE TABLE IF NOT EXISTS rating (
  rink_id    TEXT NOT NULL REFERENCES rink (id) ON DELETE CASCADE,
  device_id  TEXT NOT NULL,
  stars      INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 5),
  review     TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (rink_id, device_id)
);

CREATE INDEX IF NOT EXISTS rating_rink_idx ON rating (rink_id);

-- A proposed new rink, or a correction to one. Nothing here is live: a human
-- reviews it and promotes it into data/rinks/*.json by pull request.
CREATE TABLE IF NOT EXISTS submission (
  id         TEXT PRIMARY KEY,
  kind       TEXT NOT NULL CHECK (kind IN ('new', 'edit')),
  rink_id    TEXT,
  payload    TEXT NOT NULL,
  device_id  TEXT NOT NULL,
  status     TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  note       TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS submission_status_idx ON submission (status, created_at DESC);
CREATE INDEX IF NOT EXISTS submission_device_idx ON submission (device_id, created_at DESC);

-- Crude per-device write throttle. A row per device per hour-bucket per action;
-- the Worker bumps it and refuses past the limit. Cheaper than Durable Objects
-- and good enough while there are no accounts to abuse.
CREATE TABLE IF NOT EXISTS write_budget (
  device_id  TEXT NOT NULL,
  action     TEXT NOT NULL,
  bucket     TEXT NOT NULL,
  n          INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (device_id, action, bucket)
);
