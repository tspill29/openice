# Open Ice API

Cloudflare Worker + D1 behind `rinks.fjallout.com`.

The `rink` table is a **cache** of `data/rinks/*.json`. The file is the source of
truth; `npm run seed:*` rebuilds the table from it. Condition reports, ratings,
flags and submissions originate here and exist nowhere else.

## Already deployed

Live since 2026-11-20 on the Tspill29 account:

- Worker `openice-api`, served at <https://rinks.fjallout.com> and at
  <https://openice-api.tspill29.workers.dev>. The custom domain created its own
  DNS record on the Fjallout zone; nothing to add by hand.
- D1 database `openice`, id `732d3e3c-fc1a-418d-bd18-70b1a12440e7`, region WNAM.

So first-time setup is only:

```powershell
npm install
```

Remote D1 refuses `BEGIN TRANSACTION` and `COMMIT`, which is why `scripts/seed.mjs`
emits neither — a file given to `d1 execute` is applied as one atomic batch anyway.
Local SQLite accepts them, so this is a difference only the remote run shows.

D1 also refuses any single statement over 100,000 bytes, which the seed used to
walk into: its `DELETE` named every surviving id as a literal, 31 bytes a rink,
so a release would have started failing at about 3,200 rinks. The statements now
come from `scripts/seed-sql.mjs`, where nothing grows with the dataset, and that
file checks the limit rather than trusting it.

### What a release costs in rows written

The other free-tier limit is 100,000 **rows written** a day, and D1 has failed
queries over it since September 2026 rather than billing for them. An index adds
a written row of its own whenever a write touches a column it covers, and `rink`
has six of those plus a partial one, so a rewritten rink costs about nine rows.

The seed used to rewrite every rink on every release whether or not anything
about it had changed, because the `DELETE` worked by stamp: each upsert wrote the
run's stamp into `updated_at` and a row without it had left the dataset — and a
row cannot be stamped without being written. Today's release reported 11,545
rows written for 1,253 rinks — 9.2 a rink. That is 11% of a day's allowance in
one release, and it put a hard ceiling at about 10,900 rinks, well short of the
20,000 the builder is aimed at: the release would simply have started erroring
part way through.

So the upserts carry `WHERE` on their `DO UPDATE` — a conflict whose `WHERE` is
false is neither an error nor a write — and the delete names the departed ids
instead, which `scripts/seed.mjs` works out from one `SELECT id FROM rink` before
it writes anything. The guard compares every column the update would assign, not
just `doc`: the rest are derived from the record by that same file, so a change
to how one is read would leave `doc` identical and the column stale.

A release that adds one region, which is what the builder produces, on the real
dataset grown to each size. The 11,545 is the figure production reported; the
rest is the same arithmetic — table rows from a run against real SQLite, index
entries from the schema — and it predicts that 11,545 to within 19 rows.

| | rows written, as it was | now | of which the search index |
|---|---|---|---|
| 1,253 rinks | 11,545 | 2,700 | 2,506 |
| 5,000 rinks | 46,000 | 10,200 | 10,000 |
| 20,000 rinks | 204,000 | 40,200 | 40,000 |

The release that shipped this reported **2,525** rows written, with nothing in
the dataset changed since the previous one — so 2,506 of them were the search
index and 19 were `ANALYZE` writing its statistics. That is the floor a release
cannot go below, and it is the same 19-row residual the model left against the
11,545.

The next release separated the model's two terms, which that one could not: it
added 646 rinks and changed nothing else, and reported **8,514** rows written at
1,899 rinks. Take off the rebuild's 2 a rink and `ANALYZE`'s 19 and the 646 new
rinks cost 4,697 — 7.27 each, which is the table row plus its six full index
entries, plus the partial `pickup` index for the 27% of them that have the flag
set. So both terms are confirmed on their own, and a release that changes
nothing still costs what the one before it did.

So what is left is almost entirely the `rink_fts` rebuild, which deletes and
rewrites a row per rink however little changed. That moves the ceiling from about
10,900 rinks to about 50,000, which is past where this is going. Making it
incremental needs FTS5 rowids that come from the name rather than from insert
order, and the note on `SEARCH_REBUILD` in `scripts/seed-sql.mjs` says why.

