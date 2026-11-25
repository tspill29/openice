// Prince Edward Island. Started 2026-11-25 with the six places on the list.
//
// Kensington's site refused the fetch and Three Rivers (Montague) lists no
// outdoor ice; both are written up in scripts/places.mjs under PARTIAL.
const READ = '2026-11-25';

const src = (name, url) => ({ name, url, retrieved: READ });

// The table was last updated by the city on March 25, 2026, at the end of the season.
const CH = src(
  'City of Charlottetown — Winter Recreation (updated Mar. 25, 2026)',
  'https://www.charlottetown.ca/leisure___recreation/programs_and_activities/skating_and_skiing',
);
const CH_OPEN = src(
  'City of Charlottetown — Outdoor Rinks Now Open for the Season (Jan. 28, 2026)',
  'https://www.charlottetown.ca/news/current_news/outdoor_rinks_now_open_for_the_season',
);
const CH_FOUNDERS = src(
  'City of Charlottetown — Founders’ Hall Rink Open for Public Skating (Jan. 3, 2025)',
  'https://www.charlottetown.ca/news/current_news/founders__hall_rink_open_for_public_skating',
);

const SU = src(
  'Explore Summerside — Outdoor Skating at Schurman Park & QEP Oval (February 2026)',
  'https://exploresummerside.com/event/outdoor-skating-at-schurman-park-qep-oval/',
);
const SU_STARS = src(
  'Explore Summerside — Skate Under the Stars (February 2025)',
  'https://exploresummerside.com/event/skate-under-the-stars/',
);
const SU_CBC = src(
  'CBC News — Summerside residents flock to new outdoor hockey rink (December 2017)',
  'https://www.cbc.ca/lite/story/1.4468385',
);

const ST = src(
  'Town of Stratford — Outdoor Rinks (conditions as of Mar. 13, 2026)',
  'https://townofstratford.ca/recreation-and-culture/recreational-facilities/outdoor-rinks/',
);
const ST_FIELDS = src(
  'Town of Stratford — Sports Fields & Courts',
  'https://townofstratford.ca/recreation-and-culture/recreational-facilities/sports-fields-courts/',
);
const ST_CBC = src(
  'CBC News — Stay off town’s outdoor rinks, Stratford tells P.E.I. skaters (Jan. 4, 2025)',
  'https://www.cbc.ca/lite/story/1.7422837',
);

const CO_GUIDE = src(
  'Town of Cornwall — Program Activity Guide, Winter 2025 (PDF)',
  'https://cornwallpe.ca/wp-content/uploads/2019/06/Program-Activity-Guide-WInter-2025.pdf',
);
const CO_FALL = src(
  'Town of Cornwall — Program & Event Guide, Fall 2026 (PDF)',
  'https://cornwallpe.ca/wp-content/uploads/2019/06/Fall-2026-Program-Event-Guide-final.pdf',
);
const CO_SNOWFEST = src(
  'Town of Cornwall — Snowfest 2026 flyer (PDF)',
  'https://cornwallpe.ca/wp-content/uploads/2019/06/SNOWFEST-FLYER-2026.pdf',
);
const CO_RINKS = src(
  'Town of Cornwall — Outdoor Rinks (page last changed January 2020)',
  'https://cornwallpe.ca/outdoorrinks/',
);

/** Everything not passed is unknown or absent. */
function rink({ sources, ...rest }) {
  return {
    kind: 'unknown',
    sheets: 1,
    boards: 'unknown',
    cost: 'unknown',
    maintainer: 'city',
    status: 'seasonal',
    url: sources[0].url,
    sources,
    ...rest,
  };
}

const HELMET = 'Everyone on the ice must wear a CSA-approved helmet.';

const charlottetown = (rest) => rink({ city: 'Charlottetown', phone: '902-368-1025', sources: [CH, CH_OPEN], ...rest });

// The city calls only Founders' Hall artificial ice. The rest stay open "as long
// as weather conditions permit", which BUILDING.md maps to natural.
const hockeyRink = ({ times, notes, ...rest }) =>
  charlottetown({
    kind: 'natural',
    boards: 'full',
    pickup: true,
    stick_and_puck: true,
    hours_note: `Open ice except ${times}, which is recreational skating only (2026 season). The city posts conditions on its Winter Recreation page.`,
    notes: `A rink with boards that depends on steady cold of about -6 °C (21 °F). Sticks and pucks are allowed outside the recreational skating times. ${HELMET}${notes ? ` ${notes}` : ''}`,
    ...rest,
  });

