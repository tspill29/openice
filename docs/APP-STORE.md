# App Store Connect copy and answers for Open Ice 2.0

Paste-ready. Rewritten 2026-12-07 from the code after phase 5 shipped, not from
an idea of the app. Character limits are noted because ASC truncates silently.

Everything in here was checked against the running thing on 2026-12-07: both
URLs below answer 200, the three GitHub links answer 200, `/v1/health` answers,
and the basemap answers with real tiles (style.json 200, a Colorado Springs
tile at z10 came back as 72 KB of vector data, glyphs 200).

    Privacy Policy URL   https://fjallout.com/openice/privacy
    Support URL          https://fjallout.com/openice/support
    Marketing URL        (blank; there is no product page for it yet)

Both are exempt from the site country block, which matters — see the last
section.

## What has to happen in ASC by hand, before any of this matters

Five of these were done on 2026-12-09, in Trey's account, and checked on the
page afterwards. What is left is what genuinely cannot be done from a desk in
Windows.

**Done 2026-12-09.**

1. **App name** is `Open Ice: Outdoor Rinks`. It was the generated
   `Open Ice (a2dbbd)` until then.
2. **Subtitle** is `Pond hockey, skating, offline`. It had never been set --
   this was not on the old list, which was wrong to omit it.
3. **Categories** are Sports / Travel. Also never set, also missing from the
   old list.
4. **Version string** is 2.0.0, matching the binary. The record said 1.0.
5. **Age ratings** answered: UGC yes, the other eight capabilities no, every
   content frequency none. Calculated 4+ (A6 Brazil, ALL Korea, 00+ Vietnam),
   override Not Applicable.
6. **Availability** is 148 countries, the 27 EU member states excluded. Note
   the shape of this: the old item said "deselect the European Union", but
   availability had never been configured at all, so there was nothing to
   deselect -- it had to be set up from scratch. The EU rows read Not
   Available on the availability page.

**Also done 2026-12-09, on a second pass.**

7. **Price is Free** in all 175 storefronts, base United States (USD). The
   Price Schedule had been empty -- not Free, unset -- which is its own kind of
   blocker, because a submission needs a tier.
8. **The product page copy is in**, pasted from the sections below and checked
   after a reload rather than on the strength of the Save button: keywords
   (96/100), Support URL, promotional text (133/170) and the description
   (2,252 of 4,000, both em dashes intact, paragraph breaks preserved).
   Marketing URL is deliberately still blank, as this file says it should be.

A note for whoever types the description next: it is hard-wrapped in this file
and must not be pasted that way. Unwrap each paragraph to a single line and
keep the blank line between blocks, or the product page renders with a ragged
edge. Note too that the field is long enough that the browser's type action
reports a timeout while actually succeeding -- check the field's value before
assuming it failed and typing it twice.

**Release type: automatic, and chosen.** It was the ASC default, flagged on
2026-12-09 because nobody had picked it on purpose. Trey decided on 2026-12-10
to leave it as "Automatically release this version": the moment App Review
approves, Open Ice goes public in the 148 available territories with no human
in between. Do not change it back to manual without asking him. The practical
consequence is that everything else on this page -- screenshots, the privacy
label, the China question -- has to be right *before* submitting, because
there is no staging pause between approval and the public listing.

**Still open, and why.**

- **No screenshots.** 0 of 10 on the "iPhone with Dynamic Island (medium
  display)" tab, read off the record on 2026-12-11. All five shots are of
  phases 1-5, so build 14 can take them -- they do not wait for build 15. The
  shot list is at the bottom of this file and the capture step is section 17 of
  DEVICE-TEST.md. The required size is not 6.7" but a non-Max Dynamic Island
  iPhone, 1179x2556 or 1206x2622; a Pro Max shoots 1290x2796, which is the
  large slot, and Apple does not scale large up into the required medium one.

  ASC's **"Add for Review" button went live** the moment the contact block was
  filled. That is not a readiness signal and should not be read as one: the
  screenshot slot is still empty, and release is set to automatic, so a click
  there is a public listing rather than a staging step.

**Settled on 2026-12-10.** Four fields that had been open were set in ASC and
read back after a reload. Each is a field Trey can change in one click, and
the reasoning is here so that a change is a decision rather than a correction.

- **Content Rights: yes, with the necessary rights.** The app shows
  OpenStreetMap tiles under ODbL and Wikimedia Commons photographs under CC BY
  and CC BY-SA, and it carries the attribution for both. Skaters' own photos
  and text arrive under the contributor terms. "No" would have been false the
  moment the map drew.
