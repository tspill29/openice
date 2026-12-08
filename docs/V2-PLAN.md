# Open Ice 2.0: map first

Written 2026-12-02. Trey asked for an interface closer to AllTrails, offline
map downloads, check-ins, sharing, comments, and cost and hours as real fields
instead of prose. The decision was to hold the 1.0 submission and build the
whole list rather than ship the list-first app and follow up.

Build 5 stays in TestFlight, so there is something to skate with meanwhile.
Nothing here changes the dataset's licence, the no-account rule or the no-ads
rule.

## What was asked, against what the app already does

Taking the list item by item, because half of it is already built and saying
otherwise would waste a week.

    Map first            Exists, wrong place. The map is behind a toggle on the
                         Rinks tab. Becomes the opening screen.
    Download option      Dataset: already ships in the bundle, works in
                         airplane mode. Map tiles: not possible today, see
                         "The tile stack".
    Quick add a rink     Exists as an eight-field form reached from More.
                         Needs to be two fields and a dropped pin.
    Update a rink        Missing. Submissions have no notion of an edit.
    Check in             Missing.
    Rate                 Exists: 1-5, one per rink per phone, no text.
    Share                Missing, and it needs a public web page per rink or
                         the link lands nowhere.
    Comments             Half exists. Condition reports carry text and a photo.
                         There is no reply, and ratings carry no text.
    Highlights           Derivable today from fields we already hold.
    Driving directions   Exists as an "Open in Maps" row, buried under
                         "Getting there". Becomes a primary button.
    Cost as a field      enum only (free / fee / membership / unknown).
    Schedule as a field  Prose only, in hours_note.

So the genuinely new work is: the map engine, offline tiles, check-ins,
replies, share pages, rink corrections, and two schema additions.

## What we take from AllTrails, and what we don't

Take: the map owns the screen; a draggable sheet over it lists what is in
view; search and filter chips float on the map; a pin tap raises a peek card;
the full rink page is a push from there. Photo-led cards in the sheet. A
Download control that belongs to an area. Reviews with text and photos sitting
apart from fresh conditions.

Don't take: no accounts, so no profiles, no followers, no leaderboards and no
"completed" state. No paywall, so no gated maps and no upsell. No GPS
recording — nobody wants a track of their laps, and recording would turn a
When-In-Use permission into an Always one.

## The tile stack

This is the part with real risk, so it goes first and it has to be proved
rather than assumed.

react-native-maps cannot do offline. On iOS it draws Apple Maps, and Apple's
own offline maps are not exposed to third-party apps; the library's tile cache
props apply to raster `UrlTile` overlays, not to the base map. So "download
this area" means changing the map engine.

The plan:

    Engine   @maplibre/maplibre-react-native 11.5.1. Needs RN >= 0.80 and
             React >= 19.1 and the New Architecture; this app is RN 0.86.3 and
             React 19.2.3 on Expo SDK 57, so it qualifies. It ships an Expo
             config plugin, does not run in Expo Go, and needs a prebuild. We
             already build with EAS, so that costs nothing.
    Basemap  Protomaps vector tiles, ODbL, OpenStreetMap attribution required.
             We already render attribution for the dataset's sources, so the
             line has a home.
    Hosting  A PMTiles extract of the US and Canada in R2, served as ordinary
             z/x/y tiles by Protomaps' own Cloudflare Worker. R2 has no egress
             fee and Protomaps recommends it.
    Offline  MapLibre's OfflineManager.createPack({ mapStyle, bounds, minZoom,
             maxZoom }), with getPacks, deletePack and a progress listener.
             setTileCountLimit guards against a user downloading a province.

Serving plain tiles through a Worker, rather than pointing the app at a
pmtiles:// URL, is deliberate. Whether MapLibre Native reads PMTiles directly
is unsettled, and offline packs work by walking tile URLs — a single archive
read over range requests is not obviously something the pack downloader can
enumerate. A normal XYZ endpoint is a boring, known quantity on both counts.

Two things fall out of the swap that are worth having anyway. MapLibre
clusters a GeoJSON source natively, which react-native-maps does not, and
1,901 pins need clustering. And the style is ours, so the map can belong to
the app's palette instead of being Apple's daylight grey. Not dark: v1 is
light-only by docs/SPEC.md, and an earlier draft of this plan said dark
because it had not read the theme. `scripts/map-style.mjs` pulls the stock
Protomaps light flavor back towards app/src/theme, whose palette is cold and
low-chroma on purpose so the one warm thing on screen is the ice verdict. The
stock water is #80deea, which is not that.

