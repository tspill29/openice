// Alaska. Anchorage Parks & Recreation runs one of the best status channels in
// the whole dataset: a Winter Maintenance page carrying a per-rink and per-lake
// table with an ice-depth column, dated at the top. It read "Updated:
// 11/12/2026 — maintenance has not yet started for the 2026-2027 winter season"
// when these records were built.
//
// The lakes are listed under Ice Skating there. DeLong and Jewel are on the
// same page under Ice Fishing and are deliberately left out.
/** These pages were read a day after the first seven states. */
const READ = '2026-11-21';

const ANCHORAGE = {
  name: 'Municipality of Anchorage Parks & Recreation — Winter Maintenance',
  url: 'https://www.muni.org/departments/parks_and_recreation/winter_maintenance.php',
  retrieved: READ,
};

const STATUS =
  'Anchorage publishes a dated rink and lake table with an ice-depth column. Check it before you go — the city says plainly when nothing is maintained yet.';

function anc(record) {
  return {
    city: 'Anchorage',
    cost: 'unknown',
    maintainer: 'city',
    url: ANCHORAGE.url,
    sources: [ANCHORAGE],
    status: 'seasonal',
    ...record,
    id: `us-ak-anchorage-${record.slug}`,
    slug: undefined,
  };
}

export const region = {
  file: 'us-ak',
  region: 'AK',
  country: 'US',
  timezone: 'America/Anchorage',
  records: [
    anc({
      slug: 'chanshtnu-muldoon-ribbon',
      name: 'Chanshtnu Muldoon Park Skating Ribbon',
      q: 'Chanshtnu Muldoon Park, Anchorage, Alaska',
      kind: 'unknown',
      sheets: 1,
      boards: 'none',
      notes: `A skating ribbon rather than a rink — a loop to skate round, not a sheet to play on. ${STATUS}`,
    }),
    anc({
      slug: 'cuddy-midtown-oval',
      name: 'Cuddy Family Midtown Park Skating Oval',
      q: 'Cuddy Family Midtown Park, Anchorage, Alaska',
      kind: 'unknown',
      sheets: 1,
      boards: 'none',
      notes: `A speed-skating oval. ${STATUS}`,
    }),
    anc({
      slug: 'delaney-hockey',
      name: 'Delaney Park Hockey Rink',
      q: 'Delaney Park Strip, Anchorage, Alaska',
      kind: 'unknown',
      sheets: 1,
      boards: 'full',
      nets: true,
      pickup: true,
      notes: `The city lists this one as hockey, on the Park Strip downtown. A separate figure-skating sheet sits beside it. ${STATUS}`,
    }),
    anc({
      slug: 'delaney-figure',
      name: 'Delaney Park Figure Skating Rink',
      q: 'Delaney Park Strip, Anchorage, Alaska',
      kind: 'unknown',
      sheets: 1,
      boards: 'none',
      notes: `Listed as figure skating, beside the hockey sheet on the Park Strip. ${STATUS}`,
    }),
    anc({
      slug: 'tikishla-scotty-gomez',
      name: 'Tikishla Park — Scotty Gomez Rink',
      q: 'Tikishla Park, Anchorage, Alaska',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      notes: `Named for the Anchorage-born NHL player. The city's table names the rink and nothing else about it. ${STATUS}`,
    }),
    anc({
      slug: 'cheney-lake',
      name: 'Cheney Lake',
      q: 'Cheney Lake, Anchorage, Alaska',
      kind: 'lake',
      sheets: 1,
      boards: 'none',
      notes: `Listed by the city for skating, with an ice-depth column that stays empty until the ice is thick enough. Lake ice is nobody's promise — read the depth, and never go out alone.`,
    }),
    anc({
      slug: 'cuddy-midtown-pond',
      name: 'Cuddy Family Midtown Park Skating Pond',
      q: 'Cuddy Family Midtown Park, Anchorage, Alaska',
      kind: 'pond',
      sheets: 1,
      boards: 'none',
      notes: `The pond beside the oval, maintained separately and listed with its own ice depth. ${STATUS}`,
    }),
    anc({
      slug: 'westchester-lagoon',
      name: 'Westchester Lagoon',
      q: 'Westchester Lagoon, Anchorage, Alaska',
      kind: 'lake',
      sheets: 1,
      boards: 'none',
      notes: `The best-known skating water in Anchorage, on the Coastal Trail. The city clears it and posts an ice depth once it is thick enough.`,
    }),
  ],
  pending: [
    {
      id: 'us-ak-anchorage-bonnie-cusack',
      name: 'Bonnie Cusack Memorial Rinks',
      city: 'Anchorage',
      region: 'AK',
      country: 'US',
      kind: 'unknown',
      blocked_on:
        'Not in OpenStreetMap under any name tried ("Bonnie Cusack Outdoor Ice Rinks", "Cusack Ice Rinks, Anchorage", "Bonnie Cusack, Anchorage, Alaska"). The city names the rinks but publishes no address for them.',
      notes:
        'The one Anchorage rink the municipality does not maintain itself — its table hands this one to Alpine Services on 907-277-2050.',
      sources: [ANCHORAGE],
    },
  ],
};
