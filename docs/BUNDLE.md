# The bundled dataset

Written 2026-11-25, after a pass over everything else that could be optimised.
The binary size cannot be fixed by making code faster, because it is not a speed
problem — it is a question about what the app promises.

It said "the one cost left" until 2026-11-27, when measuring the same dataset on
the heap found a copy that code could simply stop making. So: the *size* is a
promise question, and the section on the heap below is not. If you are here
looking for what is left to win, start there and not with the tables.

Then on 2026-11-28 one of the four dead ends below stopped being one — not
because anything was re-reasoned, but because the code its measurement rested on
had been rewritten twice since. That is now the most useful thing on this page:
every figure here has a date and a premise, and the premise is the part that
rots.

Open Ice ships the whole directory inside the binary. That is what makes the
app work in a parking lot with no signal on the day it is installed, which is
the second of the five promises in [SPEC.md](SPEC.md) §6. The directory is
growing by design: the builder is aimed at 20,000 rinks and is at 1,899.

Nothing here needs doing today. 621 KB is not a problem. It is written down now
because the decision gets harder the later it is taken, and because three of the
four plausible fixes turn out not to work — which is worth knowing before
somebody spends a weekend on one. The fourth has since been taken.

## What it costs now

Measured on the real dataset, 1,223 rinks, 25 November 2026.

| | on disk after install | zipped for download |
|---|---|---|
| whole bundle, as Metro inlines it | 621 KB | 188 KB |
| list and map fields only | 154 KB | 66 KB |

The bundle is a JSON file imported by `app/src/data/rinks.ts`. Metro turns a
JSON import into a module whose body is that object literal, and Hermes
compiles it to bytecode ahead of time, so what actually ships is bytecode, not
JSON. The packed JSON is 593 KB and its bytecode is 621 KB — a 3% overhead,
which is as good as this is going to get.

The download figure is the bytecode under gzip, as a stand-in for the IPA's own
compression. An iOS app is delivered compressed and expanded on the device, so
the two columns are genuinely different costs: the left one is what a skater's
phone gives up, the right is what they wait for. **Both of those need confirming
against a real build** — no build has been made since this was measured, and the
free iOS build quota resets on 1 December.

## How it scales

Measured on real subsets rather than extrapolated from one point, because gzip
gets better as the corpus grows: 170 bytes a rink gzipped at 150 rinks, 118 at
1,223. The marginal cost of one more rink, taken from the top of that curve, is
450 bytes raw and 102 gzipped.

| rinks | packed JSON | gzipped |
|---|---|---|
| 1,223 (today) | 0.6 MB | 0.1 MB |
| 5,000 | 2.2 MB | 0.5 MB |
| 20,000 | 8.6 MB | 2.0 MB |

So at the size the builder is aimed at: roughly **9 MB of a skater's storage and
2–3 MB of their download**, for a national directory of which they will look at
one county.

### And the bundle is not the only copy

A phone that has refreshed once also holds the cached snapshot. Until
2026-11-28 that was the **plain** form the API serves, not the packed bundle:
1,136 bytes a rink, flat across every subset measured, because nothing in it is
pooled — 1.4 MB then and a projected **22 MB at 20,000 rinks**, the larger half
of everything a refreshed phone held.

It now holds the packed form, because the app asks `/v1/snapshot?format=packed`.
Measured on the 1,899-rink dataset, that is **480 bytes a rink against 1,106**
for plain in the same run; the 1,136 above is an earlier run of plain alone and
agrees with it within 3%.

| at 20,000 rinks | was | now |
|---|---|---|
| bundle, in the binary | ~9 MB | ~9 MB |
| cached snapshot, in the cache directory | ~22 MB | ~8.6 MB |
| **total on a phone that has refreshed** | **~31 MB** | **~18 MB** |

Both "now" figures are projections from a measured ratio, not measurements — see
the note at the end of the dead ends below for why growing the dataset to 20,000
cannot settle this one.

The cache was always handled correctly whatever its size: it lives in the cache
directory precisely so iOS can reclaim it, and `app/src/data/cache.ts` says why.
What changed is the arithmetic on option B below. Against the old 22 MB cache it
cut less of the total than it looked — bundle 9 MB to 2.2 while the cache sat
untouched. Against 8.6 MB it is now the larger half, so B has got **more**
attractive by this fix landing, not less.

A comment in `app/src/data/rinks.ts` said 13.6 MB raw and 2.9 MB gzipped. That
predates the packing work and the name-ordered snapshot; the numbers above
replace it.

## And a third cost: the heap

Added 2026-11-27. Everything above is storage and transfer. A phone also has to
find room for the dataset *as objects*, and iOS ends an app over memory without
asking, so this is a ceiling of its own and this document did not have it.

Measured in node with `--expose-gc`, the real dataset grown by jittering
coordinates, with the browse list up and a location known:

