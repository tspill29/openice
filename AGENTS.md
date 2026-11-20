# Working in this repo

Read `docs/SPEC.md` first. It is short and it is the contract.

## The shape of things

- `data/` is the **source of truth** for rinks. `api/`'s D1 table and
  `app/assets/data/rinks.json` are both caches of it. Never edit either by hand.
- Change a rink → edit `scripts/records-co.mjs` (or add a region file) →
  `npm run seed:co` → `npm run validate` → `npm run snapshot` → `api: npm run seed:remote`.
- `npm run validate` must pass. CI should run it on every pull request to `data/`.

## Rules that are not style preferences

1. **Every rink cites a source.** No rink enters the dataset from memory or from
   a model's recollection. `sources[]` is required and the validator enforces it.
2. **Coordinates are geocoded, never typed.** `scripts/seed-co.mjs` resolves them
   through Nominatim and caches the result. A rink that will not geocode goes in
   `data/rinks/_pending.json`, not in the dataset with a guess.
3. **An absent flag means unknown, not false.** `pickup: undefined` is "nobody has
   told us". The UI says "Nobody has said". Do not default these to `false` —
   that turns a gap into a claim.
4. **A human report outranks the model.** The ice outlook never renders above the
   newest condition report, and the copy says which is which.
5. **The directory works offline.** Anything that makes the rink list, the map or
   a rink page depend on the network is a bug.
6. **No raw hex outside `src/theme`.**
7. **Moderation is not optional** — see SPEC §4. If you touch condition reports,
   you keep the flag path working.

## Checks

```powershell
npm run validate
```

```powershell
cd app; npm run typecheck; if ($?) { npm test }
```

```powershell
cd api; npm run typecheck
```

## Where things are

| Path                        | What |
|-----------------------------|------|
| `scripts/records-co.mjs`    | the curated Colorado records |
| `scripts/seed-co.mjs`       | geocode + emit `data/rinks/us-co.json` |
| `scripts/validate.mjs`      | schema + the rules a schema can't say |
| `scripts/snapshot.mjs`      | merge regions into the app bundle and the Worker |
| `api/src/index.ts`          | the whole Worker |
| `app/src/lib/outlook.ts`    | the ice model (pure, tested) |
| `app/src/theme/index.ts`    | every colour and type style |
