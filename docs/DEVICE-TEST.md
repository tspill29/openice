# Open Ice 2.0.0 — the pass before submission

Rewritten 2026-12-07 from the code. The 1.0 version of this file tested a
list-first app with one kind of user content; almost none of it describes what
ships now. Every step says what the expected result is and what a failure
means, so a no is as informative as a yes.

Run this against **2.0.0 (14)**, which is in TestFlight as of 2026-12-07 and is
the first build carrying `ios.associatedDomains`. The entitlement is compiled
in, so the universal link in section 11 is guaranteed to fail on build 12 or
anything older, and there is no point testing it there.

One gate has its own file and is not repeated here:

    docs/OFFLINE-TEST.md   Does the map draw with the radio off, the size
                           estimate, the Downloads screen, the cluster counts
                           under a filter. Phase 3.

Run this file first, then OFFLINE-TEST, which needs a download and is easier
with the app already set up. Section 4 below is where the basemap gets its first
look: if it does not draw at all, stop there rather than working down a list
whose answers would all be about the same thing.

docs/BASEMAP-TEST.md is superseded and should not be run — the screen it drove
is gone, and that file says which section replaced each of its steps.

## 1. Cold launch with no signal

The whole directory ships inside the binary. This is the only test of that
promise that means anything, and it has to be first: once the app has talked to
the Worker it cannot be undone without reinstalling.

- [ ] Turn on airplane mode BEFORE the first launch.
- [ ] Launch. The map opens with pins on it and the sheet over it lists rinks.
      The sheet's first line reads **1,901 outdoor rinks** (or fewer, if it has
      already decided what is in view).
- [ ] **The ground under the pins is blank or flat grey. That is correct.** The
      directory is in the binary; the base map is not. Nothing says otherwise
      and nothing should spin forever.
- [ ] Open any rink from the sheet. Name, town, what is published about it and
      its source all render.
- [ ] The order line does not offer "busiest this week" — with no signal there
      are no check-in counts, and an order that reorders nothing reads as
      broken.

Failure looks like an empty sheet, no pins, or an error card. That would mean
the bundled asset is not being read and the app has been relying on the network
all along.

## 2. Dataset refresh

Signal back on, force quit, relaunch.

- [ ] No visible change, no error, same rink count.
- [ ] Force quit and relaunch once more. Still right. This launch is reading
      the copy written into the Caches directory rather than the bundle.
- [ ] Airplane mode, relaunch. The directory is still there.

Production and the bundle are both at 1,901 rinks today, so a successful
refresh is invisible by design. The thing being tested is that it does not
break anything, not that the number moves.

## 3. Location — When In Use

The string iOS shows is in `app.json`, and Apple reads it as the reason:
"Open Ice uses your location on this iPhone to sort rinks by how close they are
and to show where you are on the map. Your location is not sent anywhere."

- [ ] The prompt appears on first use, with that wording, and asks for When In
      Use only — never Always.
- [ ] Allow. The map moves to where you are, your position shows, and the sheet
      says "closest first".
- [ ] Settings > Open Ice > Location > Never, relaunch. The app still works:
      the map opens on the country, the sheet says "by name", no crash and no
      nagging.
- [ ] Turn it back on.

The claim that location is not transmitted is the one on the privacy page and
the reason Location is deliberately absent from the App Privacy label. If you
ever see a request carrying your coordinates, that label is wrong and has to
change before review.

## 4. The map, which is now the app

- [ ] Pan and zoom are smooth. Labels are on the map (street and place names) —
      no labels means the glyph fetch is failing.
- [ ] Zoom out until pins group into numbered bubbles; zoom in until they
      separate again.
- [ ] Tap a pin. A peek card rises with the rink's name, distance, Directions
      and Share, and the sheet drops to its bottom stop so the card is not
      covered.
- [ ] Tap the card. The full rink page pushes.
- [ ] Type a town into the search box. Pins and the sheet narrow together.
- [ ] Clear it. Everything comes back.
- [ ] Tap the filter chips (boards, lights, free, pond, maintained). Pins thin
      out and the sheet's count drops to match.
- [ ] Drag the sheet through its three stops. Nothing jumps and the map's
      attribution stays visible above it.
- [ ] Tap the order line once some rink in view has a check-in (section 6).
      It switches to "busiest this week" and back.

## 5. Offline maps

See docs/OFFLINE-TEST.md. Come back here afterwards.

## 6. Check in

One check-in per rink per phone per day, keyed on the phone's own local day.

- [ ] A rink, then **I was here**. It becomes **Checked in ✓** and a tally
      appears: "1 skater this week".
- [ ] Tap it again. Nothing duplicates — the API upserts the day, so the tally
      stays at 1. The button stays tappable on purpose.
- [ ] Force quit, reopen the rink. Still checked in, still 1.
- [ ] Airplane mode, a different rink, tap it. The alert says a check-in needs
      a connection, and the button goes back to "I was here" because nothing
      was recorded.

## 7. Write a review

A review is about the rink; a report is about today.

- [ ] Open a rink, scroll to the reviews, **Write a review**.
- [ ] Stars alone, no text. It saves and appears.
- [ ] **Edit your review** — the button changes to that once you have one.
      Change the stars and the text. One review per rink per phone, edited
      rather than added to.