- **Copyright: `2026 Fjallout`.** The brand on every public surface of this
  app -- the privacy page says "an iPhone app from Fjallout (Colorado, USA)",
  the support page the same. The ASC team is "Trey Spiller (Individual)" and
  Fjallout is the filed trade name, so either would be true; this one matches
  what a reader of the product page has already seen.
- **China mainland: dropped.** Availability went 148 to 147. Distributing
  there now needs a completed Security Assessment and an AIGC services
  declaration, and that is real work with a filing behind it. Every one of the
  1,901 rinks is in the United States or Canada, so the work buys an audience
  the dataset cannot serve. It can be added back later; the Assessment cannot
  be done retroactively for a listing that is already live.
- **The App Privacy label: published.** It had never been started -- not
  "unchecked against the spec" but empty, and the Privacy Policy URL was blank
  too, which is a submission blocker on its own. Both are set now: the policy
  URL is `https://fjallout.com/openice/privacy` (the canonical path; the
  `.html` form 308s to it), and the label is exactly the spec below -- no
  tracking, nothing linked to identity, and Device ID, Photos or Videos and
  Other User Content under Data Not Linked to You, each for App Functionality.

**Settled on 2026-12-11.**

- **Build 14 is attached** to the 2.0.0 version record. It was the only 2.0.0
  binary in the account -- the picker offered one 2.0.0 against eight 1.0.0s --
  and it has been in TestFlight since 2026-12-07.
- **"Sign-in required" was ticked, with no user name and no password behind
  it,** on an app that has no accounts at all. Nobody had logged this. It is
  off now. Left as it was, Review would have been waiting for credentials that
  do not exist, which is a rejection by a short route.
- **App Review contact is Trey Spiller, openice@fjallout.com, +1 303-349-8155,**
  filled on Trey's say-so and read back after a reload. The address was a
  choice rather than a lookup, and the app's own published contact won: it is
  the alias already on the support page and in the app under More, so a
  reviewer who writes to it writes where the product page said to. A phase 3
  session had proposed the personal Gmail address instead; Trey picked this one.
- **The review notes are in** -- 2,499 of 4,000 -- and two paragraphs of the
  copy below were cut before pasting, because build 14 does not contain what
  they describe. Phase 7 (`b86d72e`) is the only `app/` commit after build 14's
  `3384e4b`, and grepping that tree finds neither "look after this rink" nor
  "Add a rink you built". So the Rink keepers paragraph came out entirely and
  Contributions lost its middle clause. Both go back if a keeper build ever
  becomes the 2.0.0 binary -- see the note under Review notes.

  Later the same day a second session overwrote this field with the whole
  keeper text, 3,281 characters, and replaced the contact address with the
  personal Gmail. It had read this file before the cut was committed. Both
  were put back within the hour and read off the record after a reload. The
  count moved 2,502 to 2,499 in that round trip, because the restore applied
  the rule under Review notes literally; if those three characters ever
  matter, the field is the truth and this line is not.
- **Export compliance needs no answer in ASC.** `app/app.json` already carries
  `ITSAppUsesNonExemptEncryption: false`, so it travels in the binary and the
  submission flow does not stop to ask.
- **The China banners on the version page are stale, and that is worth knowing
  before somebody acts on them.** Pricing and Availability reads 147 available
  and 28 not, which is the 27 EU states plus China mainland. The two "Required
  for China Mainland Distribution" notices on the version page, and the two
  "Missing Info" rows on App Compliance, are left from when the app was
  available there. Neither applies to the 147.

## Why the binary says 2.0.0

`app/app.json` carried `1.0.0` through twelve TestFlight builds. The phase 1-5
rebuild changed the opening screen, the map engine, what works offline and what
a stranger can write, so testers holding "1.0.0 (12)" would otherwise be offered
"1.0.0 (13)" and find a different app. Nothing has ever been released publicly,
so no user is counting from 1; the testers are the only audience with a before
and after, and they are the ones the number is for.

## Name and subtitle

    Name      Open Ice: Outdoor Rinks         (23 / 30)
    Subtitle  Pond hockey, skating, offline   (29 / 30)

"Open Ice" alone was taken, so ASC generated a placeholder when it created the
record on 2026-12-01.

The subtitle changed for 2.0. The old one ("Pond hockey and skating ice") spent
four characters on "ice", which the name already carries, and Apple indexes
name, subtitle and keywords as one token pool — a word in two of them is bought
twice and matched once. This one is four tokens, none of them in the name, and
it spends the recovered room on the feature no competing rink app has.

## Keywords (96 / 100)

    rink finder,shinny,frozen,pickup,conditions,skate,lake,map,odr,winter,puck,nearby,boards,flooded

