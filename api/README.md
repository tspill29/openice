# Open Ice API

Cloudflare Worker + D1 behind `rinks.fjallout.com`.

The `rink` table is a **cache** of `data/rinks/*.json`. The file is the source of
truth; `npm run seed:*` rebuilds the table from it. Condition reports, ratings,
flags and submissions originate here and exist nowhere else.

## First-time setup

```powershell
npm install
```

```powershell
npx wrangler d1 create openice
```

Put the id it prints into `wrangler.jsonc` → `d1_databases[0].database_id`,
replacing `REPLACE_WITH_D1_ID`. Then:

```powershell
npm run migrate:remote
```

```powershell
npm run seed:remote
```

```powershell
npm run deploy
```

`rinks.fjallout.com` needs a DNS record on the Fjallout zone before the custom
route resolves; until then the `workers.dev` URL works and is what the app
points at.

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
npm run snapshot; if ($?) { cd api; npm run seed:remote }
```

## Endpoints

| Method | Path                       | Notes |
|--------|----------------------------|-------|
| GET    | `/v1/health`               | |
| GET    | `/v1/snapshot`             | whole dataset + `ETag`; what the app caches |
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

Promote the good ones into `scripts/records-co.mjs` (or a new region file), run
`npm run validate` and `npm run snapshot` at the root, then re-seed. Mark the row
accepted or rejected so the queue stays honest.
