# Phase 3 gate: does the map work with the radio off?

Phase 3 is "download this area". Everything in it is written and tested from
this desk — 22 tests on the estimator, 171 in the app suite — and none of that
proves the one thing it exists for: that an area downloaded on a phone still
draws when the phone has no signal.

That is what this pass is. It needs a build with phase 3 in it; build 8 and
earlier do not have the Downloads screen.

Do it at home on wifi, then put the phone in airplane mode. You do not need to
go anywhere.

## 1. The estimate, before anything downloads

- [ ] Open the app. Under the search box and the filter chips there is a pill:
      **Download this area · <some size>**.
- [ ] Pinch in on your own town. The size gets smaller.
- [ ] Pinch out to the whole country. The pill changes to **Too big — zoom in**.
      Tap it anyway: a line appears at the top of the sheet saying how big it
      is and to zoom in. Nothing downloads.
- [ ] Frame something about the size of a metro area. The pill should say
      something in the tens or low hundreds of MB. If it says GB at that size,
      the estimate is wrong and I want to know the number.

## 2. The download

- [ ] Frame the area you actually skate in and tap the pill.
- [ ] It turns into **Downloading N% · <size>** and the number climbs.
- [ ] It disappears when the download finishes.

A rough check on the estimate: a box about 15 miles across is 452 tiles and the
estimate says about 17 MB. If what actually came down is wildly different from
what the pill promised, that is the thing worth reporting — the per-tile figures
were measured from five towns and could be off for yours.

## 3. Does it read back with the radio off

- [ ] **Airplane mode on.** Wifi off too — swipe down and check, because
      airplane mode on an iPhone leaves wifi on if you turned it on after.
- [ ] Force-quit the app and reopen it.
- [ ] The rinks are all still there. (They always were — the directory is
      bundled. This is just to confirm nothing else broke.)
- [ ] **The map still draws in the area you downloaded.** Pan around inside it.
      Street and place names are still on it.
- [ ] Pan outside the area you downloaded. It goes blank or stays grey, which is
      correct — that is the part you did not download.
- [ ] Zoom in as far as it goes inside the downloaded area. It stays drawn.
      (It stops getting more detailed past a point; z14 is as deep as the
      archive goes and MapLibre stretches the last tile.)

If the downloaded area is blank too, that is the whole phase failing and worth
telling me straight away.

## 4. The Downloads screen

- [ ] Airplane mode still on. More → **Downloads**.
- [ ] Your area is listed, with a size and a tile count, named after a town.
- [ ] The size is in the same ballpark as what the pill promised.
- [ ] Download a second small area somewhere else (turn the radio back on
      first). Both are listed, with a total underneath.
- [ ] Delete one. It asks first and says what it frees. It disappears.
- [ ] Check iPhone Settings → General → iPhone Storage → Open Ice. The app's
      size should have dropped by roughly what the deleted area said.

That last one is the only check on whether the number we report is the number
on the disk, so it is worth the walk through Settings.

## 5. Also worth a look: the filter chips

Needs a build cut after 2026-12-03 — build 10 and earlier still draw the pins
the old way. Radio back on for this one.

The chips used to rebuild the whole pin layer every time you touched one. Now
they are a filter the map applies to pins it already has, and a cluster bubble
keeps its own tally for each chip. That tally is the part no test here can
reach: it is computed inside MapLibre on the phone.

- [ ] Zoom out until the pins group into numbered bubbles.
- [ ] Tap **Free**. The bubbles stay, and their numbers get smaller. Bubbles
      holding no free rink at all disappear.
- [ ] Add up a small bubble's number against what the sheet says is in view.
      They should agree.
- [ ] Tap the chip off. The numbers go back up.

Bubbles vanishing entirely when a chip is on, or every number reading 0, means
the per-cluster tallies did not survive the trip to the native side — tell me
and it goes back to the old way for the chips.

## Tidy up

- [ ] Delete any test areas you do not want to keep.

## What this does not test

The tiles come down uncompressed, which is about 30% more bytes than they need
to be. That is a Cloudflare zone setting rather than an app problem and
`basemap/README.md` explains it; it makes every number here pessimistic by
about a third, which is the safe direction.
