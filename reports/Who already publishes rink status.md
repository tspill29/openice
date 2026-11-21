# Who already publishes rink status

**Counted 2026-11-20 by `npm run status-channels`, which writes
`data/status-channels.json`. Re-runnable as the dataset grows.**

The question: is Open Ice filling a gap, or aggregating what operators already
publish? It changes the pitch to a sponsor and to a parks department.

## The test

A rink has a **status channel** if its operator says, during the season,
whether *that rink* is open or skateable **now** — a status map, a maintained
per-rink open/closed field, a conditions hotline, a status app, an alerts list.

Published opening hours are not a status channel. Nor is a season-dates page.

Rinks are split by whether status is a live question at all:

| | rinks | why |
|---|---:|---|
| Refrigerated | 29 | Hours *are* the status. No channel expected, and its absence means nothing. |
| Weather-dependent | 66 | "Is there ice?" is a real question. This is the set that matters. |

## The answer

**Of the 66 weather-dependent rinks, 50 already have an operator status
channel — 76%.** Sixteen are not established.

So Open Ice is mostly **aggregating what is already published**, not filling a
gap. That is the honest headline and it should shape every pitch.

## But the coverage is lopsided, and Colorado is the exception

| State | weather-dependent rinks covered |
|---|---|
| Minnesota | **26 / 26** |
| Wisconsin | **14 / 15** |
| Illinois | 7 / 9 |
| Massachusetts | 1 / 1 |
| Michigan | 1 / 4 |
| New York | 0 / 1 |
| **Colorado** | **1 / 10** |

The 50 covered rinks sit behind only **10 distinct channels**. Four big park
systems — Minneapolis Park & Recreation Board, Saint Paul, Madison and the
Chicago Park District — account for nearly all of it, and each already does the
job well for its own city. A Minneapolis skater needs one page, not ten.

Colorado is the opposite: nine of ten weather-dependent rinks have no status
channel we could establish. Colorado is also the most thoroughly seeded state
in the dataset, and Fjallout's home.

## What this means for the pitch

- **In the big park-system metros**, do not claim to fill a gap. MPRB tells you
  the rink is open; it does not tell you the ice is chewed up at the south end.
  The defensible value is **condition detail, the outlook, and one app across
  seven states** instead of ten separate pages.
- **In Colorado**, there may be a real gap. That is the regional story worth
  testing first, and it is on the doorstep.

## The limit of this method, stated plainly

**No rink was scored "no".** The check confirms a channel's presence; it cannot
establish absence. Of the 40 unresolved rinks, 22 have no operator page in the
dataset at all and were never checked, and the rest loaded a page with no live
status wording — which a site that renders status in JavaScript would also do.

So Colorado's gap is a **hypothesis worth a couple of hours of checking**, not
a finding. Small-town rinks may well publish status on a Facebook page or a
phone number this method would never see.
