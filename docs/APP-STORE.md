# App Store Connect copy and answers for Open Ice 1.0

Paste-ready. Written 2026-12-01 from the code, not from an idea of the app.
Character limits are noted because ASC truncates silently.

    Privacy Policy URL   https://fjallout.com/openice/privacy
    Support URL          https://fjallout.com/openice/support
    Marketing URL        (blank; there is no product page for it yet)

Both answer 200, checked after the deploy. Both are exempt from the site country
block, which matters — see the last section.

## Name and subtitle

    Name      Open Ice: Outdoor Rinks         (23 / 30)
    Subtitle  Pond hockey and skating ice     (27 / 30)

"Open Ice" alone was taken, so ASC generated "Open Ice (a2dbbd)" when it created
the record on 2026-12-01. Set the real name in ASC > App Information before
submitting for review; the generated one is a placeholder, not something to ship.

The subtitle changed with the name. "Outdoor rinks and pond ice" repeated three
words the name now carries, and Apple indexes name, subtitle and keywords as one
token pool, so the repeat bought nothing. This one adds pond, hockey and skating
instead.

## Keywords (97 / 100)

    rink finder,shinny,frozen,pickup,conditions,skate,lake,backyard,winter,puck,nearby,boards,flooded

Every word here is absent from the name and subtitle, checked with a script
rather than by eye. Apple matches token combinations across all three fields, so
a keyword repeating "hockey" or "outdoor" is dead weight. The earlier list
carried both and lost about a quarter of the field to them.

## Promotional text (132 / 170)

    1,901 outdoor rinks and skating ponds across the US and Canada, with an ice
    outlook built from recent weather. Works with no signal.

The count is in the copy twice and the dataset keeps growing. Promotional text
can be changed at any time without a review; the description cannot, so it says
"more than 1,900" rather than a number that goes stale between versions.

## Description

    Open Ice is a directory of outdoor hockey rinks and skating ice across the
    United States and Canada. More than 1,900 of them, from city rinks that get
    flooded every night to ponds that freeze when they freeze.

    Find what is near you
    Sort rinks by distance, filter by what you care about — boards, lights, cost,
    pond or maintained rink — and see them on a map or as a list.

    Know what you are driving to
    Each rink shows what we could find published about it: hours, cost, who looks
    after it, whether it has boards or lights. Every rink cites a source, so you
    can check it yourself.

    An honest read on the ice
    The ice outlook is built from the last three days of weather at that rink:
    hours below freezing, hours above, recent snow and rain. It is a reading of
    the weather, not an inspection, and the app says so. A report from somebody
    who was actually there shows above it.

    Reports from other skaters
    Post what you found — the ice, the snow, whether it was skateable. Other
    people see it, and so do you next week.

    Works at the rink, where the signal does not
    The whole directory ships inside the app. No account, no sign-up, no ads.

    Open data
    The rink list is published under CC BY 4.0 at github.com/tspill29/openice.
    Anyone can read it, correct it or reuse it. If a rink is missing, send it in
    from the app and a person will check it.

    About the ice
    Ponds and lakes are natural water. No app and no forecast can tell you the
    ice is thick enough to stand on. Ask whoever maintains it, go with somebody,
    and if you are not sure, stay off.

## Category

    Primary    Sports
    Secondary  Travel

Sports over Navigation: people look for this next to other hockey apps.

## Age rating questionnaire

The question that matters is user-generated content, and the answer is yes —
condition reports and photos appear without pre-moderation.

- **User-generated content: Yes.** The app has what Apple expects alongside it:
  a Report control on every report, two reports auto-hide one pending review,
  and a published contact (openice@fjallout.com) on the support page.
- Unrestricted web access: **No.** Outbound links go to the dataset, the terms
  and the support page in a web view. There is no browser.
- Violence, sexual content, gambling, drugs, horror: **No.**

