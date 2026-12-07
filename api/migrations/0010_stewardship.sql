-- Phase 7: the people who actually look after the ice.
--
-- Everything the app has held until now is a visitor's word. A condition report
-- is "I skated here an hour ago"; a review is "I come here every winter". What
-- the directory has never been able to carry is the one sentence a skater
-- actually wants before driving out -- "the person with the hose says it is
-- open" -- because there was no way for that person to say anything at all.
--
-- Two tables, and the split between them is the whole design.
--
-- `rink_claim` is a request, read by a person and never published. `keeper_post`
-- is what an approved claim lets somebody do, and it is published as the
-- keeper's word.
--
-- ---------------------------------------------------------------- what is NOT here
--
-- `keeper_post.note`. A keeper's free text would be the fourth kind of user
-- content in this app, and the only one carrying authority -- which breaks the
-- moderation model rather than reusing it. Two flags from two phones auto-hide
-- a report (see 0009), and that rule is exactly wrong for a keeper writing
-- "closed, the ice is unsafe": the posts most worth hiding by accident are the
-- ones that matter most. Nor is a separate never-auto-hide flag path worth
-- inventing for one table.
--
-- So a keeper post is a choice from five states and nothing else: no words, no
-- photo, nothing to moderate, nothing to flag. The keeper who needs a sentence
-- already has two places to put one, both already moderated -- a condition
-- report and a reply -- and the Worker now badges a report written from an
-- approved keeper's device, so those words arrive with the same authority
-- through machinery that already exists.
--
-- No accounts, either. There are none in this app and this does not add them:
-- a claim is tied to the device id, like every other write. That is weak on
-- purpose -- it is why a claim is approved by a person and not by code.

-- ---------------------------------------------------------------- claims
--
-- `rink_id` is null when the claim arrived with a rink that does not exist yet:
-- somebody built a rink and sent it in through the app, and the submission it
-- came with is the only name it has. A reviewer who promotes that submission
-- into the dataset fills in `rink_id` and approves the claim in the same sitting.
--
-- Both columns null would be a claim on nothing, which the CHECK refuses.
--
-- There is no `contact` column, and that is the most considered thing in this
-- migration. A reviewer would obviously like to be able to ask "which rink,
-- exactly?" before handing a stranger a public rink's status -- but a field
-- labelled contact, or email, is Contact Info under Apple's App Privacy
-- labels, and this app's privacy page says in so many words: no name, no
-- account, no email. Collecting one optional address would make that sentence
-- false, change the declared label, and buy a convenience.
--
-- So a claim stands on what it says and on the rink it names, and a reviewer
-- who cannot tell declines it. Declining is cheap and reversible; a claim
-- approved because somebody seemed reachable is neither.
CREATE TABLE IF NOT EXISTS rink_claim (
  id            TEXT PRIMARY KEY,
  rink_id       TEXT REFERENCES rink (id) ON DELETE CASCADE,
  submission_id TEXT REFERENCES submission (id) ON DELETE CASCADE,
  device_id     TEXT NOT NULL,
  role          TEXT NOT NULL CHECK (role IN ('builder', 'keeper', 'volunteer', 'staff')),
  -- How they are involved, in their words. Read by a person, never published.
  claim         TEXT NOT NULL,
  status        TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'declined')),
  decided_at    TEXT,
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  CHECK (rink_id IS NOT NULL OR submission_id IS NOT NULL)
);

-- One claim per phone per rink. SQLite counts NULLs as distinct in a unique
-- index, so this constrains claims on rinks that exist and leaves the
-- submission-shaped ones to the write throttle -- which is right: those are
-- each a different rink that has no id yet.
CREATE UNIQUE INDEX IF NOT EXISTS rink_claim_rink_device_idx ON rink_claim (rink_id, device_id);

-- "Is this device the keeper here?" -- asked on every keeper post, and once per
-- rink page to decide what the app offers.
CREATE INDEX IF NOT EXISTS rink_claim_device_idx ON rink_claim (device_id, status);

-- The reviewer's queue, oldest first: a claim waiting a week is worse than a
-- claim waiting an hour, which is the opposite of how the flag queue reads.
CREATE INDEX IF NOT EXISTS rink_claim_status_idx ON rink_claim (status, created_at);

-- ---------------------------------------------------------------- the keeper's word
--
-- One row per post, not per keeper: the history is the point. "Open, open,
-- flooding, open" over a week is how a rink reads as looked-after, and a single
-- mutable row would throw that away and make "as of when" unanswerable.
--
-- `device_id` rather than a claim id, so a post survives a claim being
-- re-filed, and so the join that authorises a post is the same shape as the one
-- that badges a report.
CREATE TABLE IF NOT EXISTS keeper_post (
  id         TEXT PRIMARY KEY,
  rink_id    TEXT NOT NULL REFERENCES rink (id) ON DELETE CASCADE,
  device_id  TEXT NOT NULL,
  state      TEXT NOT NULL CHECK (state IN ('open', 'flooding', 'not_ready', 'closed', 'season_over')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Read as "the latest one for this rink", every time a rink page opens.
CREATE INDEX IF NOT EXISTS keeper_post_rink_idx ON keeper_post (rink_id, created_at DESC);

-- ---------------------------------------------------------------- the review queue
--
-- What a person reads with wrangler before approving anybody. No code path
-- touches it, same as `flagged_queue`.
--
-- The rink's name comes out of the stored doc rather than a column, because
-- that is where this schema keeps it; a claim on a submission has no doc and
-- shows the submission's payload instead, which is the only description of the
-- rink that exists yet.
CREATE VIEW IF NOT EXISTS claim_queue AS
SELECT c.id,
       c.status,
       c.role,
       c.claim,
       c.created_at,
       c.rink_id,
       c.submission_id,
       COALESCE(
         json_extract(r.doc, '$.name') || ' — ' || json_extract(r.doc, '$.city'),
         s.payload
       ) AS about
  FROM rink_claim c
  LEFT JOIN rink r ON r.id = c.rink_id
  LEFT JOIN submission s ON s.id = c.submission_id
 ORDER BY c.status = 'pending' DESC, c.created_at;

-- Two new tables and three new indexes. Same reason as 0008 and 0009.
ANALYZE;