| rinks | the dataset on the heap |
|---|---|
| 1,899 (today) | 2.2 MB |
| 5,000 | 4.0 MB |
| 20,000 | 19.6 MB |

That is three things at once: the packed bundle as Metro inlines it, the
rehydrated `Rink` objects, and the `Searchable` copies the browse list holds.
Splitting the total between them is not well defined, because they share their
strings — but the *marginal* cost of one more full copy is, and it is 8.8 MB at
20,000 rinks.

Which paid for itself immediately: `prepare` was building two of those copies to
return one, because it called `byDistance` to tag distances and then spread
every result again to add `search`. It now does both in one pass, so a location
change allocates 8.8 MB less at 20,000 rinks and runs about a quarter faster.
The reasoning is in `app/src/lib/browse.ts`; `rinks.ts` had recorded the idea
and rejected it on the clock, which was the right call on the clock.

A second one of the same kind, on the launch path: `/v1/snapshot` serves the
plain form, so a launch that adopts a cached snapshot ran it through
`rehydrate`'s version-1 branch — which copied every row to resolve a pool that
is not there. 12.9 ms and 4.3 MB at 20,000 rinks to produce objects identical to
the ones it was handed. It now hands back the rows in a fresh array, which is
0.1 ms.

Two caveats on the table above. These are V8's numbers, and Hermes keeps
constant strings in the bytecode's own string table, so the bundle's share of it
is probably smaller on a device — the structure still has to be built, the
characters may not be. And as with everything else here, **none of it has run on
real hardware**; the memory profile from a real build is the number that counts.

## Where the weight is

Not where you would guess. The fields the browse list and the map need — id,
name, city, region, coordinates, kind, cost, and the yes/no amenities — are a
quarter of it. The rest is prose that only the detail screen shows, one rink at
a time.

| | raw | gzipped |
|---|---|---|
| whole bundle | 593 KB | 141 KB |
| list and map fields | 227 KB | 44 KB |
| detail-only fields | 408 KB | 109 KB |

The detail-only half is **77% of the gzipped bundle**. `notes` alone is 22% of
it, and `hours_note` another 10%. (The two halves add up to more than the whole
because each carries `id` and its own column list and string pool.)

## Four fixes that were measured, three of which do not work

Each of these was measured, not reasoned about. The fourth stopped being a
dead end when the code underneath it changed, which is the more useful lesson:
a measurement is only as good as the premises it was taken under, and nothing
in a repository tells you when one of those has moved.

**Ship it as a string and `JSON.parse` at runtime.** The intuition is that a
string is cheaper than an object literal. It is the opposite: the same data as
one string compiles to **1,197 KB of bytecode against 621 KB**, nearly double,
because the accented names force Hermes to store it as UTF-16. It would also
move a 43 ms parse onto the launch path. Dead end in both directions.

**Split the bundle in two and parse the detail half lazily.** Both halves still
ship in the binary, so this saves **zero bytes** — it only defers the parse. At
20,000 rinks that is about 21 ms of launch, against a second format to maintain
in the packer, the unpacker and the cache. Not worth it.

**Drop the fields nothing reads.** `timezone` and `nets` are genuinely unread by
the app. Together they are **0.5 KB gzipped of 140**. (`country` looks unread
and is not — `regionSummary` builds its region codes from it.)

**Serve the packed form from the API so refreshes are cheaper.** — **taken
2026-11-28, after being a dead end for a week.** Asked as a transfer-time
question it really is one: compressed, the plain and packed forms are 106 KB
against 104 KB over the wire, so the whole saving is about 3 ms on a background
refresh. A companion finding said caching the packed form made a launch *worse*,
270 ms against 248 at 20,000 — and then added, in its own words, "both before
the unpack was rewritten".

It was rewritten twice: once around a single object shape, and once when the
version-1 path stopped copying rows it has nothing to resolve. The work that
used to pay for the bigger parse was gone, and nothing went back to look.

Re-measured on the real 1,899-rink dataset, parse plus unpack is 10.9 ms for the
plain form against 4.6 ms for the packed one, about 2.3× either way, and the same
2.3× on disk: 1,106 bytes a rink against 480. Projecting at the measured ratio,
20,000 rinks is roughly 50 ms against roughly 120, and a cache file of 8.6 MB
against 21.

So it cuts the larger half of the ~31 MB a refreshed phone held *and* makes every
launch after the first refresh faster — the two things this document names as the
ones to watch — while giving up no promise. It is live as a second R2 object
behind `?format=packed`, built by the same `npm run snapshot`, with plain staying
what [SPEC.md](SPEC.md) §3 promises so that anyone reusing the open dataset still
does not have to know the packing. The app asks for packed; everyone else gets
plain, including an older build of our own app, because an unknown query string
is ignored.

One caveat on the method, because it nearly went the other way. A grown dataset
cannot settle this: duplicated rinks share pooled strings, so growth flatters the
packed form — growing this one to 20,000 reported a 3.85× size ratio where the
real dataset gives 2.30. The headline figures above are the real dataset's, and
every 20,000 figure here is a projection from its ratio.