- [ ] Add a photo from the library. The prompt wording is the library string
      from `app.json`, which now says "an ice report or a review" — check that
      it does, because it was wrong for reviews until today. Decline it once:
      the alert should say a review works fine without a photo, and the review
      should still post.
- [ ] Add a photo from the camera. Same again with the camera string.
- [ ] The photo appears on the review.

The photo is resized to 1600 px and re-encoded as JPEG q0.7 on the phone, about
300 KB. The re-encode is also what drops the EXIF block, which is how the
camera's GPS fix and timestamp are kept from travelling with the picture. That
claim is in the permission string Apple reads, so post one and say so — the
uploaded object can be pulled from R2 and checked for an EXIF block directly.

## 8. Report the ice

- [ ] **Report the ice** on a rink. Ice condition is the only required field.
      It saves with nothing else filled in.
- [ ] Post one with a crowd, the cleared flag, a note and a photo. All of it
      renders on the rink.
- [ ] The newest report sits above the ice outlook's reading of the weather.

## 9. Replies

One level, on a report or a review, never on a reply.

- [ ] **Reply** under a report. It posts and appears under that report.
- [ ] **Reply** under a review. Same.
- [ ] There is no Reply control under a reply itself.

## 10. Flagging

Two flags hide an item pending review (`FLAG_THRESHOLD = 2` in the Worker).

- [ ] There is a Report control beside every report, every review and every
      reply. This is what Apple looks for under Guideline 1.2 and it has to be
      on all three, not just the reports it was on in 1.0.
- [ ] Flag one of each. Each is accepted.

Whether the second flag from a DIFFERENT device hides it cannot be tested from
one phone. The row can be read out of D1 instead once you have flagged one,
which settles it without a second tester.

## 11. Share, and the universal link

This is the section that needs the new build.

- [ ] Share from a rink (peek card or rink page). The sheet offers the rink's
      name, its town and a `rinks.fjallout.com/r/...` link.
- [ ] Send it to yourself in Messages. The bubble previews with the rink's name
      and a picture, not as a bare URL.
- [ ] **Tap it. It opens in Open Ice, on that rink** — not in Safari.
- [ ] Open the same link in Safari deliberately (long-press > Open in Safari).
      The web page renders: the rink, its facts, a map link and an App Store
      banner.

If the tap opens Safari instead of the app, the entitlement is the first
suspect: iOS fetches the association file when the app is installed or updated,
so a build without `associatedDomains`, or an install that predates the file
going live, behaves exactly like this. The file itself is live and was checked
on 2026-12-07 — `curl https://rinks.fjallout.com/.well-known/apple-app-site-association`
answers 200 as JSON with no redirect.

## 12. Tell us what is wrong

- [ ] On a rink, **Something wrong? Tell us**. The form opens already knowing
      which rink it is — you are not retyping its name and town.
- [ ] Send a correction. The sent state says a person reads it.
- [ ] Nothing changes in the app's copy of the rink. Corrections are reviewed,
      not applied. The queued row can be confirmed in D1.

## 13. Add a rink

- [ ] More > Add a rink. Two fields and a dropped pin, not the eight-field form
      1.0 had.
- [ ] The contributor terms link opens and loads. Those terms are what a
      contributor grants CC BY under.
- [ ] Nothing appears in the public directory: a person checks submissions
      first.

## 14. Expect to be throttled

Per device, per hour, enforced by the Worker: 6 condition reports, 4 ratings or
reviews, 3 submissions, 10 flags, 6 photos, 8 check-ins, 6 replies. Working
through section 6 to 13 twice will hit some of these and the app will refuse
the write with a plain message. That is the rate limiter, not a bug.

## 15. Things only a device shows

- [ ] The ice outlook renders on a rink, and says in the app that it reads the
      weather rather than inspecting the ice.
- [ ] Open a rink with no signal. The outlook degrades without taking the
      screen down with it, and so do the reviews, replies and the tally.
- [ ] Icon and splash look right at real density.
- [ ] The app is pinned to light mode (`userInterfaceStyle: light`). On a phone
      set to dark, check nothing renders unreadable.
- [ ] Saved tab keeps a rink across a force quit.
- [ ] Every link under More opens: dataset, how to add or fix, Downloads,
      privacy, support, and the contact row.
- [ ] More's "What other skaters post" card names reports, reviews and replies
      — the in-app UGC disclosure has to cover all three.

## 16. The screen that is no longer there

`app/src/app/maplibre-check.tsx` was the phase 1 spike, reachable at
`openice:///maplibre-check` and linked from nowhere. It was deleted before this
build, because the review notes state the app has no undocumented screens and
that route was one. Section 4 above and OFFLINE-TEST cover what it used to
prove, from the screens people actually use.

- [ ] Type `openice:///maplibre-check` into Safari. The app opens on the map, or
      on its not-found screen — not on a panel of pack logs. Either is fine;
      a working diagnostic panel means the wrong binary is installed.

## 17. While you are in there: screenshots

6.7" iPhone is the required set and this device is the only way to get them —
there is no simulator on Windows. Guideline 2.3.14 governs the art: about the
app, no prices, no unverifiable claims, all audiences. Here that mostly means
not making the ice look safe.

The five shots, in order, are listed under "Screenshots" in docs/APP-STORE.md.