Every word here is absent from the name and subtitle, checked with a script
rather than by eye.

Two changes from 1.0. `backyard` is gone: of 1,901 rinks, 51 are maintained
privately and they are clubs and resorts, so a backyard-rink search was a match
we cannot serve, and a bad match costs more than a missing one. In its place
`map`, because the app is now a map, and `odr` — what an outdoor rink is called
in Canada, which is where 1,380 of the 1,901 are.

## Promotional text (133 / 170)

    1,901 outdoor rinks and skating ponds across 40 states and provinces, with
    offline maps and an ice outlook built from recent weather.

Promotional text can be changed at any time without a review, which is why the
exact count lives here. The description says "more than 1,900" instead, because
it cannot be changed without one and the dataset keeps growing.

## Description

    Open Ice is a directory of outdoor hockey rinks and skating ice across
    Canada and the United States. More than 1,900 of them in 40 states and
    provinces, from city rinks that get flooded every night to ponds that
    freeze when they freeze.

    A map, first
    The app opens on a map of what is near you. Drag the sheet up for a list of
    everything in view, filter by what you care about — boards, lights, cost,
    pond or maintained rink — and the map and the list change together.

    Download the area you skate in
    Outdoor rinks are where the signal is not. Download a map area before you
    go and the map still draws with no bars. The directory itself ships inside
    the app, so the rinks, the search and the filters have never needed one.

    Know what you are driving to
    Each rink shows what we could find published about it: hours, prices, who
    looks after it, whether it has boards, lights or a warming house. Every
    rink cites a source, so you can check it yourself.

    An honest read on the ice
    The ice outlook is built from the last three days of weather at that rink:
    hours below freezing, hours above, recent snow and rain. It is a reading of
    the weather, not an inspection, and the app says so. A report from somebody
    who was actually there shows above it.

    What other skaters found
    Say what the ice was like today, check in to say you were there, review the
    rink itself, and reply to what somebody else wrote. Photos welcome on
    reports and reviews.

    Send a rink to whoever you skate with
    Every rink has a page of its own on the web, so the link arrives with the
    rink's name and a picture whether or not they have the app. If they do, it
    opens there.

    Tell us what we got wrong
    Hours changed, lights gone, rink closed? Say so from the rink's own screen.
    A person reads every correction and every new rink before it reaches the
    dataset.

    No account, no ads
    Nothing to sign up for, nothing to pay, no advertising, no tracking.

    Open data
    The rink list is published under CC BY 4.0 at
    github.com/tspill29/openice. Anyone can read it, correct it or reuse it.

    About the ice
    Ponds and lakes are natural water. No app and no forecast can tell you the
    ice is thick enough to stand on. Ask whoever maintains it, go with
    somebody, and if you are not sure, stay off.

Canada leads the first line now because 1,380 of the 1,901 rinks are Canadian,
and a Canadian reading "the United States and Canada" reasonably assumes the
app is mostly not about them.

## What's New

There is no What's New field on a first release — it appears on updates. The
promotional text above does that job on the product page.

## Category

    Primary    Sports
    Secondary  Travel

Sports over Navigation: people look for this next to other hockey apps. Still
true with a map in front, because what they are looking for is a rink.

## Age rating questionnaire

The question that matters is user-generated content, and the answer is yes. In
1.0 that meant condition reports. It now means four things.

- **User-generated content: Yes.** Condition reports, reviews, replies and
  check-ins, none of them pre-moderated. The app has what Apple expects
  alongside that: a Report control on every report, every review and every
  reply, two reports auto-hide an item pending review, and a published contact
  (openice@fjallout.com) in the app under More and on the support page.
  A keeper's status post is deliberately not a fifth kind: it is a choice from
  five fixed states with no text, so there is nothing in it to report, and the
  words a keeper writes go in a condition report or a reply like anybody
  else's — with the same Report control on them.
- Unrestricted web access: **No.** Outbound links go to the dataset, the terms,
  the privacy and support pages and a rink's official page, in a web view.
  There is no browser.
- Violence, sexual content, gambling, drugs, horror: **No.**

That lands at 4+ with a UGC disclosure. Do not claim no UGC for a cleaner
rating; that mismatch is what gets apps pulled later.

## App Privacy (the nutrition label)

This has to match the policy page and the code — Agreement 3.2(e). Phase 5 did
not add a category; it added writes that fall under the ones already declared.

**Data used to track you: None.** No ad identifier, no third-party SDK, no
cross-app or cross-site tracking.

**Data linked to you: None.** There is no account and no identity to link to.

**Data not linked to you:**

