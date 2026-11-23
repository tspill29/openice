# Working in this repo

Read `docs/SPEC.md` first. It is short and it is the contract.

## The shape of things

- `data/` is the **source of truth** for rinks. `api/`'s D1 table and
  `app/assets/data/rinks.json` are both caches of it. Never edit either by hand.
- Change a rink → edit its module in `scripts/regions/` → `npm run seed`
  (or `npm run seed us-mn` for one region) → `npm run validate` →
  `npm run snapshot` → `api: npm run seed:remote` → `api: npm run deploy`.
  The Worker carries the snapshot in its own source, so a dataset change is not
  live until the Worker is redeployed.
- A new state is a new module in `scripts/regions/`, a line in
  `scripts/regions/index.mjs`, and a bounding box in `scripts/boxes.mjs`. The
  seed refuses to geocode a region with no box.
- `npm run validate` must pass. CI should run it on every pull request to `data/`.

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
   a rink page depend on the network is a bug.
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
| `scripts/validate.mjs`      | schema + the rules a schema can't say |
| `scripts/snapshot.mjs`      | merge regions into the app bundle and the Worker |
| `api/src/index.ts`          | the whole Worker |
| `app/src/lib/outlook.ts`    | the ice model (pure, tested) |
| `app/src/theme/index.ts`    | every colour and type style |