That lands at 4+ with a UGC disclosure. Do not claim no UGC for a cleaner
rating; that mismatch is what gets apps pulled later.

## App Privacy (the nutrition label)

This has to match the policy page and the code — Agreement 3.2(e).

**Data used to track you: None.** No ad identifier, no third-party SDK, no
cross-app or cross-site tracking.

**Data linked to you: None.** There is no account and no identity to link to.

**Data not linked to you:**

- **Identifiers > Device ID.** Purpose: App Functionality. The random keychain
  UUID from `lib/device.ts`, sent as `X-Device-Id`. It enforces one rating per
  rink per phone and rate-limits writes.
- **User Content > Photos or Videos.** Purpose: App Functionality. The optional
  photo on a condition report.
- **User Content > Other User Content.** Purpose: App Functionality. Report
  text, flag reasons, rink submissions.

**Location: do not declare it.** The app asks for When In Use, and the
coordinates are used on the device to sort rinks and draw the map. They are not
transmitted. ASC asks what is collected, meaning taken off the device. Declaring
it would make the label disagree with the code in the direction that invites a
question.

**The one judgment call.** Cloudflare and Open-Meteo see the IP address of a
request, as any server does, and the Open-Meteo call reveals which rink was
opened. Apple does not require declaring data collected transiently and not used
for tracking or profiling, and we neither log nor retain it ourselves. So: not
on the label, but said plainly on the privacy page. If Review asks, that page is
the answer.

## Review notes

Guideline 2.3.1(a) rejects generic notes. This is specific:

    Open Ice is a directory of outdoor hockey rinks and skating ponds in the US
    and Canada. There is no account and no login — nothing is behind a sign-in,
    so no demo credentials are needed.

    The backend is live at https://rinks.fjallout.com and stays up through
    review. GET /v1/health returns the dataset version it is serving. The app
    also ships the whole directory in the bundle, so it works in airplane mode
    if you want to test that.

    User-generated content: skaters post condition reports on a rink, optionally
    with a photo. Reports appear without pre-moderation, which is why each one
    has a Report control (Rinks > any rink > a report > Report). Two reports
    hide a report until a person reviews it. The published contact for
    complaints is openice@fjallout.com, shown in the app under More.

    Contributions: More > Add a rink submits a rink for review. Nothing is
    published automatically; a person checks the sources. The contributor terms
    linked from that screen are at
    https://github.com/tspill29/openice/blob/main/data/CONTRIBUTOR-TERMS.md

    Permissions: location is When In Use only, used on the device to sort rinks
    by distance and to show your position on the map; it is not transmitted.
    Camera and photo library are used only when you attach a picture to a
    report.

    There are no hidden, dormant or undocumented features, no debug gesture and
    no test mode. The app is free with no in-app purchases.

## Territories

Every territory except the **European Union**. EU trader status is not declared
in ASC > Business, and apps cannot be offered in the EU until it is. Nothing to
change in the app.

## Pricing

Free, no in-app purchases. The Paid Apps Agreement is unsigned, which is fine
for this and would need signing before any first sale.

## Screenshots

Not made yet. 6.7" iPhone is the required set. Guideline 2.3.14 governs the
product-page art: about the app, no prices, no unverifiable claims, all
audiences. Here that mostly means not making the ice look safe.

Worth showing: the rink list with distances, a rink with its outlook and a
condition report, the map with filters applied, and the offline state.

## Why those two URLs are worth re-checking before every submission

fjallout.com answers Singapore with a bare 403 before any routing runs, and
until today the only exemptions were APIs. That is the shape that rejected
Bakery 1.3.0 under Guideline 2.1 when Review tested from a blocked country. A
403 on the Privacy Policy URL printed on a product page is the same rejection by
a shorter route. Both Open Ice pages, and the two Anchor ones that had the same
hole while live, are now in `GEO_EXEMPT_APP_PAGES` in the website repo at
`functions/_middleware.js`. If either URL starts answering 403, look there first.