- **Identifiers > Device ID.** Purpose: App Functionality. The random keychain
  UUID from `lib/device.ts`, sent as `X-Device-Id`. It enforces one rating and
  one check-in per rink per phone and rate-limits writes.
- **User Content > Photos or Videos.** Purpose: App Functionality. The optional
  photo on a condition report or a review.
- **User Content > Other User Content.** Purpose: App Functionality. Report
  text, review text, replies, flag reasons, rink submissions and corrections,
  and the text of a claim on a rink.

**Why the keeper feature did not change this label, which was not an accident.**
Phase 7 lets somebody claim a rink and, once a person has approved the claim,
post the rink's status. Two decisions kept it inside the categories above:

- A keeper post carries no text. It is one of five states — open, being flooded,
  not ready, closed, season over — so there is nothing in it to declare and
  nothing to moderate.
- There is **no contact field**, anywhere. A reviewer reading a claim would
  obviously like to be able to ask a question, and a field labelled contact or
  email is Contact Info under these labels, which this page and the privacy page
  both say is not collected. It is not there, the claim screen says in so many
  words that nobody can write back, and declining an unclear claim is the
  intended outcome. If that is ever revisited, Contact Info goes on this label
  and on the privacy page in the same change.

The claim's own text is never published to anybody — it goes to the reviewer —
but it is still typed by a person and held by us, so it belongs under Other User
Content above rather than nowhere.

**Location: do not declare it.** The app asks for When In Use, and the
coordinates are used on the device to sort rinks and draw the map. They are not
transmitted. ASC asks what is collected, meaning taken off the device.
Declaring it would make the label disagree with the code in the direction that
invites a question.

**The judgment call, which 2.0 widened.** Three servers see the IP address of a
request, as any server does: Cloudflare in front of the API, Open-Meteo for the
weather at a rink, and now tiles.fjallout.com for the base map. The tile
requests are the new part, and they are the most revealing of the three — a
tile path is an area of the world, so the server could in principle tell which
town somebody panned around, though not where they are standing. Apple does not
require declaring data collected transiently and not used for tracking or
profiling, and we neither log nor retain it. So: not on the label, said plainly
on the privacy page, and a downloaded area stops the asking altogether. If
Review raises it, that page is the answer.

**The privacy page is current, and has to stay that way.** It was rewritten for
2.0 on 2026-12-07 and again for phase 7 the same day: it now names check-ins,
reviews, replies, corrections, offline packs, the tile server, a claim on a rink
and a keeper's status post, and it says that no email is asked for anywhere. A
label that is right against a page that is incomplete is the mismatch 3.2(e) is
about, so anything that adds a write to the API adds a line there in the same
change. The page is `public/openice/privacy.html` in the Website repo.

## Review notes

Guideline 2.3.1(a) rejects generic notes. This is specific.

**What is below describes a keeper build.** What went into ASC on 2026-12-11 is
this text minus the Rink keepers paragraph, and with "More > Add a rink you
built sends in one the user made themselves," taken out of Contributions:
neither feature is in build 14, which is the attached binary. The copy is kept
whole here because it is right the moment a keeper build goes up. What gets
pasted has to match the binary of the day, and that is worth checking against
the tree rather than assuming.

    Open Ice is a directory of outdoor hockey rinks and skating ice in Canada
    and the US. There is no account and no login — nothing is behind a sign-in,
    so no demo credentials are needed.

    The backend is live at https://rinks.fjallout.com and stays up through
    review. GET /v1/health returns the dataset version it is serving. The whole
    directory also ships inside the binary, so the map's pins, the list, search,
    the filters and every rink page work in airplane mode.

    Maps. The base map is OpenStreetMap data as Protomaps vector tiles, served
    from our own Cloudflare Worker at tiles.fjallout.com; the OpenStreetMap
    attribution is on the map. The Download control on the map, and More >
    Downloads, save a map area to the device as a MapLibre offline pack — that
    is what makes the map itself draw with no signal.

    User-generated content. Four kinds, none pre-moderated, all reportable:
    a condition report on a rink (tap any pin, Open, then "Report the ice"),
    optionally with a photo; a review of the rink, one to five stars with
    optional text and photo ("Write a review" on the same screen); a reply to a
    report or a review ("Reply" under either); and a check-in ("I was here"),
    which is a count with no text in it. Every report, review and reply carries
    a Report control beside it, and two reports hide that item until a person
    has reviewed it. The published contact for complaints is
    openice@fjallout.com, shown in the app under More and on the support page.

    Contributions. More > Add a rink sends in a new rink, More > Add a rink you
    built sends in one the user made themselves, and "Something wrong? Tell us"
    on a rink sends a correction to one. None of the three is published
    automatically; a person checks them first. The contributor terms linked from
    those screens are at
    https://github.com/tspill29/openice/blob/main/data/CONTRIBUTOR-TERMS.md

    Rink keepers. Somebody who looks after a rink can claim it: on a rink page,
    "Do you look after this rink?" opens a form that files a request. A claim
    grants nothing and nothing in the app changes while it is pending — we
    approve claims by hand, and the app says so on that screen. Once a claim is
    approved, that device can post the rink's status from the rink page, which is
    a choice from five fixed states (open, being flooded, not ready, closed,
    season over) with no free text in it, and that device's condition reports
    are labelled as the keeper's. No account is created and no contact details
    are asked for or stored at any point in this; a claim is tied to the same
    random per-device id as every other write.

    Sharing. The Share button on a rink hands out
    https://rinks.fjallout.com/r/<rink id>. That is a public web page for the
    rink, and it is also an associated domain for this app, so on a device with
    the app installed the link opens the rink in the app instead of Safari. The
    page publishes the open dataset only — no reports, reviews or check-ins.

    Permissions. Location is When In Use only, used on the device to sort rinks
    by distance and to show your position on the map; it is not transmitted.
    Camera and photo library are used only when you attach a picture to a report
    or a review.

    There are no hidden, dormant or undocumented features, no debug gesture and
    no test mode. The app is free with no in-app purchases.

