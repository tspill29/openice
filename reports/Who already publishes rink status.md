# Who already publishes rink status

**Counted 2026-11-20, Colorado checked by hand 2026-11-21. Reproduce with
`npm run status-channels`, which writes `data/status-channels.json` with a
reason against every rink.**

The question: is Open Ice filling a gap, or aggregating what operators already
publish? It changes the pitch to a sponsor and to a parks department.

## The test

A rink has a **status channel** if its operator says, during the season,
whether *that rink* is open or skateable. Published opening hours are not one,
and nor is a season-dates page.

Two verdicts, because the difference turned out to matter:

- **live** — a status map, a maintained per-rink open/closed field, a
  conditions hotline, a status app. Tells you about *today*.
- **seasonal** — an operator page that says "closed for the season". Real, but
  it does not tell you whether there is ice today, which is the question this
  app exists to answer.

Rinks are split by whether status varies at all. Of 95 rinks, **29 are
refrigerated** — their hours *are* the status — and **66 are
weather-dependent**. Only the 66 count.

## The answer

| | rinks |
|---|---:|
| Live or daily status | **50** |
| Season open/closed only | 3 |
| Checked, nothing found | 6 |
| Not checked | 7 |

So 50 of 66 are already served well. Open Ice is **mostly aggregating**, not
filling a gap — and the pitch should say so.

## Except in Colorado

| State | rinks | live | seasonal | none found | unchecked |
|---|---:|---:|---:|---:|---:|
| Minnesota | 26 | **26** | 0 | 0 | 0 |
| Wisconsin | 15 | 14 | 0 | 0 | 1 |
| Illinois | 9 | 7 | 0 | 0 | 2 |
| Michigan | 4 | 1 | 0 | 0 | 3 |
| Massachusetts | 1 | 1 | 0 | 0 | 0 |
| New York | 1 | 0 | 0 | 0 | 1 |
| **Colorado** | **10** | **1** | **3** | **6** | **0** |

Colorado is the only state checked end to end, and it is the outlier. **One
rink in the state publishes live status** — Evergreen Lake. Three publish a
seasonal banner: Silverthorne's North Pond, Telluride's Core Area rink, and the
YMCA of the Rockies, whose banner is undated and can go stale between seasons.
**Six publish nothing we could find**: Alamosa, Silverton, Lake City, Keystone
Lake, Woodland Park and Dillon Reservoir.

Dillon is the clearest case. Nobody publishes skating status for the reservoir
and nobody can — it has no maintainer. The Town of Dillon measures ice weekly
only around its own Lake Loops track, Denver Water says non-motorised users go
on at their own risk, and the Summit County sheriff's advice is to stay off
unmaintained ice. For a rink like that, a crowd-sourced report is the only
source of truth that could exist.

## What this means

- **In Minnesota, Wisconsin, Illinois:** do not claim to fill a gap. The park
  systems already tell you the rink is open; they do not tell you the south end
  is chewed up. The value is condition detail, the outlook, and one app across
  seven states instead of ten separate pages.
- **In Colorado:** the gap is real. Nine of ten weather-dependent rinks have no
  live status, and six have nothing at all. That is the regional story worth
  testing first, and it is on the doorstep.

## Limits, and two things to check

No rink outside Colorado was scored "nothing found" — the automated pass can
confirm a channel exists, never that one does not. The seven unchecked rinks
are in Michigan, Illinois, Wisconsin and New York.

"Nothing found" means nothing was found in a web search of the operator, not
that nothing exists. A small town posting status to a Facebook page would not
show up here.

Two possible dataset errors surfaced while checking and are **not yet fixed**,
because neither was confirmed from an operator page read first-hand:

- **Alamosa, Carroll Park** is recorded as `flooded`, but is described as a
  rink in a pavilion beside the rec centre with fixed daily hours — which would
  make it covered or refrigerated.
- **Woodland Park, Meadow Wood** is recorded with `maintainer: city`, but
  appears to be run by the Woodland Park Hockey Association.
