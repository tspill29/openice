# Working in this repo

Read `docs/SPEC.md` first. It is short and it is the contract.

## The shape of things

- `data/` is the **source of truth** for rinks. `api/`'s D1 table and
  `app/assets/data/rinks.json` are both caches of it. Never edit either by hand.
- Change a rink → edit its module in `scripts/regions/` → `npm run seed`
  (or `npm run seed us-mn` for one region) → `npm run validate` → then
  `npm run release`, which rebuilds the snapshot, re-seeds D1, publishes both R2
  objects — plain and packed — deploys the Worker and checks from outside that
  the four copies agree. Use it rather than the individual steps: they have drifted apart
  before, silently, for days. The hourly builder is deliberately told not to
  deploy, so nothing a builder commits is live until somebody releases.
- A **schema** change is not part of that. Add a file to `api/migrations/` and
  apply it with `api: npm run migrate:remote`. `npm run release` refuses to
  deploy while production is behind, because it did not used to check and
  production spent days missing two migrations: photo lookups scanned the whole
  table and `POST /v1/submissions` answered 500.
- A new state is a new module in `scripts/regions/`, a line in
  `scripts/regions/index.mjs`, and a bounding box in `scripts/boxes.mjs`. The
  seed refuses to geocode a region with no box.
- `npm run validate` must pass. CI should run it on every pull request to `data/`.

## The hourly builder, and the lock

A builder run is working in this repository most of the time. It edits
`scripts/regions/`, `scripts/regions/index.mjs`, `scripts/boxes.mjs`,
`data/rinks/`, the snapshot outputs — and then commits. `scripts/lock.mjs`
exists so two runs cannot do that at once:

```
npm run lock             # free, or who holds it and for how long
npm run lock -- take     # exit 1 if somebody else has it
npm run lock -- drop
```

**Take the lock before a snapshot build, a release, or a commit, and drop it
after.** The commit is the part that is easy to forget. A run in progress leaves
half-written files in the tree, and `git add -A` does not know they are not
yours: on 2026-11-25 a documentation commit swept up a region module the builder
was still writing — 198 lines of it, with the remaining 123 arriving in the
builder's own commit a few minutes later. Nothing broke and the tip was correct,
but one commit in the history contains an incomplete module under a message
about something else.

Rewriting that was not worth it, because the builder had already committed on
top. Which is the real lesson: by the time you notice, the cheap fix is gone.
Either hold the lock, or stage the paths you actually changed instead of `-A`.

If a run is mid-flight and you need the tree, wait for it — a run is minutes,
and the lock goes stale after 90 so a crashed one cannot block you forever.

## Rules that are not style preferences

1. **Every rink cites a source — unless a skater sent it.** No rink enters the
   dataset from memory or from a model's recollection. A `published` rink (the
   default) must cite at least one operator page and the validator enforces it.
   A `contributed` rink came from a real person through the app: it carries
   `provenance: 'contributed'` and `contributed_at`, may have no sources, and
   the app marks it "From a skater" until somebody checks it. That exception
   exists because the rinks nobody has written down — the neighbourhood flood,
   the pond everyone uses — can only arrive that way. It is not a licence to
   invent one: a contributed rink traces to a submission row in D1.
2. **Coordinates are geocoded, never typed.** `scripts/seed.mjs` resolves them
   through Nominatim, bounded to the region's own box, and caches the result. A
   rink that will not geocode goes in `data/rinks/_pending.json`, not in the
   dataset with a guess.
   The bound is not decoration: unbounded, `60 Avondale Lane, Avon, CO` resolved
   to Avon, **Virginia**, and the first cut shipped a ski-village rink 1,500
   miles out. The seed also warns when a query names a house number and gets the
   whole street back — a street midpoint is not a rink. Read those warnings.
3. **An absent flag means unknown, not false.** `pickup: undefined` is "nobody has
   told us". The UI says "Nobody has said". Do not default these to `false` —
   that turns a gap into a claim.
   `cost` and `kind` are required, so they cannot simply be left out: both take
   `unknown` for exactly this reason. Most town rinks publish no price, and most
   plaza rinks never say whether they are chilled or flooded. Use `unknown`, not
   the value you would bet on. The outlook refuses to give an unknown surface a
   confident "no" for the same reason.
4. **A human report outranks the model.** The ice outlook never renders above the
   newest condition report, and the copy says which is which.
5. **The directory works offline.** Anything that makes the rink list, the map or
   a rink page depend on the network is a bug. The bundled snapshot is the floor
   and is never discarded; the app refreshes it from `/v1/snapshot?format=packed`
   on top of that, and every failure on that path is silent by design. Plain is
   what that endpoint serves by default and what SPEC §3 promises an open
   dataset's readers; packed is the app bundle's packing, served from a second R2
   object because the app pays 2.3x the parse and 2.3x the disk to hold plain.
   Both unpack through `rehydrate`, so nothing in the app cares which arrived. A refresh is only
   ever adopted when its `generated` stamp is later than the copy on screen —
   see `app/src/data/dataset.ts` for why ordering by content hash cannot work.
6. **No raw hex outside `src/theme`.**
7. **Moderation is not optional** — see SPEC §4. If you touch condition reports,
   you keep the flag path working.
   Photos ride on reports and are hidden by the same flags. Never make the R2
   bucket public and never hand out a direct bucket URL: `/v1/photos/:key`
   exists so that hiding a report hides its photo, and a public URL would
   outlive the moderation.

## Checks

```powershell
npm run validate
```

```powershell
cd app; npm run typecheck; if ($?) { npm test }
```

```powershell
cd api; npm run typecheck; if ($?) { npm test }
```

## Where things are

| Path                        | What |
|-----------------------------|------|
| `scripts/regions/*.mjs`     | the curated records, one module per region |
| `scripts/records-co.mjs`    | Colorado's records (predates the per-region layout) |
| `scripts/boxes.mjs`         | where each region is, for bounded geocoding |
| `scripts/seed.mjs`          | geocode + emit every `data/rinks/*.json` |
| `api/scripts/seed-sql.mjs`  | the SQL that loads the snapshot into D1, D1's statement and daily-write limits, why an upsert only writes when a column would change, the search-index rebuild and the `ANALYZE` that follows it |
| `api/migrations/`           | the D1 schema, one file per change; 0005 to 0008 carry the query-cost measurements |
| `scripts/validate.mjs`      | schema + the rules a schema can't say |
| `scripts/snapshot.mjs`      | merge regions into the app bundle and the Worker |
| `api/src/index.ts`          | the whole Worker |
| `app/src/data/dataset.ts`   | which copy of the dataset is on screen, and when it changes |
| `docs/BUNDLE.md`            | what the directory costs three ways — in the binary, over the wire, and on the heap — what each projects to at 20,000 rinks, and four measured fixes: three dead ends and one that stopped being one when the code under its measurement changed |
| `app/src/lib/outlook.ts`    | the ice model (pure, tested) |
| `app/src/lib/geo.ts`        | distance, distance order, `anyWithin` and `nearest` — the map's two hot paths live here so they can be tested; both answer a bounded question without measuring or sorting the whole dataset, and `nearest` must agree with a stable sort down to ties |
| `app/src/lib/browse.ts`     | search and filter; the per-keystroke path is deliberately one pass |
| `app/src/theme/index.ts`    | every colour and type style |
