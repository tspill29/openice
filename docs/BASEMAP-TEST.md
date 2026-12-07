# Phase 1 gate: does the basemap work on a phone? — SUPERSEDED

**Do not run this. Kept as the record of what phase 1 had to prove.**

The screen it drives, `app/src/app/maplibre-check.tsx`, was deleted on
2026-12-07 so that build 13 could be the submission candidate: the review
notes promise the app has no undocumented screens, and that route was one.

Everything below is now reachable from the shipping app, which is the better
test anyway — it exercises the screen people actually use:

    Does it draw, with labels      DEVICE-TEST.md section 4
    Does an area download          OFFLINE-TEST.md sections 1 and 2
    Does it read back offline      OFFLINE-TEST.md section 3
    Deleting a pack                OFFLINE-TEST.md section 4

The one thing the spike had that the app does not is a raw log of the
`OfflineManager` calls. If a pack ever misbehaves in a way the Downloads
screen cannot explain, the screen is in git history at the commit before this
line was written.

Everything in `basemap/` is verified from this desk — 20 automated checks, and
tiles at 40 of 1,901 rinks across every region file. None of that proves the one
thing phase 1 is actually for: that MapLibre draws our tiles on an iPhone and
that its offline downloader can pull an area off our Worker and read it back
with the radio off.

That is what this pass is. It is short, and it is the last thing standing
between here and phase 2 (the map-first rebuild).

Needs build 7 or later. Build 6 pointed at `demotiles.maplibre.org` and cannot
test any of this.

## Getting to the screen

`app/src/app/maplibre-check.tsx` is deliberately not linked from anywhere — the
App Store review notes promise the app has no undocumented screens, and it goes
out before submission. Reach it by its URL scheme:

- [ ] Type `openice:///maplibre-check` into Safari's address bar and go.
      Note the three slashes. If that does nothing, try `openice://maplibre-check`
      with two.

Which of the two works has not been checked on a device: with two slashes
`maplibre-check` is the URL's host rather than its path, and whether Expo Router
treats that as a route depends on how expo-linking normalises a custom scheme.
One of them opens the screen. Safari will ask whether to open Open Ice; say
yes.

## 1. Does it draw, and does it have labels

- [ ] A map of Colorado Springs fills the screen, pale and low-contrast —
      frost and ice, not Apple's daylight grey.
- [ ] **Street and place names are on it.** This is the real test. Labels come
      from three Noto Sans stacks served as separate files, and a missing
      fontstack is not a fallback font, it is no text at all.
- [ ] Pinch out to the whole continent, then in to a street. Nothing goes blank
      on the way.

A blank grey screen means the style did not load. Shapes but no labels means the
glyph endpoint is wrong — that exact bug was caught and fixed on 2026-12-03,
so if it is back, it is back for a new reason. Shapes above a certain zoom and
nothing past it means the archive's z14 ceiling is not being overzoomed.

## 2. Does an area download

- [ ] Tap **Download this area**. Lines appear in the panel with a state, a
      percentage, a tile count and a size.
- [ ] It reaches 100% and stops. The box is small on purpose: 452 tiles across
      z8–14, a few megabytes, seconds rather than minutes.

`error:` lines name what failed. A pack that climbs and then stalls at some
percentage is the more interesting failure: that is a tile the downloader asked
for and did not get, and the Worker's logs (`cd basemap; npm run tail`) will say
which.

## 3. Does it read back offline — the whole point

- [ ] Airplane mode on. Force quit the app.
- [ ] Relaunch, go to `openice://maplibre-check` again.
- [ ] **The Colorado Springs map draws, with labels.** Pan around inside the box
      you downloaded.

This is the gate. If it draws here, offline maps work and phase 2 can start on
the assumption that "download this area" is a real feature.

If it draws but has no labels, the pack downloaded tiles and not glyphs, which
is a style or pack-scope problem rather than a tile problem, and it is worth
knowing before the UI is built on top.

- [ ] Pan well outside the box. Empty is correct — that is undownloaded ground,
      not a bug. Tiles outside the cut region answer 204 by design.

## 4. Tidy up

- [ ] Airplane mode off. Tap **Delete packs**, then **Refresh**: it should say
      0 packs.

Leaving a pack behind is harmless, but phase 3 builds a real Downloads screen
and starting it from a clean device is easier.

## What a failure costs

Nothing here is a turn-back point for the architecture. The engine is already
proved to compile and run (build 6 drew demotiles), the tiles are proved to
serve, and the extract is proved to cover the rinks. A failure in this pass is a
wiring problem between three things that each work, which is the cheapest kind
to find.