## Territories

Every territory except the **European Union**, for the reason in the checklist
at the top.

## Pricing

Free, no in-app purchases. The Paid Apps Agreement is unsigned, which is fine
for this and would need signing before any first sale.

## Screenshots

**The size in this file was wrong until 2026-12-10.** It said 6.7" was the
required set. Apple no longer names sizes in inches, and the one slot its spec
page calls required for iPhone is now **"iPhone with Dynamic Island (medium
display)"** — 1179 x 2556 or 1206 x 2622 portrait. That class is the iPhone 14
Pro, 15, 15 Pro, 16, 16 Pro, 17, 17 Pro and 18 Pro: a regular handset, *not* a
Max. A Pro Max shoots 1290 x 2796 or 1320 x 2868, which lands in the "large
display" class, and large is no longer the required slot.

So the capture device matters. Shoot on a non-Max Dynamic Island iPhone if one
is to hand. Apple scales a provided set down to smaller classes, so one correct
set is enough, but it does not scale a large set up into the required medium
slot.

Confirmed in the media manager on 2026-12-10, against this app's own record:
the device tabs on the 2.0.0 version page are "iPhone with Dynamic Island
(medium display)" (first and selected), "iPhone Duo", "iPad 13" display" and
"Apple Watch". Only the first one is ours. The iPad tab is offered but not
required, because app.json sets `supportsTablet: false`; there is no watch
target; and iPhone Duo screenshots are not required until April 2027, and then
only for apps built against the iOS 27.1 SDK or later. ASC's own wording on
that page: "Screenshots will automatically scale down to smaller device sizes
unless you add specific app previews and screenshots for other device sizes."
So one correct medium-display set is the whole job.
Source: developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications

The phone is still the only way to get them — there is no iOS simulator on
Windows, and an EAS simulator build would spend an iOS build from a quota that
is empty until 2027-01-01. Guideline 2.3.14 governs the art: about the app, no
prices, no unverifiable claims, all audiences. Here that mostly means not
making the ice look safe.

Five, in this order, because the first two are what most people see:

1. **The map, opened on a town with rinks in it**, sheet at its middle stop so
   both the pins and the list are visible. This is the app now and it should be
   the first thing shown.
2. **The Download control mid-download, or the Downloads screen with an area
   saved and its size.** The offline map is the one thing in here no other rink
   app does.
3. **A rink page with its outlook and a condition report**, far enough down to
   show the outlook saying it reads the weather rather than the ice.
4. **A rink page's reviews**, with a review that has text, and a reply under it.
5. **The map with a filter applied**, pins thinned out, so the filtering is
   visible rather than described.

Avoid: the check-in button mid-tap (nothing visible happens), and any shot of
the share sheet (it is iOS chrome, not the app).

## Why those two URLs are worth re-checking before every submission

fjallout.com answers Singapore with a bare 403 before any routing runs, and the
only exemptions used to be APIs. That is the shape that rejected Bakery 1.3.0
under Guideline 2.1 when Review tested from a blocked country. A 403 on the
Privacy Policy URL printed on a product page is the same rejection by a shorter
route. Both Open Ice pages are in `GEO_EXEMPT_APP_PAGES` in the website repo at
`functions/_middleware.js`. If either URL starts answering 403, look there
first.
