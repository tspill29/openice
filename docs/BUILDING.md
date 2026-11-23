# Working the queue

This is the procedure for adding rinks. It is written to be followed by a
session that has no memory of the last one — a scheduled run, or a new chat.

Read `AGENTS.md` first. The seven rules there are not negotiable, and the two
that matter most here are: **every rink cites a published source**, and **a
rink that cannot be geocoded is parked, not guessed**.

## Take the lock first

The builder runs hourly and a run can outlast the hour. Two runs in this
repository would both edit `scripts/regions/index.mjs`, `scripts/boxes.mjs` and
the snapshot, then both try to commit, and the loser's work is lost or half
applied.

```powershell
npm run lock -- take
```

**If that exits non-zero, stop.** Another run is working; the next hour picks it
up. Release it when you finish, whatever happened:

```powershell
npm run lock -- drop
```

A lock older than 90 minutes is treated as abandoned and broken automatically,
so a crashed run cannot block the queue forever.

## One run = one state

```powershell
npm run targets
```

It prints progress and the next batch: six places in a single state. One state
per run, because the work is per state — one source hunt, one region module,
one bounding box, one commit.

## The steps

1. **Find the operator's own page** for each place. A parks and recreation
   department, a park district, a town winter-activities page. Those are the
   sources worth having, and they usually list every rink with an address.
   A newspaper round-up is a fallback, not a first choice, and a round-up from
   a prior season is worse than nothing — it dates the whole record.

2. **Read the page.** Do not build records from a search-result summary. The
   summary is somebody else's reading; the rule is that the record cites what
   was actually read.

3. **Write `scripts/regions/us-xx.mjs`.** Copy the shape of `us-nd.mjs`, which
   is the cleanest example. Things that go wrong:
   - `kind` — only say `refrigerated` or `flooded` if the page says so. Most
     pages do not. `unknown` is the honest answer and the app handles it.
   - `cost` — a page with no price is `unknown`, never `free`.
   - `boards` — `full` only where the page calls it a hockey rink.
   - An absent flag means nobody has said. Never fill one in to look complete.

4. **Add the bounding box** to `scripts/boxes.mjs`. The seed refuses to
   geocode a region without one, and the box is what stops a street name in
   one state resolving to the same street in another. This has already happened
   once — see the comment at the top of that file.

5. **Register the region** in `scripts/regions/index.mjs`.

6. **Build and check:**

```powershell
npm run seed us-xx; npm run validate
```

   Read the seed's warnings. "Named a house number and got the whole street
   back" means the coordinate is a street midpoint, which on a long road is
   miles out. Fix it by asking for the venue by name instead.

7. **Rebuild the rest and commit:**

```powershell
npm run snapshot; npm run status-channels
```

   Then commit the region module, the box, the region JSON, the snapshot, the
   status count **and `data/targets.json`** together. That last one is easy to
   miss: `npm run targets` rewrites it at the start of every run, so leaving it
   out means every run ends on a dirty tree and the next one starts on somebody
   else's uncommitted change. `git add -A` from the repository root covers it.

   Committing is where a build run stops. Do not deploy: a run that pushed the
   API every hour would re-seed D1 under live traffic for the sake of one state.
   The rinks you add reach production the next time somebody runs
   `npm run release`, which is also what keeps D1 and the R2 object in step —
   see `api/README.md`. So a long gap between build runs and a release is normal
   and expected; it is only a problem if nobody ever releases.

## When a place has nothing

If you check a place and it has no public outdoor ice, **say so in
`scripts/places.mjs` under `CLOSED`**, with what you checked. Without that the
queue offers the same dead end forever, and the next run wastes the same hour.

A place with rinks you could not finish goes in `PARTIAL` with what is missing.

## What finishing looks like

`npm run targets` reports zero to go. That is not the same as covering every
rink in America — it means every place on the list has been looked at. When
the list itself is exhausted, widen `PLACES`.

## The one thing not to do

Do not import OpenStreetMap in bulk. OSM is ODbL, a share-alike licence: a bulk
extract is a derivative database and would force this dataset off CC BY 4.0,
which cannot easily be undone once other people have contributed. Using OSM to
*find* a candidate and then confirming it against the operator's page is fine —
that is discovery, not a derivative database.
