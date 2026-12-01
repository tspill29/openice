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

### 1. Three links in the app point at a repository that does not exist

`app/src/lib/config.ts` ships these, and all three are 404 right now:

    datasetUrl           github.com/fjallout/openice/tree/main/data
    contributeUrl        github.com/fjallout/openice/blob/main/data/CONTRIBUTING.md
    contributorTermsUrl  github.com/fjallout/openice/blob/main/data/CONTRIBUTOR-TERMS.md

There is no `fjallout` GitHub org and this repo has no remote — it has never been
pushed anywhere. The first two are rows in the More tab ("See the dataset", "How
to add or fix a rink"). The third is worse than a dead row: `submit.tsx` offers
it as the terms a contributor is agreeing to when they grant CC BY. A 404 there
means somebody licenses their work under terms they were never shown.

It is also what CC BY attribution points at. A dataset nobody can reach is not
open data, whatever the licence file says.

**This gates the build**, because the URLs are compiled into the binary. Decide
where the repo lives, push it, fix the three constants, then build.

### 2. App Store Connect needs two URLs that do not exist

Both are required fields on the product page, and neither can be an in-app
screen:

- **Privacy Policy URL.** The More tab's Privacy card is good and accurate
  prose, but Apple wants a hosted page. It needs to say what the app sends: a
  random per-install UUID (`lib/device.ts`, `X-Device-Id`) so one phone gets one
  rating per rink, the text and optional photo of a condition report, and
  nothing else. Location never leaves the phone. No accounts, no name, no email,
  no analytics SDK.
- **Support URL.** `openice@fjallout.com` is live and read, but a mailto is not
  a support URL.

Simplest answer for both: pages under `fjallout.com`.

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