`updated_at` now means what it says — when that rink last changed — rather than
when the last release ran.

`/v1/rinks?q=` reads an FTS5 index, `rink_fts`, which the seed rebuilds in the
same batch. It replaced `name LIKE '%q%' OR city LIKE '%q%'`, which no index can
satisfy: production read all 521 rows to answer `q=memorial` with 3 of them, and
all 521 to answer `q=zzzz` with none, so at 20,000 rinks every typo would have
cost 20,000 of the 5M rows read a day the free tier allows — about 250 searches.
The index is a standalone one rather than external-content, so it is rebuilt by
`scripts/seed-sql.mjs` instead of kept in step by triggers, and it is built in
name order because the endpoint pages by its rowid. `api/migrations/0006_rink_search.sql`
has the measurements and the reasoning; the trade is that a term now matches the
start of a word and no longer the middle of one.

Browsing by a filter had the same shape of problem one level down. Since
migration 0005 every listing gets `ORDER BY name` from an index, so an
unfiltered page costs the 50 rows it returns. A filtered one did not: a filter
with no index of its own is tested row by row as SQLite walks the name index, so
the rows read are 50 divided by the fraction of rinks that match, and a
selective filter reads the whole table. Production answered `kind=pond` with 35
rinks after reading all 1,211, and `kind=rink&lights=1` with none after reading
all 1,211. `api/migrations/0007_rink_filter_indexes.sql` gives `kind`, `cost`,
`lights` and `pickup` an index each with `name` on the end, so the filter and
the order come out of one index and the query stops at `LIMIT`. It also runs
`ANALYZE`, because with four candidate indexes and no statistics SQLite guesses
which to drive from, and it guessed wrong on every two-filter query measured.
The seed runs `ANALYZE` too — it rewrites the whole table, so statistics from
the last release describe a table that no longer exists.

Two smaller index corrections came out of the same look, in
`api/migrations/0008_rating_flag_indexes.sql`. `rating` and `flag` are both
`PRIMARY KEY (something, device_id)`, which SQLite gives an index of its own, so
the single-column indexes 0001 and 0002 added over `rink_id` and `report_id`
each duplicated a prefix of one. The rating one is now `(rink_id, stars)`, which
makes the aggregate in `getRink` — the app's hottest endpoint — read index
entries and not table rows; the flag one is dropped, because its only read is a
`COUNT(*)` that the primary key's index already covered. Neither is fixing
anything today: production has no ratings or flags, and the numbers are
microseconds. It is in on the same grounds as 0005 and 0007, rows read and write
cost, and because an index that duplicates the primary key is worth not having.

Every write — a condition report, a rating, a flag, a submission, a photo — used
to be three round trips: does the thing exist, has this device spent its hourly
budget, then the write. A D1 round trip from the Worker measures about 40 ms, so
two thirds of each write was the asking. They are one batch now (two for a
photo, because the upload has to happen in the middle of it), 15 round trips
across the five handlers down to six. A batch cannot be abandoned half way, so
instead of deciding between the statements, each one carries the condition that
would have stopped it: the charge only applies where the thing exists, and the
write only where the budget row above it is within the limit. The 404 and the
429 are raised afterwards from what came back, with nothing left to undo. See
`checkChargeWrite` in `src/index.ts`.

## Day to day

```powershell
npm run dev
```

Local dev uses its own SQLite under `.wrangler/`, so set it up once:

```powershell
npm run migrate:local; if ($?) { npm run seed:local }
```

## Migrations

`npm run release` does **not** run them — a schema change should be a decision,
not a side effect of publishing a dataset. So after adding one:

```powershell
npm run migrate:remote
```

`migrations/` is append-only and every statement is `IF NOT EXISTS` or
`IF EXISTS`, so re-running is safe. `wrangler d1 migrations list openice --remote`
says what production actually has. Seeding never drops the `rink` table — it is
an upsert of every rink in the dataset plus a `DELETE` of whatever this run did
not stamp — so indexes survive every release. The delete runs last, and it is
the reason an empty snapshot is refused outright rather than emptying the table.

## Releasing

From the repo root, for a dataset change, a code change or both:

```powershell
npm run release
```

