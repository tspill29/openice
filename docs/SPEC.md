# Open Ice — spec

Decided 2026-11-20. Outdoor hockey rink directory. Public product, iOS first.

- **Bundle id** `com.fjallout.openice` · **slug** `openice` · **scheme** `openice`
- **API** `https://rinks.fjallout.com` (Worker + D1), workers.dev fallback for builds
- **Dataset** `data/rinks/*.json`, CC BY 4.0, open to pull requests

## 1. What v1 is

The directory, done properly. A skater opens the app cold, standing in a parking
lot with one bar of signal, and answers: *is there ice near me, and is it worth
lacing up?*

| v1 (this milestone)                               | v2 (specced, not built)        |
|---------------------------------------------------|--------------------------------|
| Browse / search / filter rinks                    | Pickup + league organizing     |
| Map, nearby, rink detail                          | Backyard rink build planner    |
| Ice outlook per rink from weather                 | Accounts, follows, notifications |
| Crowd-sourced condition reports + ratings         | Photo uploads to R2            |
| Submit a rink / propose a correction              | Android                        |
| Saved rinks, offline snapshot                     |                                |

The three tabs: **Map**, **Saved**, **More**.

Map is the opening screen. The map fills it and a bottom sheet over it lists
whatever is in frame, closest first; the search box and the filter chips float
on the map and drive both at once.

This was Rinks until 2.0 — a list with the map behind a List / Map toggle. The
toggle existed because the two were separate tabs for a while and a filter set
in one did nothing in the other; making the list the sheet on the map solves
that the same way and stops the app opening on a column of names. See
docs/V2-PLAN.md.

Cards are shaped the way the trail apps shape theirs — artwork, name, place,
then one row of the numbers that decide whether you get in the car. No rink has
a photograph yet, so each card draws a scene instead, picked from the rink's id
so a rink always looks like itself and shaped by whether it has boards. A real
photo replaces the drawing the moment one exists.
Conditions are not a tab — they belong to a rink, so they live in rink detail.

## 2. Data model

### 2.1 `rink` — the dataset (file-backed, reviewed)

| Field            | Type                                                        | Notes |
|------------------|-------------------------------------------------------------|-------|
| `id`             | slug `us-co-colorado-springs-memorial-park`                 | stable forever; never reuse |
| `name`           | string                                                      | as signed at the rink |
| `kind`           | `refrigerated` \| `flooded` \| `natural` \| `pond` \| `lake` \| `unknown` | how the ice gets made |
| `lat` `lon`      | number                                                      | 5 decimals, the ice itself not the parking lot |
| `address`        | string?                                                     | |
| `city` `region` `country` | string                                             | `region` = state/province code |
| `timezone`       | IANA                                                        | |
| `elevation_ft`   | number?                                                     | matters for freeze modelling |
| `sheets`         | integer                                                     | number of sheets of ice, ≥1 |
| `size_ft`        | `{ length, width }`?                                        | |
| `boards`         | `none` \| `low` \| `full`                                   | |
| `nets`           | boolean?                                                    | |
| `lights`         | boolean?                                                    | night skating |
| `warming_house`  | boolean?                                                    | |
| `restrooms`      | boolean?                                                    | |
| `skate_rental`   | boolean?                                                    | |
| `cost`           | `free` \| `fee` \| `membership` \| `unknown`                 | |
| `cost_note`      | string?                                                     | |
| `pickup`         | boolean?                                                    | pickup hockey normal here |
| `stick_and_puck` | boolean?                                                    | sticks allowed at all (many city rinks ban them) |
| `season`         | `{ opens: "MM-DD", closes: "MM-DD" }`?                      | typical, not promised |
| `hours_note`     | string?                                                     | |
| `maintainer`     | `city` \| `county` \| `district` \| `volunteer` \| `private` \| `resort` \| `none` | who floods it |
| `phone` `url`    | string?                                                     | |
| `notes`          | string?                                                     | one or two sentences, plain |
| `photos`         | `[{ url, credit, caption? }]`                               | credit is required |
| `sources`        | `[{ name, url, retrieved: "YYYY-MM-DD" }]`                  | ≥1 required; this is how the dataset stays honest |
| `status`         | `active` \| `seasonal` \| `closed` \| `unverified`           | |
| `verified_at`    | `YYYY-MM-DD`?                                               | last time a human confirmed it |

### 2.2 Live tables (D1 only)

