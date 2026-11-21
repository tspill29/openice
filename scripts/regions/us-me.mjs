// Maine. Ten weather-dependent rinks in Portland, Brunswick, Bangor and
// Augusta, each read from the city's or town's own pages on 2026-11-21.
//
// `kind`: Portland's three named ponds are 'pond' — the city calls each a
// pond it keeps groomed. Brunswick's pages say "natural ice" for all three of
// its rinks, so those are 'natural'. Everything else says nothing about how
// the ice is made and is 'unknown'.
//
// `cost` is 'unknown' throughout: no page here gives a price, and silence is
// not "free".
//
// Lewiston and Camden were checked and have no current published outdoor ice;
// see CLOSED in scripts/places.mjs.
const READ = '2026-11-21';

const PORTLAND = {
  name: 'City of Portland Parks, Recreation & Facilities — Ice Skating',
  url: 'https://portlandmaine.gov/ice-skating',
  retrieved: READ,
};

const BRUNSWICK_WINTER = {
  name: 'Brunswick Parks & Recreation — Winter Activities',
  url: 'https://brunswickme.gov/463/Winter-Activities',
  retrieved: READ,
};

const BRUNSWICK_MALL = {
  name: 'Town of Brunswick — Mall Ice Skating Rink',
  url: 'https://brunswickme.gov/Facilities/Facility/Details/-47',
  retrieved: READ,
};

const BRUNSWICK_LISHNESS = {
  name: 'Town of Brunswick — Lishness Hockey Rink',
  url: 'https://brunswickme.gov/Facilities/Facility/Details/-46',
  retrieved: READ,
};

const BRUNSWICK_COFFIN = {
  name: 'Town of Brunswick — Coffin Pond Ice Skating Rink',
  url: 'https://brunswickme.gov/Facilities/Facility/Details/-54',
  retrieved: READ,
};

const BANGOR = {
  name: 'City of Bangor Parks & Recreation — Parks & Amenities',
  url: 'https://bangormaine.gov/714/Parks-Amenities',
  retrieved: READ,
};

const AUGUSTA_Q3 = {
  name: 'City of Augusta — 2026 Third Quarter Report (Parks, published Oct. 20, 2026)',
  url: 'https://www.augustamaine.gov/Archive/ViewFile/Item/406',
  retrieved: READ,
};

const AUGUSTA_PARKS = {
  name: 'City of Augusta — Parks',
  url: 'https://www.augustamaine.gov/224/Parks',
  retrieved: READ,
};

const PORTLAND_PHONE = '207-808-5400';
const PORTLAND_NOTE = 'The city posts daily conditions for its skating ponds on a map on the ice-skating page. Skating is at your own risk.';

const BRUNSWICK_PHONE = '207-725-6656';
const BRUNSWICK_HOURS = 'Dawn to 10 pm when open. The town posts each rink’s status on its Winter Activities page.';

function portland({ slug, name, q, kind, sheets, notes }) {
  return {
    id: `us-me-portland-${slug}`,
    name,
    city: 'Portland',
    q,
    kind,
    sheets: sheets ?? 1,
    boards: 'unknown',
    cost: 'unknown',
    maintainer: 'city',
    phone: PORTLAND_PHONE,
    notes,
    url: PORTLAND.url,
    sources: [PORTLAND],
    status: 'seasonal',
  };
}