That validates, rebuilds the snapshot, re-seeds D1, publishes the R2 object,
deploys the Worker, and then checks from outside that production's count and
etag match what was just built.

Use it rather than the individual steps. There are four copies of the dataset
and they drift independently:

| Copy | Serves | Refreshed by |
|------|--------|--------------|
| D1 `rink` table | `/v1/rinks` | `npm run seed:remote` |
| R2 `openice-data/snapshot.json` | `/v1/snapshot` | `npm run publish:snapshot` |
| R2 `openice-data/snapshot.packed.json` | `/v1/snapshot?format=packed` | `npm run publish:snapshot` |
| `src/snapshot-meta.json` in the Worker | `/`, `/v1/health`, the 304 | `wrangler deploy` |

The two R2 objects are the same dataset: plain, which is what SPEC §3 promises
and what everyone gets by default, and the app bundle's packing, which the app
asks for because plain costs it 2.3x the parse on every launch after a refresh
and 2.3x the bytes in its cache directory. One `npm run snapshot` writes both, so
they cannot describe different rinks, and `npm run release` verifies both from
outside — a half-succeeded upload would otherwise be invisible, since the app
would download a stale packed body, find it no newer than what it holds, and
discard it in silence.

Every copy also carries a `generated` stamp from the snapshot build, and the app
adopts a snapshot only if that stamp is later than the copy it is already
showing. That is what stops a phone being walked backwards onto a smaller
directory when production is behind the bundle — the drift described next.
`npm run release` checks the stamp from outside along with the count and the etag.

`npm run deploy` does the last two and **not** the first, which is how this went
wrong once already: the hourly builder is deliberately told not to deploy, so it
only commits. The dataset reached 401 rinks while production's D1 still held 95
from an old seed, and `/v1/rinks` quietly served a quarter of the directory.
Nothing was broken, so nothing complained. `npm run release` is the fix, and its
verify step is there to catch the next version of the same mistake.

Order matters inside it: the Worker streams `/v1/snapshot` from R2 and answers
503 if the object is missing, so the objects go up before the deploy.

The dataset is not compiled into the Worker. It used to be, and at 399 rinks it
was 94% of a 450 KB upload — on the way to a national dataset that would have
passed Cloudflare's 3 MB gzipped limit and made every cold start parse the lot.
The Worker now carries `src/snapshot-meta.json` instead: the count, the regions
and the etag, about 400 bytes. So `/` and `/v1/health` still answer without a
round trip, and a conditional request — `If-None-Match` from a general client,
`If-Modified-Since` from our app — is answered 304 without touching R2.

Two buckets, deliberately: `openice-photos` for user photos and `openice-data`
for the dataset. The nightly cron deletes any photo it cannot tie to a visible
condition report, and a shared bucket would mean it deleted the dataset.

## Tests

```powershell
npm test
```

150 tests, run inside workerd with real D1 and R2 bindings rather than stubs
(`@cloudflare/vitest-plugin`). That is deliberate: the two things that have
actually bitten this Worker were SQL that local SQLite accepts and remote D1
rejects, and an R2 object that was not there. A mock has an opinion about
neither.

`npm run release` runs these before it deploys anything.

What they cover, and why those things and not others — each group exists because
something in it broke or could break silently:

| Group | The failure it is there to catch |
|-------|----------------------------------|
| `snapshot` | A deploy with no R2 object behind it (503), the 304 that must not need R2 at all, both conditional forms, and the packed form — including the deploy that has the parameter but not the second object, and that the two forms never share an etag. Cloudflare hands out a *weak* tag once it compresses the body, so comparing against our strong one meant only our own app ever got a 304; and `If-Modified-Since` has to answer 304 when the client is *ahead* of us, which is the case an etag cannot express |
| `rinks` | The SQL distance: true distance, ordering, radius, and the bind order under every filter. And search: that FTS5 syntax typed into a search box is text and not a 500, that the plan takes matches from the index without sorting them, and that the index is numbered in name order — which is what makes paging by rowid the same as paging by name, and the one thing a wrong answer would not show. And the browse filters: that each one comes off its own index rather than a walk of the whole name index, that a two-filter page drives from the more selective side, and that all of them still return the same rinks in the same order — the results are identical with the indexes and without them, so only a test about the plan can tell |
| `moderation` | A flagged report that stays readable, or a hidden report whose photo still serves. A flag refused for budget that hides a report anyway — the worst way to lose that gate, since it hides other people's content on the strength of a request we said no to. And what a photo costs: nothing for bytes we will not take, nothing for somebody else's report, once for the one we stored |
| `writes` | A write with no device id, a rating outside 1–5, a submission under terms we never showed. And what a refusal leaves behind: the check, the charge and the write are one batch, so each statement carries the condition that used to stop it, and a gate that quietly stopped working would leave every other test here passing. A 404 must cost no budget; a 429 must write nothing, including over a rating the device already had |
| `seed` | `scripts/seed-sql.mjs` against real D1: a second run that drops a rink and cascades its reports, the refusal of an empty dataset, the statement that must not grow with the rink count, the search-index rebuild that has to happen after the delete and in name order, the planner statistics, which have to describe the table the seed just wrote rather than the one before it, and the guard that keeps a release from rewriting rinks that have not changed — including the two cases where a careless guard would be wrong rather than merely wasteful, a derived column gone stale under an identical document and an amenity going from unknown to known |
| `sweep` | The nightly orphaned-photo sweep, driven with a page size of 2 so the pagination is real: it used to take one page of the bucket and stop, which from the 1001st photo on left the rest unsweepable |
| `routing` | A wrong method answering 200, and the nightly sweep deleting the dataset |

Storage is shared within a test file — this plugin version has no per-test reset
and silently ignores a request for one — so the tests isolate themselves:
`seedRinks` is idempotent and anything touching the per-hour write budgets uses
a fresh device id, since the budget is keyed by device.

`Env` is generated from `wrangler.jsonc` by `npm run types`; `npm run typecheck`
fails if it has gone stale. Rerun it after changing a binding.

## Endpoints

| Method | Path                       | Notes |
|--------|----------------------------|-------|
| GET    | `/v1/health`               | |
| GET    | `/v1/snapshot`             | whole dataset + `ETag` and `Last-Modified`, streamed from R2. The app bundles its own copy and refreshes from here every few hours under `If-Modified-Since`, so the usual answer is a 304 — including when our copy is the older one. `?format=packed` serves the app's packing from a second object, with its own `ETag`; anything else is a 400 |
| GET    | `/v1/rinks`                | `?near=lat,lon&radius=&region=&kind=&cost=&q=&pickup=1&lights=1&limit=`. `q=` matches whole words by prefix in the name and city, all of them, in any order — except alongside `near=`, where a bounding box has already made a substring scan free |
| GET    | `/v1/rinks/:id`            | rink + recent reports + rating summary |
| GET    | `/v1/rinks/:id/conditions` | |
| POST   | `/v1/rinks/:id/conditions` | file a report |
| POST   | `/v1/rinks/:id/rating`     | 1–5, upserted per device |
| POST   | `/v1/conditions/:id/flag`  | report abuse; 2 flags hides it |
| POST   | `/v1/submissions`          | new rink or correction; never goes live directly |

Writes need an `X-Device-Id` header holding a UUID the client generated. That is
the app's entire notion of identity — no accounts, nothing personal. Writes are
throttled per device per hour (`WRITE_LIMITS` in `src/index.ts`).

## Moderation

Flagged reports land in the `flagged_queue` view:

```powershell
npx wrangler d1 execute openice --remote --command "SELECT * FROM flagged_queue;"
```

To clear a report that was flagged unfairly:

```powershell
npx wrangler d1 execute openice --remote --command "UPDATE condition_report SET hidden = 0 WHERE id = '<id>';"
```

Review this queue. Guideline 1.2 requires that we act on reports, and an
unattended queue is the thing that gets an app pulled.

## Submissions

```powershell
npx wrangler d1 execute openice --remote --command "SELECT id, kind, rink_id, payload, note FROM submission WHERE status = 'pending';"
```

Promote the good ones into the right `scripts/regions/*.mjs` module, run
`npm run validate` and `npm run snapshot` at the root, then re-seed. Mark the row
accepted or rejected so the queue stays honest.