Size is not a guess any more, because the region came first. A continental box
from -152,37 to -52,65 is 12.8 million tiles at z0-14. A quarter-degree box
around each of the 1,901 rinks is 309,537 — forty times less, since almost all
of that rectangle is ocean, tundra and places nobody is going skating. Call it
1.2 to 3.7 GB at 4-12 KB a tile, which is pennies a month in R2.

What the tile host has to serve, all of it from one Worker on its own
subdomain:

    /{z}/{x}/{y}.mvt           the extract, read out of R2 by range request
    /fonts/{stack}/{range}.pbf Noto Sans Regular, Medium and Italic. Three
                               stacks, and a missing one means no labels.
    /sprites/v4/light          the POI icons, json and png at 1x and 2x
    /style.json                built by scripts/map-style.mjs

The fonts and sprites come from protomaps/basemaps-assets and get copied into
R2 beside the tiles rather than hotlinked: the app has to work offline, and a
GitHub Pages URL is not something to build a product's labels on.

Checked against the real archive rather than assumed. The 2026-12-02 daily
build is 140 GB, PMTiles spec 3, MVT, gzipped, clustered, z0-15, and carries
the nine layers boundaries, buildings, earth, landcover, landuse, places,
pois, roads and water. @protomaps/basemaps 5.7.2 generates 71 style layers
referencing exactly those nine. Range requests against the build server
answer 206, which is what makes cutting an extract possible without
downloading 140 GB.

## Schema v2

Both additions are additive. The API serves older app builds, so nothing is
removed or retyped, and `cost` and `hours_note` stay exactly as they are.

### Cost

The enum stays as the coarse filter; it is the only cost field populated for
all 1,901 rinks. Alongside it:

    prices: [
      { label: "Adult", amount: 6, currency: "USD", unit: "session", ages: "18+" },
      { label: "Youth", amount: 3, currency: "USD", unit: "session" },
      { label: "Skate rental", amount: 5, currency: "USD", unit: "rental" }
    ]

`label` and `amount` and `currency` required, `unit` one of session, hour, day,
season, rental, punch_card, unknown. Currency is required and not defaulted:
two fifths of the dataset is Canadian and "$6" means two different things.

Be honest about the yield. 1,195 rinks are cost unknown, 618 free, 88 fee, and
only 148 carry a cost_note at all. scripts/structure.mjs parses 124 of those
148 into priced rows, 79 of them with every row labelled; the rest name an
amount without saying whose it is. So `prices` lands on about 120 rinks at
first, and most of the field's value is in what it does for new entries and
for the rinks people actually ask about. `cost_note` stays, because "free most
Fridays" is not a number.

The parser is a dry run by default and writes a review file rather than the
dataset. That is not caution for its own sake: the first version read CA$3.75
as $3, because it split clauses on the full stop and the price has one in it.
A wrong price is worse than no price, so a person promotes from the review.

### Hours

The temptation is a weekly open/close grid. The data says no. Of 1,617
hours_notes, 1,169 contain a clock time, but a sample reads like this:

    Flooded once the temperature holds at -10C for a week. First come, first
    served; the city does not book outdoor rinks.

    Spontaneous use 5 am-11 pm when not booked. Rink lights run 4-10 pm daily.

    Closed for maintenance daily 9 pm-8 am, Mon-Fri 3-5 pm and Sat 4:45-6:15 pm.

Those are conditions and carve-outs, not a timetable. A grid would either drop
the qualifier or invent a precision the source does not have. So:

    hours: {
      regular: [ { days: ["mon","tue","wed","thu","fri"], open: "15:30", close: "21:00" } ],
      closures: [ { days: ["mon"], open: "15:00", close: "17:00", reason: "maintenance" } ],
      lights_until: "22:00",
      conditions_permitting: true,
      unposted: false
    }

A window whose `close` is earlier than its `open` runs past midnight.
`conditions_permitting` is the honesty flag: when it is true the app will not
say "Open now", because the hours describe the gate, not the ice. `unposted`
records that a source explicitly declines to publish hours, which is a fact and
not the same as missing. `season` stays as it is. `hours_note` stays and is
always shown — it is the authoritative version.

Measured, not guessed: the parser gets windows out of 1,004 of the 1,617 notes
and is confident about 555 of those. 553 notes are conditions-permitting and
206 say the hours are posted somewhere else. So a bit over half the dataset can
say "closes at 10" without being asked to lie, and the rest keeps its prose.

### Highlights

No new dataset field for the common case. The chips come from what we already
hold: kind, boards, sheets, lights, warming_house, restrooms, skate_rental,
pickup, stick_and_puck, nets, cost. That is a rendering job, not a collection
job across 1,901 rinks. An optional `highlights` array stays available for the
handful where an editor wants to say something the booleans cannot.