export const region = {
  file: 'us-me',
  region: 'ME',
  country: 'US',
  timezone: 'America/New_York',
  records: [
    portland({
      slug: 'deering-oaks-pond',
      name: 'Deering Oaks Pond',
      q: 'Deering Oaks, Portland, Maine',
      kind: 'pond',
      notes: `City crews keep the pond cleared and groomed, but it doubles as a stormwater basin that rises and falls with rain and melt, so conditions vary. ${PORTLAND_NOTE}`,
    }),
    portland({
      slug: 'payson-park',
      name: 'Payson Park Skating Pond',
      q: 'Payson Park, Portland, Maine',
      kind: 'pond',
      notes: `A 0.6-acre pond across from the tennis courts off Catafalque Drive, maintained through the winter, beside a sledding hill and terrain park. ${PORTLAND_NOTE}`,
    }),
    portland({
      slug: 'ludlow-pond',
      name: 'Ludlow Pond',
      q: 'Ludlow Pond, Portland, Maine',
      kind: 'pond',
      notes: `Built as a skating pond in 1932 in Deering Center and regularly maintained for skating by city crews. ${PORTLAND_NOTE}`,
    }),
    portland({
      slug: 'riverside-golf-course',
      name: 'Riverside Golf Course Rinks',
      q: 'Riverside Golf Course, Portland, Maine',
      kind: 'unknown',
      sheets: 2,
      notes: `Two large outdoor rinks on the city golf course, alongside ski trails and sledding. No rental equipment; the grille and its bathrooms are closed for the season, with portable toilets in the lots. ${PORTLAND_NOTE}`,
    }),

    {
      id: 'us-me-brunswick-mall',
      name: 'Mall Ice Skating Rink',
      address: 'Maine Street',
      city: 'Brunswick',
      // Maine Street is long; ask for the park.
      q: 'Brunswick Lower Mall, Brunswick, Maine',
      kind: 'natural',
      sheets: 1,
      boards: 'unknown',
      lights: true,
      stick_and_puck: true,
      cost: 'unknown',
      hours_note: `${BRUNSWICK_HOURS} No hockey Mon–Fri 3–6 pm or Sat–Sun 10 am–5 pm.`,
      maintainer: 'city',
      phone: BRUNSWICK_PHONE,
      notes: 'A lighted natural-ice rink on the Lower Mall lawn downtown, made only when the weather allows.',
      url: BRUNSWICK_MALL.url,
      sources: [BRUNSWICK_MALL, BRUNSWICK_WINTER],
      status: 'seasonal',
    },
    {
      id: 'us-me-brunswick-lishness',
      name: 'Lishness Hockey Rink',
      address: 'Pine Tree Road',
      city: 'Brunswick',
      q: 'Lishness Park, Brunswick, Maine',
      kind: 'natural',
      sheets: 1,
      boards: 'full',
      lights: true,
      cost: 'unknown',
      hours_note: `${BRUNSWICK_HOURS} Midcoast Youth Hockey practices Tue and Thu 6–9 pm and Sat 6–10 am.`,
      maintainer: 'city',
      phone: BRUNSWICK_PHONE,
      notes: 'A lighted seasonal hockey rink on Sewer District land next to its facility, off Riverview Drive. There is a privy near the concession stand.',
      url: BRUNSWICK_LISHNESS.url,
      sources: [BRUNSWICK_LISHNESS, BRUNSWICK_WINTER],
      status: 'seasonal',
    },
    {
      id: 'us-me-brunswick-coffin-pond',
      name: 'Coffin Pond Ice Skating Rink',
      address: 'River Road',
      city: 'Brunswick',
      q: 'Coffin Pond, Brunswick, Maine',
      kind: 'natural',
      sheets: 1,
      boards: 'unknown',
      lights: true,
      cost: 'unknown',
      hours_note: `${BRUNSWICK_HOURS} The facility page says lighted until 8 pm.`,
      maintainer: 'city',
      phone: BRUNSWICK_PHONE,
      notes: 'Made in the parking-lot area of the Coffin Pond Recreation Area, about ¾ mile from Route One, across from the Brunswick Golf Club.',
      url: BRUNSWICK_COFFIN.url,
      sources: [BRUNSWICK_COFFIN, BRUNSWICK_WINTER],
      status: 'seasonal',
    },

    {
      id: 'us-me-bangor-fairmount-park',
      name: 'Fairmount Park Rink',
      city: 'Bangor',
      q: 'Fairmount Park, Bangor, Maine',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      cost: 'unknown',
      maintainer: 'city',
      phone: '207-992-4490',
      notes: 'The city lists a wintertime outdoor skating rink at Fairmount Park, between Royal Rd and Norway Rd on the west side. No hours are published.',
      url: BANGOR.url,
      sources: [BANGOR],
      status: 'seasonal',
    },

    {
      id: 'us-me-augusta-mill-park',
      name: 'Mill Park Community Ice Rink',
      city: 'Augusta',
      q: 'Mill Park, Augusta, Maine',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      lights: true,
      cost: 'unknown',
      maintainer: 'city',
      notes: 'One of two community rinks the Parks bureau prepares each winter, with evening lighting. The park is next to the city dog park. No hours are published.',
      url: AUGUSTA_PARKS.url,
      sources: [AUGUSTA_Q3, AUGUSTA_PARKS],
      status: 'seasonal',
    },
    {
      id: 'us-me-augusta-williams-park',
      name: 'Williams Park Community Ice Rink',
      city: 'Augusta',
      q: 'Williams Park, Augusta, Maine',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      lights: true,
      cost: 'unknown',
      maintainer: 'city',
      notes: 'One of two community rinks the Parks bureau prepares each winter, with evening lighting, in the park off Bangor Street. No hours are published.',
      url: AUGUSTA_PARKS.url,
      sources: [AUGUSTA_Q3, AUGUSTA_PARKS],
      status: 'seasonal',
    },
  ],
  pending: [],
};
