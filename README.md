# Open Ice

A directory of outdoor hockey rinks — where to find them, what shape the ice is in,
and who's skating. A Fjallout product.

Three parts, one repo:

| Path   | What it is                                                                 |
|--------|----------------------------------------------------------------------------|
| `app/` | Expo / React Native iOS app (the product). Expo 57, expo-router.           |
| `api/` | Cloudflare Worker + D1 behind `rinks.fjallout.com`. Reads, writes, reviews. |
| `data/`| **The open rink dataset.** Plain JSON in git, one file per state/province.  |

## The open dataset

`data/rinks/*.json` is the canonical list of rinks. It lives in git, under
CC BY 4.0, so anyone can correct it by pull request and anyone can reuse it.
The Worker's D1 tables are a *cache* of this plus the live stuff (condition
reports, ratings, photos, submissions) that can't live in a file.

Flow for a new rink:

```
user submits in app  ->  D1 `submissions`  ->  review  ->  PR to data/rinks/*.json  ->  seed D1
```

See [docs/SPEC.md](docs/SPEC.md) for the data model and
[data/CONTRIBUTING.md](data/CONTRIBUTING.md) for how to add a rink.

## Quick start

```powershell
cd app;  npm install;  npm run ios
cd api;  npm install;  npm run dev
npm run -w . validate    # validate the dataset
```

## Coverage

95 rinks in seven states, every one of them from a published source:

| Region | Rinks | Where they came from |
|--------|------:|----------------------|
| CO | 34 | statewide — towns, resorts, ponds and lakes |
| MN | 29 | all 21 Minneapolis park locations, all 8 Saint Paul rec centres |
| WI | 15 | all 14 Madison skating parks, plus Milwaukee's downtown rink |
| IL | 10 | the six Chicago Park District outdoor rinks, plus Rosemont, Evanston, Glencoe and Wrigleyville |
| MI |  5 | Detroit's Campus Martius, Sterling Heights, Harrison Township, Rochester, Farmington |
| NY |  1 | Ice at Canalside, Buffalo |
| MA |  1 | Boston Common Frog Pond |

Thin on purpose in the east: Rochester NY had not published its winter rink list
yet, and the Boston-area outdoor rinks hockey players actually use (Kendall
Square, the Kirrane rink at Larz Anderson) had nothing current to cite. Those
sit in [`data/rinks/_pending.json`](data/rinks/_pending.json) with a note saying
exactly what is missing, rather than in the dataset with last season's prices.

Everywhere else is open to submissions from day one.

## Licenses

- Code: see [LICENSE](LICENSE).
- Rink dataset (`data/`): CC BY 4.0 — see [data/LICENSE](data/LICENSE).