- `condition_report` — `rink_id`, `created_at`, `device_id`, `ice` (`great|good|fair|rough|unskateable|no_ice`), `crowd` (`empty|light|busy|packed`), `cleared`, `note`, `photo_url?`, `hidden`
- `rating` — a review: `id`, `rink_id`, `device_id`, `stars` 1–5, `review?`, `photo_url?`, `hidden`; one per device per rink, and re-rating keeps the `id` so replies survive a rewrite
- `checkin` — `rink_id`, `device_id`, `day`, `skated?`; one per device per rink per day, keyed on the day the **client** says it is. A tally and nothing else: no text, so nothing to moderate
- `comment` — one level of reply: `id`, `target_kind` (`report|review`), `target_id`, `device_id`, `body`, `hidden`. Never a reply to a reply
- `flag` — `target_kind` (`report|review|comment`), `target_id`, `device_id`, `reason?`. One flag per device per thing; two hides it
- `submission` — a proposed new rink or a correction: `kind` (`new|edit`), `rink_id?`, `payload` JSON, `status` (`pending|accepted|rejected`), `device_id`, `created_at`
- `rink` — mirror of the dataset, seeded by `npm run seed`. Never hand-edited.

`flag` and `comment` name their target across three tables, so neither can have
a foreign key, and a nightly sweep clears rows whose target the seed deleted.

A `device_id` is a random UUID in `expo-secure-store`. No accounts in v1, so no
email, no name, nothing that identifies a person.

### 2.3 Ice outlook (computed, not stored)

Per rink, from Open-Meteo for its lat/lon/elevation — no key, free, generous.
Report, honestly and with its reasoning shown:

- **freeze hours** below 25 °F in the last 72 h (a flood needs a solid night)
- **thaw exposure** hours above 34 °F in the last 48 h
- **snow** since the last hard freeze
- **wind + sun** the next 24 h
- a verdict: `likely good` / `maybe` / `probably not` / `no ice yet` / `off season`

Refrigerated rinks skip the freeze model and only warn about snow and rain.
The verdict is always shown next to "last report: 2 h ago" from a human — a
human beats the model, and the UI says so.

## 3. API

Base `https://rinks.fjallout.com/v1`. No auth in v1; writes are rate-limited per
device and per IP, and every write lands as reviewable data, never straight live.

| Method | Path                        | Does |
|--------|-----------------------------|------|
| GET    | `/rinks`                    | list; `?near=lat,lon&radius=mi&region=&kind=&q=&limit=`. `q=` is a whole-word prefix search over name and city, from an FTS5 index |
| GET    | `/rinks/:id`               | one rink, with recent reports + rating summary |
| GET    | `/rinks/:id/conditions`    | reports, newest first |
| POST   | `/rinks/:id/conditions`    | file a report |
| POST   | `/rinks/:id/rating`        | rate or review (upsert by device); answers with the review's `id` |
| GET    | `/rinks/:id/reviews`       | reviews with words or a photo, newest first, plus their replies. Bare stars stay in the average and out of the list |
| POST   | `/rinks/:id/checkin`       | "I was here" — body `{ day, skated? }`, one per device per day |
| GET    | `/checkins`                 | `{ rink_id: count }` over the last `?days=` (1–30, default 7), for the popularity sort. Counts only; the client already has the rinks |
| POST   | `/conditions/:id/photo`     | attach a JPEG to your own report, once |
| POST   | `/reviews/:id/photo`        | the same, for your own review |
| POST   | `/conditions/:id/comments`  | reply to a report |
| POST   | `/reviews/:id/comments`     | reply to a review |
| POST   | `/conditions/:id/flag`      | report a report |
| POST   | `/reviews/:id/flag`         | report a review |
| POST   | `/comments/:id/flag`        | report a reply |
| GET    | `/photos/:key`              | serve a photo, only while the report or review it belongs to is visible |
| POST   | `/submissions`              | new rink or correction — a correction is `kind: 'edit'` with a `rink_id`, which is the same queue and the same review |
| GET    | `/snapshot`                 | whole dataset, plain, `ETag` — streamed from R2, not compiled into the Worker. What the app refreshes itself from. `?format=packed` for the app's own packing; see below |
| GET    | `/health`                   | |

**`/snapshot` is plain by default, and that is a promise.** The dataset is open,
so the default form is ordinary objects with their field names on them: nobody
reusing it should have to know how we pack anything. `?format=packed` serves the
same dataset in the form the app bundle uses — repeated values pooled, rinks as
rows against a shared column list — because the app is the one client that
already knows that scheme and it pays for plain twice over: 2.3x the parse on
every launch after a refresh, and 2.3x the bytes in the phone's cache directory.
Two R2 objects out of one `npm run snapshot`, so they cannot disagree, each with
its own `ETag`. Any other `format` is a 400 rather than a quiet fall back, and an
unknown query string is ignored — which is what lets a new app talk to an old
Worker. `packed` is ours and may change shape with the app; `plain` may not.