## New behaviour and the tables behind it

    Check in     checkins(id, rink_id, device_id, created_at, skated, note).
                 One per rink per device per day. Surfaces as "9 skaters this
                 week" and as a popularity sort. Editorially worthless on
                 purpose; it never touches the dataset.
    Reviews      The ratings table gains text and a photo path, so a rating
                 becomes a review. Fresh conditions stay a separate section —
                 the thing you want before driving out is not last season's
                 star rating.
    Comments     One level of reply on a review or a report. Reuses the
                 existing flag and two-reports-auto-hide machinery; no new
                 moderation model.
    Share        A public HTML page per rink off the API Worker, with Open
                 Graph tags and a photo so it previews in Messages, plus an
                 App Store link and a universal link into the app. This needs
                 associated-domains entitlement work. It also gives the
                 dataset a crawlable surface, which it has never had.
    Corrections  POST /v1/submissions gains rink_id and a kind, so "suggest a
                 fix" lands in the same queue a person already works through.
                 Nothing auto-applies, same as today.

## Order of work

Riskiest first, so a dead end is cheap.

    1  Tile stack      Cut the extract, put it in R2, stand up the Worker,
                       render it in a throwaway screen. Done when the
                       Protomaps style draws Colorado on a device, and an
                       offline pack downloads there. ("Dark" was in this line
                       for a day; the app is light-only in v1.)
    2  Map first       MapLibre swap, bottom sheet, clustering, peek card,
                       search and filter chips on the map, Directions and
                       Share as primary buttons. Tabs become Map, Saved, More.
                       Done when the list/map toggle is gone and nothing
                       regressed.
    3  Offline         Download this area, a Downloads screen with sizes, a
                       size estimate before the tap. Done when the map draws
                       in airplane mode — docs/OFFLINE-TEST.md, still open.
    4  Schema v2       Fields, validator, snapshot bump, API, app rendering,
                       then the backfill: prices on the ~120, hours on the 555
                       the parser is confident about, by hand where it is not.
                       Done: prices on 109, hours on 450, and the 555 figure
                       was the flag's claim, not the prose's — see below.
    5  Social          Check-ins, reviews, replies, share pages, corrections.
                       D1 migrations and the moderation surface.
                       Done: all five, but the moderation surface had to be
                       rebuilt rather than reused — see below.
    6  Submit          Screenshots, the product page, DEVICE-TEST, review
                       notes rewritten for offline maps and the new UGC.
                       Done on this side: the copy, the pass, and three
                       app-side blockers nobody had noticed — see below.
                       The screenshots and the ASC fields need the phone and
                       Trey's account.

Phases 4 and 5 do not depend on 1 through 3 and can move up if the map stalls.

### What phase 1 actually cost, now that it is built

Nothing here needed a turn-back. The extract is 1.618 GB: 309,537 addressed
tiles, which R2 stores as 298,423 entries and 293,904 distinct tile bodies,
because an empty square of Hudson Bay is the same bytes wherever it appears.
Seven minutes and 38 seconds to cut over 8 threads, from OpenStreetMap data
stamped 2026-12-02 04:00Z.

Two things were wrong and only showed up against the live Worker, which is the
argument for checking rather than reasoning about it:

  * `url.pathname` keeps percent-escapes, and MapLibre encodes the fontstack —
    it asks for `/fonts/Noto%20Sans%20Regular/0-255.pbf`. Matching the raw
    pathname against a pattern with a literal space in it 404s every glyph
    range, and a map missing every fontstack has no labels at all. Not a
    fallback font: nothing.
  * The font licence was uploaded but not served, because the read allowlist and
    the write allowlist were written separately and disagreed.

The upload route is a wart worth naming. `wrangler r2 object put` refuses
anything over 300 MiB, and R2's multipart API is S3-only, so the choice was
minting an R2 access key and keeping that secret somewhere or giving the Worker
a secret-gated multipart endpoint of its own. The Worker won: its R2 binding
does multipart natively, and the only new credential can write one bucket.

### What phase 2 actually cost, now that it is built

The swap itself was small. Two things were bigger than the plan allowed for and
both were worth the time:

  * Clustering is what lets the old pin cap go away. The react-native-maps map
    rendered at most 250 of the rinks in frame as native marker views and told
    you to zoom in for the rest. MapLibre draws them as circles in one GL
    layer, so the count stops mattering: every rink in frame is on screen and
    the "zoom in for more" hint is gone with the toggle.
  * The camera reaches 180° the moment you zoom out over the Pacific, even
    though no rink in the dataset is west of -152°. So `src/lib/bounds.ts` is a
    pure module with 23 tests rather than four lines in the component, and
    `withinBounds` compares a wrapped offset rather than two longitudes.
    "Is this rink on screen" is the one question the whole sheet rests on.

