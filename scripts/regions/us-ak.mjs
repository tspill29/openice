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

// ---------------------------------------------------------------------------
// The rest of the state, added 2026-11-22. Each city's own parks page was read
// that day. Fairbanks, Juneau and Palmer gave nothing to add — see
// scripts/places.mjs for what was checked.
const READ2 = '2026-11-22';

const KENAI_RINK = {
  name: 'City of Kenai Parks, Recreation & Beautification — Kenai Multi-Purpose Facility Ice Rink',
  url: 'https://www.kenai.city/parksrec/page/kenai-multi-purpose-facility-ice-rink-0',
  retrieved: READ2,
};
const SOLDOTNA_PARKS = {
  name: 'City of Soldotna Parks & Recreation — Parks Directory',
  url: 'https://www.soldotna.org/departments/parks_recreation/parks_directory.php',
  retrieved: READ2,
};
const WASILLA_NEWCOMB = {
  name: 'City of Wasilla Parks & Recreation — Newcomb Park',
  url: 'https://www.cityofwasilla.gov/308/Newcomb-Park',
  retrieved: READ2,
};

const HOMER_BEN_WALTERS = {
  name: 'City of Homer Parks & Trails — Ben Walters Park',
  url: 'https://www.cityofhomer-ak.gov/parks-trails/ben-walters',
  retrieved: READ2,
};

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
    {
      id: 'us-ak-soldotna-arc-lake-park',
      name: 'ARC Lake Park',
      address: '46603 Sterling Hwy',
      city: 'Soldotna',
      // The Sterling Highway runs the length of the peninsula and the house
      // number comes back as the road midpoint; ask for the lake. OSM has it
      // as "Arc Lake" in the borough, not under Soldotna.
      q: 'Arc Lake, Kenai Peninsula Borough, Alaska',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      cost: 'unknown',
      maintainer: 'city',
      phone: '907-262-3151',
      notes:
        'The city lists a seasonal ice rink and skating path at this lakefront park, with fire rings. It does not say whether the ice is on the lake or flooded, or when it opens.',
      url: SOLDOTNA_PARKS.url,
      sources: [SOLDOTNA_PARKS],
      status: 'seasonal',
    },
    {
      id: 'us-ak-wasilla-newcomb-park',
      name: 'Newcomb Park — Wasilla Lake',
      city: 'Wasilla',
      q: 'Newcomb Park, Wasilla, Alaska',
      kind: 'lake',
      sheets: 1,
      boards: 'unknown',
      cost: 'unknown',
      hours_note: 'Weather permitting, the city says skating runs from the end of December to the end of February.',
      maintainer: 'city',
      notes:
        'Skating and hockey on Wasilla Lake off the city park on its shore. The city mentions lights for winter ambiance but not whether they light the ice for night skating. Lake ice is nobody’s promise — check it before you go out.',
      url: WASILLA_NEWCOMB.url,
      sources: [WASILLA_NEWCOMB],
      status: 'seasonal',
    },
    {
      id: 'us-ak-homer-ben-walters-beluga-lake',
      name: 'Ben Walters Park — Beluga Lake',
      city: 'Homer',
      // "Ben Walters Park" is not in OpenStreetMap; the lake is. The park is on
      // the lake's west shore, so the pin is the lake, not the gazebo.
      q: 'Beluga Lake, Homer, Alaska',
      kind: 'lake',
      sheets: 1,
      boards: 'none',
      cost: 'unknown',
      restrooms: true,
      maintainer: 'none',
      notes:
        'The city says winter weather can make for outdoor skating on Beluga Lake off this park, with a fire pit in the covered gazebo and restrooms nearby. It does not say anyone clears or tests the ice, and it calls the restrooms seasonal. Lake ice is nobody’s promise — check it before you go out.',
      url: HOMER_BEN_WALTERS.url,
      sources: [HOMER_BEN_WALTERS],
      status: 'seasonal',
    },
  ],
  pending: [
    {
      id: 'us-ak-kenai-multi-purpose-facility',
      name: 'Kenai Multi-Purpose Facility Ice Rink',
      address: '9775 Kenai Spur Hwy',
      city: 'Kenai',
      region: 'AK',
      country: 'US',
      kind: 'refrigerated',
      blocked_on:
        'Not in OpenStreetMap under any name tried ("Kenai Multi-Purpose Facility", "Kenai Multipurpose Facility", "multi-purpose facility, Kenai", "Kenai ice rink"), and "9775 Kenai Spur Highway, Kenai" returns only the highway midpoint. Needs a geocodable venue name or a coordinate from an operator source.',
      notes:
        'A refrigerated, roofed but open-air city rink, not heated. Open October 1 to March 15; free for public use outside scheduled reservations. Parks Department 907-283-8261.',
      sources: [KENAI_RINK],
    },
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