## 4. Moderation, and why it is in v1

Condition reports carry a free-text note and, since photos shipped, an image.
That makes Open Ice an app with user content. App Review guideline 1.2 then
applies, and it is not optional:

| Apple asks for        | What we do                                                      |
|-----------------------|-----------------------------------------------------------------|
| Filter objectionable content | Every report has a **Report** control on the report itself |
| A way to report it    | `POST /v1/conditions/:id/flag`, one flag per device              |
| Act on what's reported| 2 flags hides the report from everyone, immediately — **and its photo with it** |
| Block abusive users   | No accounts to block; the per-device write throttle is the substitute, and the trade is written down here |
| A published contact   | `config.contactEmail`, shown in More and mailto-linked           |

The review queue is the `flagged_queue` view in D1 — hidden reports with their
flag counts, newest first. Hiding first and reviewing after is the right way
round for a one-line note about ice: a wrongly hidden report costs nobody
anything, and an abusive one left up costs the app.

**Photos are served by the Worker, never straight from R2, and the bucket has no
public access.** `GET /v1/photos/:key` looks the report up by its path and
refuses once that report is hidden. A public bucket URL would keep working after
a flag hid the report, which would make the moderation a lie; the five-minute
cache header bounds the same problem at the CDN. A hidden report keeps its photo
in the bucket so a reviewer can see what was reported — only a photo whose
report no longer exists is swept, nightly.

The photo is shrunk to 1600 px and re-encoded as JPEG **on the phone** before
upload, which also drops the EXIF block — the camera's GPS fix and timestamp do
not travel with the picture. The Worker checks the magic bytes rather than the
`content-type` header, caps the body at 5 MB, and only the device that wrote the
report may attach to it, once.

### Contributions

A skater can send a rink or a correction. That goes to `submission` in D1 as
`pending`, and `npm run submissions` is the review queue — list, accept, reject.
Accepting marks the row; it does not put a rink on the map, because the dataset
is files in git. Write the record, seed, validate, then mark it accepted, in
that order, so the queue never claims something is live that is not.

Every submission carries the version of `data/CONTRIBUTOR-TERMS.md` it was made
under, and the Worker refuses one that does not: the terms are the CC BY grant
that makes publishing the contribution lawful, and an unlicensed row is one we
could never use. A row with no version predates the terms and must not be
published — `npm run submissions` shouts about those.

**Open before submission:** nothing on the moderation side — `openice@fjallout.com`
went live on 2026-11-20 as a Zoho alias on the `trey@fjallout.com` mailbox, so the
published contact reaches a read inbox. Outstanding from the account checklist: the Paid Apps Agreement
is unsigned (fine — v1 is free, no IAP) and EU trader status is undeclared, so
v1 ships outside the EU.

## 5. Build notes

- **Brand art is the Fjallout livestock brand on ice.** The mark is "F Hanging
  J", traced from the filed Colorado brand application, burned into a disc of
  ice with a red centre line running out behind it. Masters are the SVGs in
  `app/assets/brand/`; `npm run art` rasterises them to the PNGs `app.json`
  points at. Never edit a generated PNG, and never redraw the brand paths — the
  shape is a filed design. See `app/assets/brand/README.md`.
- **Light-only.** Dark mode is v2. For a night-skating app it is a real gap, and
  the tokens in `src/theme` are already structured to take a second set.
- **The outlook runs on the phone**, not in the Worker — one less thing to cache
  and it keeps working off the bundled dataset. It asks Open-Meteo in **UTC**,
  never `timezone=auto`: those stamps carry no offset, and parsing them as device
  time mis-counts every window when the phone and the rink are in different
  zones.

## 6. Non-negotiables

1. **Every rink cites a source.** No rink enters the dataset from memory.
2. **Offline works, and does not stand still.** The snapshot ships in the
   build, so a rink detail page renders with no network on the day the app is
   installed — that copy is the floor and is never discarded. It also refreshes:
   the app asks `GET /v1/snapshot?format=packed` every few hours under
   `If-Modified-Since`, carrying the `generated` stamp of the copy on screen,
   and adopts an answer only if its own stamp is later. Ordering by the stamp and not by "newest
   download" is the point: production is seeded by `npm run release` while the
   hourly builder only commits, so production has sat behind the bundle for
   days, and adopting it would have deleted rinks off a skater's map. A fetched
   copy lives in the cache directory, so losing it costs nothing. See
   `app/src/data/dataset.ts`.
3. **No alcohol in media** (Fjallout house rule, applies here too).
4. **No accounts, no personal data, in v1.** `device_id` only.
5. **The model never outranks a person.** A human report always displays above
   the computed outlook.
6. Photos need a credit line or they don't ship.