`openDirections` moved out of the rink page into `src/lib/links.ts` with
`shareRink`, because the peek card needs both and a URL scheme that is subtly
wrong looks exactly like a tap that did not register. Eight tests on the URLs.

Share ships now with a maps.apple.com pin rather than waiting for phase 5 to
give each rink a page of its own. Trey asked for share, and a link that opens
the right place on any phone is the thing being asked for; phase 5 replaces the
URL and not the text around it.

Still unverified on hardware: this all typechecks and the suite is green at 149
tests, but nothing has drawn on a phone since build 7. docs/BASEMAP-TEST.md is
the phase 1 gate and it is still open.

### What phase 3 actually cost, now that it is built

The offline API did the easy half. `OfflineManager.createPack` takes a style, a
box and a zoom range and gets on with it, and the phase 1 spike had already
proved it works against our Worker. What cost the time was everything the API
does not do.

It will not tell you what a pack weighs before you download it. There is no
estimate call, and the status it reports is of a download already running. So
`app/src/lib/offline.ts` counts the tile pyramid over the box itself and
multiplies by measured per-zoom byte figures — 22 tests, and the count agrees
with the one MapLibre reported on hardware in phase 1: 452 tiles for the spike's
box, which this file arrives at independently.

A pack also remembers almost nothing. Its id, its bounds, and whatever you put
in `metadata` — not its name, not its zoom range, not when it was made. All of
that goes in metadata or it is gone, and metadata crosses the bridge as a JSON
string, so it is read back defensively: a pack made by an older build of the app
is a thing that will be sitting on somebody's phone.

#### The tile compression detour, which did not land

Chasing the size estimate turned up that the Worker serves tiles decompressed.
That looked like a five-fold saving and it is not: MVT is protobuf and already
compact. Measured over 315 tiles around five towns with rinks, stored is 34,055
bytes mean against 48,313 inflated — 1.42x. The 5x the archive's 5.4 KB mean
entry size suggests is an artefact of a region that is mostly ocean and tundra.

Serving the stored bytes was tried twice and reverted twice, and production was
briefly broken by the first attempt:

  * Setting `Content-Encoding: gzip` on an ordinary `Response` does not work in
    a Worker. The runtime strips the header and treats the body as identity
    content, so a client that asks for gzip gets the tile gzipped twice and a
    client that asks for nothing gets gzip bytes labelled as plain MVT.
  * `encodeBody: 'manual'` fixes that and verifies byte-for-byte cold — but
    `caches.default` does not preserve the encoding, so every warm hit serves
    the compressed body with the header gone. Same breakage, cached for a week.

Keeping it would mean re-applying the encoding on the way out of the cache by
hand: a bespoke content-negotiation layer in front of the edge cache, where
every mistake is a blank map on a phone at a rink. Not worth 30% unasked. The
right fix is a Cloudflare Compression Rule on the fjallout.com zone adding this
content type — no code, no cache games — and that is a zone-level change on a
zone carrying other sites, so it is Trey's call. `basemap/README.md` has the
measurements and the two failure modes written down so nobody rediscovers them.

Until then the estimator uses the inflated figures, which makes every size it
quotes about a third too high rather than too low.

#### Still unverified on hardware

The estimator, the pack store, the map control and the Downloads screen all
typecheck and the suite is green at 171 tests. Whether a downloaded area draws
with the radio off is a device question: `docs/OFFLINE-TEST.md` is that pass.

### What phase 4 actually cost, now that it is built

Three of the five parts were already done. The schema had `prices` and `hours`
shaped from the start of the phase; `scripts/validate.mjs` already had the rules
JSON Schema cannot express; and the API needs no change at all, because D1
stores the whole record in a `doc` column and the Worker serves the snapshot as
bytes out of R2. The snapshot needed no format bump either — `scripts/snapshot.mjs`
builds its column list off the data, so a new field packs itself. What was left
was the backfill and the app.

#### The parser proposed; a person decided

`scripts/structure.mjs` reads the prose and writes `data/_structure-review.json`.
Nothing in that file was promoted. Reading all 103 distinct cost notes and all
189 confident hours notes turned up proposals that were wrong rather than rough:
labels like "run", "or" and "but the Metropark gate takes"; "$2 single, $5
family" split into a $2 rental and a $5 admission. So the reviewed answer lives
in `scripts/decisions/`, written by hand against that review, and
`scripts/promote.mjs` puts it on every rink whose note is byte-identical. One
parks department page is the source for a dozen rinks, which is why 90 price
decisions reach 109 rinks and 151 hours decisions reach 450.

Matching on the note rather than on a list of ids is the point: edit the prose
and the decision lapses instead of being carried forward against text nobody
has re-read.