## The options that are real

### A. Do nothing

Ship the whole directory, accept ~9 MB at 20,000 rinks.

Honest case for it: 9 MB is not a lot for an app in 2026, the offline promise
stays absolute, and no code changes. Many apps ship more than that in fonts.

Against: it grows without a ceiling. 20,000 is the current aim, not a limit, and
Canada has already been added since this was written. The first time somebody
declines to install over storage, this becomes urgent rather than theoretical.

### B. Bundle the list, fetch the detail

Ship the list and map fields only — 154 KB of bytecode today, projected ~2.2 MB
at 20,000. The detail text comes from the cached or fetched snapshot, which the
app already holds and already refreshes.

What it costs: a rink opened before the first successful refresh shows its name,
location and amenities but not its notes or hours. That is a real weakening of
the offline promise, and it falls hardest on exactly the case the promise is
for — installed in a parking lot with no signal.

Mitigation worth considering: the detail screen already handles a missing
outlook and missing reports gracefully. It would need to handle missing prose
the same way, saying plainly that the full description arrives with the next
update rather than showing an empty panel.

### C. Bundle a region, fetch the rest

Ship the states and provinces nearest where the app was installed, or a small
starter set, and fetch the rest on first run. Full detail offline for where the
skater actually is; nothing at all for where they are not.

What it costs: the hardest one to get right. "Nearest where it was installed"
is not known at build time, so it means either per-region builds — which the
App Store does not make convenient — or a first-run download that defeats the
point. A fixed starter set means choosing whose rinks matter, which is a product
decision with no good answer.

Probably the wrong shape for this app, but recorded because it is the obvious
suggestion and the reason against it is not obvious.

### D. Move the bundle out of the JS bundle

Ship the JSON as a real asset file rather than an `import`, and read it at
runtime. Binary cost is about the same (602 KB of JSON against 621 KB of
bytecode) and it saves nothing by itself.

What it buys is different: a launch that goes on to adopt a newer cached
snapshot could skip reading the bundle **entirely**, which is 67 ms at 20,000
rinks. The obstacle is the one already written down in
`app/src/data/dataset.ts` — the first render needs a dataset synchronously,
before an async file read can finish, so it needs `File.textSync()` at module
init or the splash held until the read resolves. Either puts the cache's own
read in front of first paint instead of behind it.

That is a trade between a slower launch and a freeze mid-scroll, not a saving.
It is also the only option here that is purely internal: it changes no promise
and no data format.

## What I would do

**A until there is a reason, then B — and watch the cache, not just the bundle.**

Amended 2026-11-28: the packed cache is **done**, and it was never an A-or-B
question — it cut the cache roughly in half and made a launch after a refresh
roughly twice as fast without giving up anything. What is left on this page is
the A-or-B decision, unchanged in shape and with one number moved: the bundle is
now the larger half of what a refreshed phone holds, not the smaller.

Nothing is hurting, and B gives up something real — full detail offline on
install day — to solve a problem the app does not have yet. Taking that now
would be paying a promise for a number.

The trigger to watch is not the rink count but the install size on a real build.
When the binary passes something a skater would notice — and 20,000 rinks is
where the projection says that happens — B is the one to take, because it cuts
three quarters of the weight for a degradation that only applies before the
first refresh, and the refresh machinery is already built and tested.

C is the wrong shape. D is worth doing on its own merits whenever the launch
profile from a real device says the bundle read is hurting, and it does not
compete with B — they would compose.

If what a skater complains about is storage rather than install size, that used
to point somewhere else — the cache was 22 MB of the 31, and halving it cost
nothing in promises. That lever has been pulled. What is left of a storage
complaint is ~9 MB of bundle and ~8.6 MB of cache, and the bundle is the half
with a real fix: B. So storage and install size now point at the same answer,
which they did not before.

## Before deciding

Two things in this document are projections rather than measurements, and both
want a real build to settle:

1. **Install size and download size on device.** Everything above is hermesc on
   a desktop and gzip as a stand-in for the IPA. The App Store's own packaging
   is the number that matters.
2. **Whether the bundle read is actually visible at launch.** The 67 ms is
   desktop V8. A phone is 3–5× slower, which would make it 200–350 ms — or
   Hermes may load bytecode faster than V8 parses source, and it may be less.
   None of this session's app work has run on real hardware.
3. **The memory profile, and the packed cache's two ratios.** The heap figures
   are V8's, and Hermes keeps constant strings in its bytecode string table, so
   V8 overstates the bundle's share. The packed cache's 2.3× parse and 2.3× disk
   are desktop V8 on a warm file; on a phone the parse is Hermes's and the file
   comes off flash. Every 20,000-rink figure for it is a projection from the
   1,899-rink ratio, deliberately, because a grown dataset flatters it.

The iOS build quota resets 1 December 2026. All of these are one TestFlight
build away.
