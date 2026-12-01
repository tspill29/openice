# Shipping Open Ice v1 to the App Store

Written 2026-12-01, the day the free iOS build quota reset.

**Nothing has ever been built.** `eas build:list` is empty on every platform, so
no `.ipa` exists and no part of this app has run on an iPhone. That is the single
most important fact on this page, and it is not a blocker to *submitting* — it is
a reason to expect the first build to find things, and to leave time for it.

What has been verified, today, from outside: production answers 1,899 rinks at
etag `16452686d439eabc`, serves both the plain and packed snapshot forms, and
refuses an unknown `?format=`. The app's bundled copy is the same build. 21/21
expo-doctor checks, clean typecheck, 118 app tests, 157 Worker tests.

## Blockers, in the order they have to be cleared

### 1. ~~Three links in the app point at a repository that does not exist~~ CLEARED 2026-12-01

The repo is public at <https://github.com/tspill29/openice> and `main` is
pushed. `config.ts` points at it and all three URLs answer 200, checked by
request rather than by eye:

    datasetUrl           /tree/main/data
    contributeUrl        /blob/main/data/CONTRIBUTING.md
    contributorTermsUrl  /blob/main/data/CONTRIBUTOR-TERMS.md

The branch was renamed `master` -> `main` to match the URLs the app already
shipped, rather than editing the URLs to say master.

Kept here rather than deleted because it is the one blocker that was invisible:
nothing failed, no test went red, and the links looked fine in review. Only
asking the network found it. The third was the one that mattered -- a skater
granting CC BY was shown a 404 for the terms.

### 2. ~~App Store Connect needs two URLs that do not exist~~ CLEARED 2026-12-01

    Privacy Policy URL   https://fjallout.com/openice/privacy
    Support URL          https://fjallout.com/openice/support

Both live, both 200, written from what the code actually sends rather than from
a template: the random keychain UUID, report text, the optional photo, rink
submissions with a terms version. Location stays on the device and is not
declared as collected. Open-Meteo is named as a third party rather than glossed,
because the request leaves the phone even though the coordinates in it are the
rink's.

Built in the website repo off the Anchor pages, so the two apps read as coming
from the same place.

**The part that nearly shipped broken:** fjallout.com answers Singapore with a
bare 403 before any routing, and the only exemptions were APIs. That is exactly
what rejected Bakery 1.3.0 under Guideline 2.1 when Review tested from a blocked
country. A 403 on the Privacy Policy URL on a product page is the same rejection
by a shorter route. Both pages are now in `GEO_EXEMPT_APP_PAGES`, and so are
Anchor's two, which have had that hole the whole time Anchor has been live.

### 4b. Listing copy, privacy labels and review notes: DRAFTED

`docs/APP-STORE.md` holds paste-ready name, subtitle, keywords, promotional
text, description, category, the age-rating answers, the App Privacy label
answers with the one judgment call named, the review notes, and the territory
and pricing choices. Character counts checked against the ASC limits.

### 3. Screenshots

None exist, and the product page cannot be submitted without them. They need a
6.7" iPhone frame. A simulator run produces these without burning a build.

Guideline 2.3.14 applies to the product page art: about the app, no prices, no
unverifiable claims, all audiences. For this app that mostly means not implying
the ice is safe.

### 4. Listing copy, category, and the age-rating questionnaire

Nothing is drafted. The age rating needs honest answers about user-generated
content — condition reports and photos appear without pre-moderation, which is
exactly what that question is asking. The app already has what guideline 1.2
requires (a report button, two reports hide a report, a published contact), and
the More tab says plainly that reports are unchecked.

### 5. App Privacy labels must match section 2 exactly

Agreement 3.2(e): never collect beyond what was disclosed. The labels, the
policy page and the code have to agree. Declare the device UUID and the report
content; declare photos; do not declare location as collected, because it isn't.

### 6. Review Notes

Guideline 2.3.1(a) rejects generic notes. Describe the contribution flow, say
the backend is live at `rinks.fjallout.com`, and say there is no login because
there are no accounts. Nothing in this app is hidden or dormant (2.5.19) — there
is no debug gesture or test mode, which was checked, not assumed.

### 7. Europe is out for v1

EU trader status is still undeclared in ASC > Business, so v1 ships to every
territory except the EU. Nothing to fix in the app; it is a territory selection
at submission.

## Not blockers, so they do not get to hold this up

- **Paid Apps Agreement unsigned.** v1 is free with no IAP. Sign it before any
  first sale, along with the Small Business Program.
- **`npm audit` high on expo-router** via `query-string` →
  `decode-uri-component`. The only offered fix is expo-router 58, meaning SDK 58
  — a major upgrade to silence an advisory in a URL parser, in submission week.
  No.

## Things the first real build is going to be the first test of

Worth knowing before reading a crash report and assuming the worst:

- the photo picker and camera, and on-device JPEG resize to 1600px/q0.7
- location permission and the map
- the packed snapshot cache written to the cache directory
- the fetch path that asks for `?format=packed` and falls back on 400/503
- launch time with a 1,899-rink bundle parsed from the packed form

## The sequence

1. Decide where the repo lives; push it; fix the three URLs in `config.ts`.
2. Publish the privacy and support pages.
3. `npx eas-cli build --platform ios --profile production` in `app/`.
4. Install it. Exercise the picker, the map, a submission, and an offline launch.
5. Screenshots from the simulator.
6. `eas submit --platform ios --latest` — this can create the ASC record.
7. Fill the product page, privacy labels, age rating, review notes; drop the EU.

Steps 1, 3 and 6 are mine. Step 2 is mine once the pages are agreed. Step 4 is
Trey's phone. The ASC forms need Trey signed in.