#### The confidence flag was not sound

The plan said "a bit over half the dataset can say 'closes at 10' without being
asked to lie", on the strength of the parser's `hours_confident`. Measured
against the prose, that flag fails in four ways, across roughly a hundred rinks:
it loses the day scoping, it reads a lights notice as hours, it reads the
building's hours as the ice's, and it inverts a closure into an opening. The
worst were not wrong but incomplete — Minnetonka would have told a skater the
rink was shut on Saturday and Sunday. 38 notes were declined for that reason.

Where the prose described something real but not a timetable, the schema's own
vocabulary took it: Saskatoon's and Charlottetown's skating-only windows are
`closures` with `public_skate_only`, a school's weekday use is `closures` with
`booked`, and a lights notice is `lights_until`.

One validator rule loosened, with its reason in the file. "DCR lists skate
rental at $5. It gives no admission price" is a rink whose cost really is
unknown and whose rental really is five dollars; there are 16 of them, so the
cost-enum rule now triggers on a charge to *skate*, not on any price at all.

#### What landed

Prices on 109 rinks, hours on 450, 1,901 rinks still valid, nothing left
undecided among the groups that were reviewed. Pooling the two new fields in the
snapshot took 42 KB back off the bundle (1,009 KB to 967 KB), because 450 rinks
share 151 distinct hours objects. The app renders both beside the prose, which
stays authoritative and is printed first — the rows are a reading of it, and a
reading can be wrong. Nothing computes "open now": `conditions_permitting` is on
the honest majority of these rinks, and a timetable for outdoor ice is the
operator's intent, not a promise. Suite at 202 tests.

Left for a later pass: the 449 rinks whose hours notes the parser is not
confident about. The worklist prints every run of `scripts/promote.mjs`.

### What phase 5 actually cost, now that it is built

All five parts landed. One line of the plan above was wrong, one feature was
dropped on purpose, and the tests for the new endpoints found a bug that had
been answering 500 in production for a fortnight.

#### "No new moderation model" was not available

The plan said replies would reuse "the existing flag and two-reports-auto-hide
machinery; no new moderation model". That machinery was welded to one table:
`flag.report_id` carried a foreign key to `condition_report (id)`, so a flag on
a review or a reply could not be written at all. The choice was three flag
tables with three copies of the auto-hide rule — the rule in this codebase it
would be worst to get subtly different in one place — or one polymorphic
`flag (target_kind, target_id, device_id)`.

Migration 0009 rebuilds it the second way, and the timing is the argument:
production holds no flags and no ratings, so this was the last moment the
rebuild was free. A month of either and it would have been a data migration.

The cost is the foreign key. No SQLite table can reference one of three, so
`flag` and `comment` have no `ON DELETE CASCADE` — which the seed relied on when
it deletes a rink that has left the dataset. A nightly sweep collects the
orphans instead, replies first and flags second in one transaction, so the same
run takes the flags on the replies it just deleted.

#### A check-in is a count, and that is the feature

The plan sketched `checkins(..., note)`. There is no note. A note that is stored
and never shown is content we hold and cannot moderate; a note that is shown is
a second, worse condition report — no ice reading, no crowd, no photo, bolted
onto a tally. Dropping it removes moderation surface and loses nothing the
feature was for: "9 skaters this week" and a popularity order.

#### Two things that would have been quiet disasters

A review needed a surrogate `id`. `rating`'s natural key is
`(rink_id, device_id)`, and a reply or a flag has to name its target in a URL —
which would have published the device id, the only identifier this project
holds, to everyone who reads a rink page.

And `keptPhotoKeys`, which tells the nightly photo sweep what is still
referenced, listed only `condition_report`. A review photo it does not name is
an orphan by the sweep's own rule, so the first cron after release would have
deleted every review photo in the bucket. It is one `UNION` and the comment
above it says why it is there.

#### The new tests found a shipped 500

`str(value, field, { required: true })` checked `required` before trimming, so
`"   "` passed the required test, trimmed to empty, came back null, and the
`!` assertion lied — then NULL hit a NOT NULL column and the Worker answered
500. Confirmed against production: `POST /v1/rinks/:id/conditions` with
`{"ice":"   "}` returned 500, not 400. Every required field in the Worker went
through that helper. Fixed, with a regression test.

#### Sharing gave the dataset its first crawlable surface

