# Open Ice 1.0.0 (4) — on-device test pass

Build 4 is the first artifact that has ever run on hardware. Everything below
either needs a real device or has only ever been exercised by a test double.
Written 2026-12-02 from the code, with the expected result for each step and
what a failure looks like, so a no is as informative as a yes.

Install from the TestFlight invite, then work down in order: the offline check
has to come first, because once the app has talked to the Worker it cannot be
undone without reinstalling.

## 1. Cold launch with no signal — the bundled directory

The whole directory ships inside the binary, which is the promise the listing
makes. This is the only test of it that means anything.

- [ ] Turn on airplane mode BEFORE the first launch.
- [ ] Launch. The rink list fills: 1,899 rinks, no spinner that never ends, no
      empty state.
- [ ] Open any rink. Name, region, what is published about it, and its source
      all render.

Failure looks like an empty list or an error card. That would mean the bundled
asset is not being read and the app has been relying on the network all along.

## 2. Dataset refresh — and the one thing this pass cannot prove

Turn signal back on, force quit, relaunch.

- [ ] No visible change, no error.

This one changed on 2026-12-02 and is now worth running properly.

Until the photo release, production served the same etag the bundle was built
from, a refresh got a 304, and the cache write could never run. Production is
now ahead: etag 84f71d77dbaf2ec7 against the bundle inside build 4. So the app
should fetch the packed snapshot and write it into the Caches directory, which
is the path `src/data/cache.ts` describes and which no device has ever taken.

- [ ] Online relaunch, then force quit and relaunch once more with signal.
      Still 1,899 rinks, still no error. The second launch is reading the
      cached copy rather than the bundle.
- [ ] Airplane mode, relaunch. The directory is still there.

Build 4 has no photo rendering in it, so the five photos will not appear --
that is build 5. The data arriving is the point here, not the pictures.

## 3. Location — When In Use

The string iOS shows is in `app.json`, and Apple reads it as the reason:
"Open Ice uses your location on this iPhone to sort rinks by how close they are
and to show where you are on the map. Your location is not sent anywhere."

- [ ] The prompt appears on first use, with that wording, and asks for When In
      Use only — never Always.
- [ ] Allow. Distances appear on the cards and the list sorts nearest first.
- [ ] Settings > Open Ice > Location > Never, relaunch. The app still works:
      no distances, no sort by distance, no crash, no nagging.
- [ ] Turn it back on.

The claim that location is not transmitted is the one on the privacy page and
the reason Location is deliberately absent from the App Privacy label. If you
ever see a network request carrying your coordinates, that label is wrong and
has to change before review.

## 4. Map

- [ ] Pins render, pan and zoom are smooth, your position shows when location
      is allowed.
- [ ] Apply filters (boards, lights, cost, pond or maintained). The pins thin
      out to match the list.
- [ ] Tap a pin, land on that rink.

## 5. Camera and photo library on a report

A rink, then the report control. Ice condition is the only required field.

- [ ] Post a report with no photo. It saves.
- [ ] Add a photo from the library. The prompt wording is the library string
      from `app.json`; decline it once and check the alert says a report works
      fine without a photo, and that the report still posts.
- [ ] Add a photo from the camera. Same again with the camera string.
- [ ] A posted photo appears on the rink.

The photo is resized to 1600 px and re-encoded as JPEG at q0.7 on the phone,
about 300 KB. The re-encode is also what drops the EXIF block, which is how the
camera GPS fix and timestamp are prevented from travelling with the picture.
That claim is in the permission string Apple reads, so it is worth proving
rather than assuming: post one photo and say so, and the uploaded object can be
pulled from R2 and checked for an EXIF block directly.

## 6. Flagging, and what one phone cannot test

Two flags hide a report pending review (`FLAG_THRESHOLD = 2` in the Worker).

- [ ] The Report control exists on every report, which is what Apple looks for
      under Guideline 1.2.
- [ ] Flag one. It is accepted.

Whether the second flag from a DIFFERENT device hides it cannot be tested from
one phone. The row can be read straight out of D1 instead once you have flagged
one, which settles it without a second tester.

## 7. Add a rink

- [ ] More > Add a rink. Fill it in and send.
- [ ] The contributor terms link opens and loads. Those terms are what a
      contributor grants CC BY under, and all three GitHub links were 404 until
      yesterday, so this one is worth a real tap.
- [ ] Nothing appears in the public directory: a person checks submissions
      first. The queued row can be confirmed in D1.

## 8. Expect to be throttled

Per device, per hour, enforced by the Worker: 6 condition reports, 4 ratings,
3 submissions, 10 flags, 6 photos. Repeated testing will hit these and the app
will refuse the write. That is the rate limiter working, not a bug.

## 9. Things only a device shows

- [ ] The ice outlook renders on a rink, and says in the app that it reads the
      weather rather than inspecting the ice.
- [ ] Open a rink with no signal. The outlook degrades without taking the
      screen down with it.
- [ ] Icon and splash look right at real density.
- [ ] The app is pinned to light mode (`userInterfaceStyle: light`). On a phone
      set to dark, check nothing renders unreadable.
- [ ] Saved tab keeps a rink across a force quit.
- [ ] Every link under More opens: dataset, contribute, privacy, support, and
      the contact row.

## 10. While you are in there: screenshots

The 6.7 inch iPhone set is required and there is no simulator on Windows, so
this device is the only way to get them. Guideline 2.3.14 governs the art: it
has to be about the app, with no prices and no unverifiable claims. Here that
mostly means not making the ice look safe.

Worth capturing: the list with distances, a rink with its outlook and a
condition report, the map with filters applied, and the offline state.
