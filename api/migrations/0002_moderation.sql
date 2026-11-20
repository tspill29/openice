-- Moderation for user-submitted content.
--
-- App Review guideline 1.2 requires that an app carrying user content can filter
-- it, that users can report what they see, and that we act on reports. Condition
-- reports carry a free-text note, so this applies to Open Ice.
--
-- There are no accounts, so "block a user" is not available to us. Instead a
-- report is hidden from everyone the moment it reaches FLAG_THRESHOLD flags, and
-- stays hidden until a human clears it. Hiding fast and reviewing after is the
-- right trade when the content is a one-line note about ice.

ALTER TABLE condition_report ADD COLUMN hidden INTEGER NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS flag (
  report_id  TEXT NOT NULL REFERENCES condition_report (id) ON DELETE CASCADE,
  device_id  TEXT NOT NULL,
  reason     TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (report_id, device_id)
);

CREATE INDEX IF NOT EXISTS flag_report_idx ON flag (report_id);

-- The review queue: everything hidden by flags, newest first.
CREATE VIEW IF NOT EXISTS flagged_queue AS
SELECT
  r.id,
  r.rink_id,
  r.ice,
  r.note,
  r.created_at,
  COUNT(f.device_id) AS flags,
  MAX(f.created_at)  AS last_flagged
FROM condition_report r
JOIN flag f ON f.report_id = r.id
WHERE r.hidden = 1
GROUP BY r.id
ORDER BY last_flagged DESC;