`api/src/share.ts` serves an HTML page per rink with Open Graph tags, plus
`/.well-known/apple-app-site-association`, `robots.txt` and a sitemap of every
rink. It publishes the dataset and none of the user-written half — no reviews,
no check-ins, no reports — and it carries the CC BY notice the licence asks for.
It is also the universal link, so `shareMessage` now hands out
`rinks.fjallout.com/r/<id>` instead of an Apple Maps pin: it previews in
Messages, it carries an App Store link, and on a phone with the app it opens the
rink rather than Safari. `config.shareBase` is deliberately not `apiBase`,
because an entitlement cannot be overridden at runtime and a build with a
redirected API would otherwise hand out links that open nothing.

Corrections share `submit.tsx` for the parts that are hard to get right — the
licence grant, the sent state, the failure copy — and not the field list. Making
somebody retype a rink's name, town and province to tell us its lights have gone
is the quickest way to be told nothing at all.

The popularity sort needed a control and the sheet had none, so the line that
already states the order became it. It is plain text until some rink in view has
a check-in, which is also the no-signal case: with the radio off there are no
counts, and an order that reorders nothing reads as broken.

API suite at 197 tests, app at 213. Migration 0009 is applied to the remote D1
and the Worker is deployed. The share page, the association file, robots and a
1,901-rink sitemap all answer from production, and the whitespace 500 now
answers 400 there. The live page is also where the one bug the tests had not
caught turned up: a rink whose only notable fact is being free described itself
as “Flooded outdoor rink in Alamosa, CO. free.”, which is the string Messages
previews and a search result shows. Capitalised, regression-tested, redeployed.

### What phase 6 actually cost, now that it is written

Phase 6 is the only phase that cannot be finished from here. Screenshots need a
6.7" iPhone and there is no simulator on Windows; the app name, the version
string, the EU deselection and the questionnaire are fields in Trey's ASC
account. So what this pass could do was write the paste-ready copy, write the
test pass, and find what in the app itself would have failed review or been
untrue on the product page.

#### Three things in the app that the 1.0 copy had quietly outgrown

The photo permission strings said the library and camera were for "an ice
report". Reviews have carried photos since phase 5, from both sources. Apple
reads that string as the stated reason for the permission, so a review photo was
being taken under a string that did not cover it. Both strings now name the
review.

More's UGC card said condition reports are unchecked and carry a Report control.
True, and no longer the whole list: reviews and replies are unchecked too, and
all three carry the control. That card is the in-app disclosure Guideline 1.2
looks for, so naming one of three was the weakest version of a thing we actually
do well.

The privacy card said the device id goes with "a report or a rating". It now
goes with a check-in, a review and a reply as well, and the map fetches tiles as
you pan — which is a server learning which town somebody looked at. That is
disclosed on the card now, along with the fact that downloading an area stops
it. It is the one genuinely new privacy fact in 2.0 and it was nowhere.

#### The version number

`app.json` carried 1.0.0 through twelve TestFlight builds. It now says 2.0.0.
Nothing has ever been released publicly, so no user is counting from 1; the
testers are the only people with a before and after, and they are who the number
is for. `eas.json` has `appVersionSource: remote`, so EAS owns the build number
and this field is still read from the config — worth a glance on the next
build that the binary says 2.0.0.

#### What the store copy changed, and why

The subtitle spent four of its thirty characters on "ice", which the name
already carries, and Apple indexes name, subtitle and keywords as one pool. It
is now "Pond hockey, skating, offline": four tokens, none repeated, and the
recovered room goes to the feature no other rink app has.

`backyard` left the keyword list. Of 1,901 rinks, 51 are privately maintained
and they are clubs and resorts — a backyard-rink search was a match we cannot
serve. `map` took its place, because the app is now a map, and `odr` as well:
that is what an outdoor rink is called in Canada, and 1,380 of the 1,901 are
Canadian. The description now leads with Canada for the same reason.

#### Two blockers that are not in this repo

The privacy page at `public/openice/privacy.html` in the Website repo is written
for 1.0. It does not mention check-ins, reviews, replies, corrections, offline
packs or the tile server. The App Privacy label has to agree with that page
under Agreement 3.2(e), and the label is right, so the page is the half that is
wrong.

`app/src/app/maplibre-check.tsx` was a hidden route at
`openice:///maplibre-check`, and the review notes say there are no undocumented
screens. The plan was to keep it until Trey had run BASEMAP-TEST.md on a current
build. That turned out to cost a build cycle for no information: every step in
BASEMAP-TEST is now reachable from the shipping app — labels and drawing on
the map screen, the download, the offline read-back and the pack deletion on the
Downloads screen — and those screens are the ones that matter. So it is deleted,
BASEMAP-TEST is marked superseded with a table pointing at what replaced each of
its steps, and build 13 can be the submission candidate rather than a dry run.

#### Build 13 failed on the entitlement, in 101 seconds

