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
  Both migrations applied.

So first-time setup is only:

```powershell
npm install
```

Remote D1 refuses `BEGIN TRANSACTION` and `COMMIT`, which is why `scripts/seed.mjs`
emits neither — a file given to `d1 execute` is applied as one atomic batch anyway.
Local SQLite accepts them, so this is a difference only the remote run shows.

## Day to day

```powershell
npm run dev
```

Local dev uses its own SQLite under `.wrangler/`, so set it up once:

```powershell
npm run migrate:local; if ($?) { npm run seed:local }
```

After any dataset change, from the repo root:

```powershell
npm run snapshot; if ($?) { cd api; npm run seed:remote; if ($?) { npm run publish:snapshot } }
```

`seed:remote` refreshes the D1 cache that `/v1/rinks` queries;
`publish:snapshot` uploads the file that `/v1/snapshot` serves. They are two
different copies of the same data and both need doing.

## Deploying

```powershell
npm run deploy
```

That uploads `snapshot.dist.json` to the `openice-data` bucket **and then**
deploys, in that order. The order matters: the Worker streams `/v1/snapshot`
from R2 and answers 503 if the object is not there, so uploading second would
leave a window where the endpoint is broken.

The dataset is not compiled into the Worker. It used to be, and at 399 rinks it
was 94% of a 450 KB upload — on the way to a national dataset that would have
passed Cloudflare's 3 MB gzipped limit and made every cold start parse the lot.
The Worker now carries `src/snapshot-meta.json` instead: the count, the regions
and the etag, about 400 bytes. So `/` and `/v1/health` still answer without a
round trip, and a conditional request with a matching `If-None-Match` is
answered 304 without touching R2.

Two buckets, deliberately: `openice-photos` for user photos and `openice-data`
for the dataset. The nightly cron deletes any photo it cannot tie to a visible
condition report, and a shared bucket would mean it deleted the dataset.

## Endpoints

| Method | Path                       | Notes |
|--------|----------------------------|-------|
| GET    | `/v1/health`               | |
| GET    | `/v1/snapshot`             | whole dataset + `ETag`, streamed from R2; what the app caches |
| GET    | `/v1/rinks`                | `?near=lat,lon&radius=&region=&kind=&cost=&q=&pickup=1&lights=1&limit=` |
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
