-- Photos on condition reports.
--
-- No new column: 0001 already created condition_report.photo_url and nothing
-- ever wrote to it. It now holds the path a client fetches, "/v1/photos/<key>",
-- rather than an absolute URL — the host belongs to whoever is serving, not to
-- the row.
--
-- The index exists because serving a photo looks the report up BY that path, to
-- check it has not been hidden by flags, on every image request.

CREATE INDEX IF NOT EXISTS condition_report_photo_idx
  ON condition_report (photo_url);