Queued from `ea3bb30` as 2.0.0 (13) and errored at the fastlane step:

    Provisioning profile "*[expo] com.fjallout.openice AppStore
    2026-11-21T03:41:05.369Z" doesn't include the Associated Domains
    capability.

Which is the predictable cost of adding `ios.associatedDomains` and not touching
Apple. The entitlement is compiled into the binary; the profile has to be
allowed to carry it, and that profile was cut on 2026-11-21, before the share
work existed. The Bakery app hit the same wall on build 16 on 2026-11-01 with
`applinks:fjallout.com`, so this is the second time and it is worth writing down
properly: adding an associated domain is two changes, one in the app config and
one in Apple's portal, and the second one cannot be done from a build machine.

The fix is a checkbox: Certificates, Identifiers & Profiles > Identifiers >
com.fjallout.openice > Associated Domains > Save. Enabling a capability marks
the existing profiles invalid, and EAS holds an App Store Connect API key — the
build log says it used one — so the next build should regenerate the profile
itself rather than needing an interactive Apple login. If it does not,
`eas credentials` does it, and that one is interactive.

The build itself cost one of the month's iOS builds for no artifact. Worth
checking the entitlement side of the portal before the next config change that
touches capabilities, rather than after.

#### Build 14, with the capability on

Ticking Associated Domains on the App ID in Apple's portal was the whole fix.
Apple warns that it invalidates every profile holding that App ID, which is the
mechanism rather than a side effect: the next `eas build` found the old profile
invalid and cut a new one (portal ID WTRCZ8M583) from the App Store Connect API
key EAS already holds, so the interactive Apple login the Bakery note predicted
was never needed. 2.0.0 (14) built in 6m52s and is uploaded to App Store
Connect. Two of December's iOS builds spent, one of them on the entitlement.

#### A nit, noticed and not fixed

`postCheckin` always sends `skated: true`, so the tally's "N of them on the ice"
clause cannot render from this client. The column is right — a check-in that
found no ice is a real thing to record — but until something sends `false` that
half of the sentence is unreachable. Not a submission blocker.

### Phase 7, which was not in the plan: the people who look after the ice

Asked for after build 14 went up, in two parts: a way for somebody to build or
claim a rink and manage it, and a button interface worth looking at.

#### Two tables, and the split between them is the design

Everything the app held before this was a visitor's word. A report is "I skated
here an hour ago"; a review is "I come here every winter". What the directory
could not carry was the one sentence somebody actually wants before driving out
— the person with the hose says it is open — because that person had no way to
say anything.

`rink_claim` is a request, read by a person and never published. `keeper_post`
is what an approved claim lets somebody do, and it is published as the keeper's
word. Migration 0010.

A claim is tied to the device id, like every other write here, which is weak on
purpose: it is exactly why a person approves it and not code. Pending grants
nothing and the app says so on every screen that can show a pending claim. A
pending claim can be rewritten and overwrites itself; a decided one cannot, and
the `WHERE rink_claim.status = 'pending'` on the upsert is the whole mechanism —
without it an approval could be quietly re-edited into a different claim
afterwards, and a decline could be retried until somebody gave in.

#### A keeper post carries no words, and that is the feature

The obvious shape was a status plus a note, and it is wrong. A keeper's free
text would be the fourth kind of user content in the app and the only one
carrying authority, which breaks the moderation model rather than reusing it:
two flags from two phones auto-hide a report, and that rule is exactly backwards
for a keeper posting "closed, the ice is unsafe". The posts most worth hiding by
accident are the ones that matter most.

So a keeper post is one of five states and nothing else — open, being flooded,
not ready, closed, season over. Nothing to moderate, nothing to flag, no new
moderation model, which is the thing phase 5 learned the hard way.

The keeper who needs a sentence already has two places for one, both already
moderated: a condition report and a reply. So the Worker badges a report written
from an approved keeper's device, and those words arrive with the same authority
through machinery that exists. The badge is a join computed server-side and sent
as a boolean — a report carries a device id and no phone may ever see one.

#### No contact field, which cost something real

A reviewer would obviously like to ask "which rink, exactly?" before handing a
stranger a public rink's status. A field labelled contact or email is Contact
Info under Apple's App Privacy labels, and `openice/privacy.html` says, in those
words: no name, no account, no email. One optional address would make that
sentence false, change the declared label, and need the page and APP-STORE.md
rewritten with it.

It is not there. A claim stands on what it says and on the rink it names, and a
reviewer who cannot tell declines it — cheap, and reversible. The claim screen
says plainly that nobody can write back. The alternative is still available and
is a deliberate decision rather than an oversight: declare Contact Info, update
the privacy page, add the field.

Nothing else here touches the App Privacy label. The claim text is never
published, the keeper post has no text, so the published user content is the
same four kinds 2.0 already declared.