const AFTERNOON = '1–3 p.m. and 6–7 p.m. daily';

const stratford = (rest) =>
  rink({
    city: 'Stratford',
    phone: '902-569-6250',
    sources: [ST, ST_CBC],
    kind: 'flooded',
    hours_note:
      'Closed 10 p.m. to 6 a.m. daily. Stay off until the town posts that it is open; a closure sign at the rink overrides the website.',
    ...rest,
  });

const STRATFORD =
  'CBC (Jan. 2025) describes the town’s rinks as a plastic liner surrounded by boards, then flooded; the town calls the ice natural. Helmets are required. Unsupervised.';

const ALL = [
  charlottetown({
    id: 'ca-pe-charlottetown-founders-hall',
    name: 'Founders’ Hall Greenspace Rink',
    address: '8 Lower Prince St',
    q: 'Founders Food Hall, Charlottetown',
    sources: [CH, CH_OPEN, CH_FOUNDERS],
    kind: 'refrigerated',
    boards: 'none',
    size_ft: { length: 140, width: 60 },
    cost: 'free',
    pickup: false,
    stick_and_puck: false,
    hours_note: 'Daily 10 a.m. to 10 p.m. (2026 season). The city posts conditions on its Winter Recreation page.',
    notes: `A portable artificial-ice rink without boards, for recreational skating only: no sticks or pucks. ${HELMET} "Free" is from the city’s January 2025 opening notice. The map pin is the food hall beside the greenspace.`,
  }),
  hockeyRink({
    id: 'ca-pe-charlottetown-elmer-macfadyen',
    name: 'Elmer MacFadyen Memorial Recreational Complex Rink',
    address: '55 MacRae Dr',
    q: '55 MacRae Drive, Charlottetown',
    size_ft: { length: 150, width: 60 },
    times: 'Sundays 2–4 p.m.',
  }),
  hockeyRink({
    id: 'ca-pe-charlottetown-gordie-griffin',
    name: 'Gordie Griffin Multi-Sport Facility Rink',
    address: '199 Patterson Dr',
    q: '199 Patterson Drive, Charlottetown',
    size_ft: { length: 140, width: 60 },
    times: AFTERNOON,
  }),
  hockeyRink({
    id: 'ca-pe-charlottetown-west-royalty',
    name: 'West Royalty Community Centre Multi-Sport Facility Rink',
    address: '1 Kirkdale Rd',
    q: 'West Royalty Community Centre, Charlottetown',
    size_ft: { length: 140, width: 60 },
    times: AFTERNOON,
    notes: 'The map pin is the community centre.',
  }),
  hockeyRink({
    id: 'ca-pe-charlottetown-mulberry-park',
    name: 'Mulberry Park Multi-Sport Facility Rink',
    address: '7 Mulberry Ave',
    q: '7 Mulberry Avenue, Charlottetown',
    size_ft: { length: 140, width: 60 },
    times: AFTERNOON,
    notes: 'The boards are a dasher board system.',
  }),
  hockeyRink({
    id: 'ca-pe-charlottetown-winsloe-lions-club',
    name: 'Winsloe Lions Club Multi-Sport Facility Rink',
    address: '14 Campbell Rd',
    q: '14 Campbell Road, Charlottetown',
    size_ft: { length: 140, width: 60 },
    times: '11 a.m.–1 p.m. and 7–9 p.m. daily',
    notes: 'The city lists it as an operational partnership.',
  }),

  rink({
    id: 'ca-pe-summerside-schurman-park',
    name: 'Schurman Park Rink',
    address: 'Schurman Park',
    city: 'Summerside',
    q: 'Schurman Park, Summerside',
    sources: [SU, SU_CBC],
    kind: 'flooded',
    boards: 'full',
    cost: 'free',
    pickup: true,
    phone: '902-432-1234',
    hours_note: 'Opening depends on the weather; updates are on the Active Living Summerside Facebook page.',
    notes:
      'Beside the Queen Elizabeth Park oval. Listed for free public skating in February 2026. CBC (2017) calls it an outdoor hockey rink, flooded, with retired boards from Eastlink Arena. The map pin is the middle of the park.',
  }),
  rink({
    id: 'ca-pe-summerside-queen-elizabeth-park-oval',
    name: 'Queen Elizabeth Park Oval',
    address: 'Queen Elizabeth Park, 195 Summer St',
    city: 'Summerside',
    q: 'Queen Elizabeth Park, Summerside',
    sources: [SU, SU_STARS],
    kind: 'natural',
    cost: 'free',
    phone: '902-432-1234',
    hours_note: 'Opening depends on the weather; updates are on the Active Living Summerside Facebook page.',
    notes:
      'An open skating oval beside the Schurman Park rink, listed for free public skating in February 2026. During the February 2025 festival, skates could be borrowed at Credit Union Place for a deposit. The map pin is the middle of the park.',
  }),

  stratford({
    id: 'ca-pe-stratford-bunbury',
    name: 'Bunbury Outdoor Rink',
    address: 'Off Bunbury Rd, north of Cotton Park',
    q: 'Cotton Park, Stratford',
    sources: [ST, ST_FIELDS, ST_CBC],
    boards: 'full',
    pickup: true,
    notes: `Hockey, ringette and skating share the ice at all times. ${STRATFORD} The rink is on the walking trail between Cotton Park and Mason Road; the map pin is Cotton Park, just south of it.`,
  }),
  stratford({
    id: 'ca-pe-stratford-pondside-park-multi-use',
    name: 'Pondside Park Multi-Use Court Rink',
    address: 'Pondside Park, off Keppoch Rd',
    q: 'Pondside Park, Stratford',
    pickup: true,
    notes: `For hockey and ringette. ${STRATFORD} The map pin is the park, not the court.`,
  }),
  stratford({
    id: 'ca-pe-stratford-pondside-park-tennis-courts',
    name: 'Pondside Park Tennis Court Rink',
    address: 'Pondside Park, off Keppoch Rd',
    q: 'Pondside Park, Stratford',
    pickup: false,
    stick_and_puck: false,
    notes: `Skating only, no hockey. ${STRATFORD} The map pin is the park, not the courts.`,
  }),

  rink({
    id: 'ca-pe-cornwall-terry-fox',
    name: 'Terry Fox Sports Complex Rinks',
    address: 'Terry Fox Sports Complex',
    city: 'Cornwall',
    q: 'Terry Fox Sports Complex, Cornwall',
    sources: [CO_GUIDE, CO_FALL, CO_SNOWFEST, CO_RINKS],
    kind: 'natural',
    sheets: 2,
    pickup: true,
    phone: '902-566-2354',
    hours_note: 'Daily 1–9 p.m. in the Winter 2025 guide; an older town page says 1–10 p.m., weather permitting.',
    notes:
      'Two rinks next to Eliot River School. The Winter 2025 guide says one is for hockey and one for skating, and lists shinny here; the older town page says the rinks are for hockey. The map pin is the middle of the complex.',
  }),
  rink({
    id: 'ca-pe-cornwall-town-hall',
    name: 'Cornwall Town Hall Rink',
    address: 'Cornwall Town Hall, 15 Mercedes Dr',
    city: 'Cornwall',
    sources: [CO_GUIDE, CO_SNOWFEST, CO_RINKS],
    kind: 'natural',
    pickup: false,
    phone: '902-566-2354',
    notes: 'Skating only. The Snowfest 2026 flyer lists a skate at Town Hall.',
  }),
];

/** Sourced, but there is nothing to geocode that would land on the rink. */
const BLOCKED = {
  'ca-pe-cornwall-town-hall':
    'The town hall’s current address, 15 Mercedes Drive, comes back as a whole street, and OpenStreetMap still has the town hall at 39 Lowther Drive, its earlier address. The town says only "Town Hall" for the rink.',
};

export const region = {
  file: 'ca-pe',
  region: 'PE',
  country: 'CA',
  timezone: 'America/Halifax',
  records: ALL.filter((r) => !BLOCKED[r.id]),
  pending: ALL.filter((r) => BLOCKED[r.id]).map((r) => ({ ...r, region: 'PE', country: 'CA', blocked_on: BLOCKED[r.id] })),
};