#### What a built rink needed that a found rink did not

A rink that does not exist yet has no id to claim, so the claim travels with the
submission and names it instead; a reviewer who promotes the submission fills in
the rink id and approves the claim in the same sitting. The two land in one batch
under one gate, because a claim naming a submission that was never written is a
claim on nothing, and a built rink whose claim was dropped would make the builder
file it again against an id they have no way to learn.

The built form asks a question the other two do not, and it is required: who is
welcome. It is the one kind of rink in the dataset where the answer might be
"nobody, it's my garden", and publishing it without that would send strangers
down somebody's drive. It asks for no source, because there isn't one and asking
implies the rink does not count without a parks department's blessing.

#### The buttons

One component, four weights, three sizes, and a switch state. What changed that
is not decoration:

The press scales it, 3% on the native driver and sprung back. A flat rectangle
that only changes colour reads as a label that happened to be tappable.

`busy` and `disabled` became the button's job. Every caller had been dimming its
own button with a local `opacity: 0.45` style and swapping the title to
"Sending…", and in `submit.tsx` the dimming and the disabling were set from
conditions that did not quite match — there was a state where it looked dead and
was still pressable. Four copies of that style are gone.

`selected` makes a button a switch, which is what Save and "I was here" always
were: they had been two buttons wearing each other's labels with a glyph
appended, each firing its own haptic from the screen. Now the look, the heavier
knock for turning one ON, and the accessibility state come from the one place.

`Replies` had a second button implementation — a local `Action` with its own
pressed and faded styles, written before the shared button had a size small
enough to sit inside a card. It does now, so there is one implementation again.

The tinted chip colours were raw hex inside `components/ui.tsx`, which the first
line of `theme/index.ts` says they may not be. The tinted button variant needed
the same four pairs, so they are tokens now.

#### Deployed, and checked against production

Migration 0010 applied to the production D1 on 2026-12-07 (nine statements) and
the Worker deployed as version b12e6af9. `wrangler deploy` on its own rather
than `npm run deploy`, which would also have republished the dataset snapshot
to R2 — a different change, and not one that was asked for. `/v1/health` still
answers 1,901 rinks at etag 781cb449802395ab, which is how we know the dataset
was not touched.

Every refusal checked against the live API, none of which writes a row: a
keeper post with no approved claim is 403 and names the reason, a claim on a
rink that does not exist is 404, an unknown role is 400, and
`GET /v1/rinks/:id/claim` answers `{"status":"none"}` under `cache-control:
no-store`.

Then the one path the tests cannot prove, because it is about the deployed
index rather than the code: a claim filed, rewritten with a different role,
approved by hand, a `flooding` state posted, and the rink page read back as a
stranger sees it — one row, rewritten, `{"kept": true, "state": "flooding"}`.
All of it then deleted, and the counts read back at zero. Both review queues
read without error.

#### Not yet done

No build has been cut, and not for want of trying. 2.0.0 (15) was started from
8431fd5 on 2026-12-07 with tests and tsc green, and EAS refused it: the free
plan's **15 iOS builds a month belong to the account, not to this app**, and
December's were gone. Open Ice had used three of them (12, 13, 14) — the rest
went to Anchor, Black Sky and Elk Glade, which build from the same `tspill29`
account. Nothing was consumed and no build number was burned; build 14 is still
the newest. The allowance resets 2027-01-01. Starter at $19/month with $45 of build credit
would have lifted it the same day; Trey chose the reset on 2026-12-08. So 15 is
a January build, and phase 7 is not on anybody's phone before then — the
backend is live and waiting for a client that can speak to it.

Not a way around it: a GitHub Actions macOS runner. One iOS build there costs
about 70% of the month's whole Actions allowance, and when that runs out GitHub
refuses every job in every private repo — which is why those workflows are
switched off across the other projects and this one never had one.

The privacy and support pages are PR #40 on the website repo rather than on
main — that checkout sits on a branch whose own work is already on main as a
squash, so nothing there fast-forwards.

## What would make us turn back

If the MapLibre config plugin will not build on EAS, phase 1 ends and the
answer is react-native-maps for display with no offline tiles, and Trey hears
it straight away rather than at the end.

If the extract is unreasonably large, cut tiles around the rinks instead of
around the countries.

If offline packs turn out to need a Mapbox account to be workable, that is a
paid dependency on a free app and it needs a decision, not a workaround.

## Cost

R2 storage for the tiles is cents a month at this size and the egress is free;
reads are per-request through a Worker, so the bill tracks use rather than the
size of the dataset. Everything else is already paid for. Nothing here
introduces a vendor that could start charging for the app to keep working,
which is why Mapbox is the fallback and not the plan.
