// Maine. Ten weather-dependent rinks in Portland, Brunswick, Bangor and
// Augusta, each read from the city's or town's own pages on 2026-11-21.
//
// `kind`: Portland's three named ponds are 'pond' — the city calls each a
// pond it keeps groomed. Brunswick's pages say "natural ice" for all three of
// its rinks, so those are 'natural'. Everything else says nothing about how
// the ice is made and is 'unknown'.
//
// `cost` is 'unknown' except Kennebunk, whose page says "free ice skating".
// No other page gives a price, and silence is not "free".
//
// Lewiston and Camden were checked and have no current published outdoor ice;
// see CLOSED in scripts/places.mjs.
//
// Added 2026-11-22: Scarborough (2), Kennebunk, Bath, Rangeley and Waterville,
// each from the town's or city's own page. Rangeley and Waterville rest on
// one-line town listings and are in PARTIAL. Presque Isle's city and Rec &
// Parks pages mention no rink, so it is in PARTIAL with no record.
//
// Added 2026-11-23: the Sugarloaf Outdoor Center rink in Carrabassett Valley,
// from Sugarloaf's own pages; it publishes prices, so `cost` is 'fee'. Orono's
// Municipal Ice Rink is named in the town's Dec. 2026–Feb. 2027 Orono Observer
// and on its Parks and Open Areas page, but no town page says where it is, so
// it is parked in `pending`.
const READ = '2026-11-21';
const READ2 = '2026-11-22';
const READ3 = '2026-11-23';

const SUGARLOAF_SKATING = {
  name: 'Sugarloaf — Ice Skating',
  url: 'https://www.sugarloaf.com/winter-activities/ice-skating',
  retrieved: READ3,
};

const SUGARLOAF_OC = {
  name: 'Sugarloaf — Sugarloaf Outdoor Center',
  url: 'https://www.sugarloaf.com/experience/sugarloaf-outdoor-center',
  retrieved: READ3,
};

const ORONO_OBSERVER = {
  name: 'Town of Orono — Orono Observer, Vol. 33.4 (December–January–February 2027)',
  url: 'https://www.orono.org/ArchiveCenter/ViewFile/Item/244',
  retrieved: READ3,
};

const ORONO_PARKS = {
  name: 'Town of Orono — Parks and Open Areas',
  url: 'https://www.orono.org/602/Parks-and-Open-Areas',
  retrieved: READ3,
};

const SCARBOROUGH = {
  name: 'Scarborough Community Services — Skating Ponds',
  url: 'https://www.scarboroughmaine.org/departments/community-services/beaches-parks-trails/skating-ponds',
  retrieved: READ2,
};

const KENNEBUNK = {
  name: 'Town of Kennebunk — Ice Rink',
  url: 'https://kennebunkmaine.us/595',
  retrieved: READ2,
};

const BATH = {
  name: 'City of Bath Parks, Recreation & Cemeteries — Goddards Pond Ice Skating',
  url: 'https://www.cityofbathmaine.gov/Departments/Parks-Recreation-Cemeteries/Parks-Facilities/Goddards-Pond',
  retrieved: READ2,
};

const BATH_FACILITIES = {
  name: 'City of Bath Parks, Recreation & Cemeteries — Parks Facilities',
  url: 'https://www.cityofbathmaine.gov/Departments/Parks-Recreation-Cemeteries/Parks-Facilities',
  retrieved: READ2,
};

const RANGELEY = {
  name: 'Town of Rangeley — Parks & Recreation',
  url: 'https://www.townofrangeley.com/226/Parks-Recreation',
  retrieved: READ2,
};

const WATERVILLE = {
  name: 'City of Waterville — Things to Do in Waterville FAQs',
  url: 'https://www.waterville-me.gov/m/faq?cat=17',
  retrieved: READ2,
};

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

    {
      id: 'us-me-scarborough-municipal-pond',
      name: 'Scarborough Municipal Skating Pond',
      address: '20 Municipal Drive',
      city: 'Scarborough',
      q: '20 Municipal Drive, Scarborough, Maine',
      kind: 'unknown',
      sheets: 2,
      boards: 'unknown',
      lights: true,
      cost: 'unknown',
      hours_note: 'Last season: Mon–Fri 10 am–9 pm, Sat–Sun 9 am–9 pm, weather permitting; the pond lights go off at 9 pm. Status is posted daily on the town page and pinned on the Community Services Facebook page.',
      maintainer: 'city',
      phone: '207-730-4150',
      notes: 'Behind the brick maintenance building, between the high school fields and Wentworth School. The pond is split in two and the back section is mainly for hockey. Park at Wentworth School or along the high school fields and tennis courts. Benches for changing skates.',
      url: SCARBOROUGH.url,
      sources: [SCARBOROUGH],
      status: 'seasonal',
    },
    {
      id: 'us-me-scarborough-wentworth-rink',
      name: 'Wentworth Drive Ice Rink',
      address: 'Wentworth Drive',
      city: 'Scarborough',
      // Wentworth Drive is a street; ask for the school beside the courts.
      q: 'Wentworth School, Scarborough, Maine',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      cost: 'unknown',
      maintainer: 'city',
      phone: '207-730-4150',
      notes: 'A 60 × 100 ft rink added for 2025–26 next to the tennis courts on Wentworth Drive. Skating only: the town says hockey is not permitted here and sends players to the back pond at 20 Municipal Drive.',
      url: SCARBOROUGH.url,
      sources: [SCARBOROUGH],
      status: 'seasonal',
    },

    {
      id: 'us-me-bath-goddards-pond',
      name: 'Goddards Pond',
      address: '2 Marshall Street',
      city: 'Bath',
      q: 'Goddards Pond, Bath, Maine',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      lights: true,
      cost: 'unknown',
      hours_note: 'Lit daily 4–9 pm, weather permitting. Warming hut 4–8 pm weekdays, noon–8 pm weekends. Open/closed is posted on the building and the department Facebook page.',
      maintainer: 'city',
      phone: '207-443-8330',
      notes: 'A 2.83-acre multi-use site used for skating and hockey in winter, with pond hockey goals, a warming hut, limited concessions, bathrooms and music. Limited parking. Skate sharpening ($5) and a free seasonal skate loaner program at Parks & Recreation, 4 Sheridan Road.',
      url: BATH.url,
      sources: [BATH, BATH_FACILITIES],
      status: 'seasonal',
    },

    {
      id: 'us-me-rangeley-haley-pond-park',
      name: 'Haley Pond Park',
      city: 'Rangeley',
      q: 'Haley Pond Park, Rangeley, Maine',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      cost: 'unknown',
      // The town page says Parks & Recreation maintains all town parks.
      maintainer: 'city',
      phone: '207-864-3326',
      notes: 'The town lists ice skating among the park amenities. It publishes no hours, lighting or who makes the ice.',
      url: RANGELEY.url,
      sources: [RANGELEY],
      status: 'seasonal',
    },

    {
      id: 'us-me-waterville-alfond-youth-center',
      name: 'Alfond Youth & Community Center Outdoor Rink',
      address: '126 North Street',
      city: 'Waterville',
      q: 'Alfond Youth Center, Waterville, Maine',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      cost: 'unknown',
      // A nonprofit youth center, not a city rink.
      maintainer: 'private',
      phone: '207-873-0684',
      notes: 'The city says there is a seasonal outdoor skating rink at the Alfond Youth Center and Boys & Girls Club. Neither the city nor the center publishes hours, size or price.',
      url: WATERVILLE.url,
      sources: [WATERVILLE],
      status: 'seasonal',
    },

    {
      id: 'us-me-carrabassett-valley-sugarloaf-outdoor-center',
      name: 'Sugarloaf Outdoor Center Ice Rink',
      city: 'Carrabassett Valley',
      q: 'Sugarloaf Outdoor Center, Carrabassett Valley, Maine',
      kind: 'unknown',
      sheets: 1,
      // Sugarloaf calls it an "NHL sized" skating rink, not a hockey rink.
      boards: 'unknown',
      cost: 'fee',
      skate_rental: true,
      pickup: true,
      hours_note:
        'Typically open mid-December to mid-March, weather permitting. Extended hours on Saturday nights (Family Skate Night). Pick-up hockey Thursdays 5–7 pm, ages 16+, $11, registration in person on the day.',
      maintainer: 'resort',
      phone: '207-237-6830',
      notes:
        'An NHL-sized outdoor rink at the Sugarloaf Outdoor Center, the resort’s Nordic center. Last posted prices: adult rink pass $15 ($20 weekends), juniors and seniors $10 ($15), children $5; skate rentals from $5; season pass $85. Sugarloaf says sticks and pucks are not allowed except at Thursday Hockey Night.',
      url: SUGARLOAF_SKATING.url,
      sources: [SUGARLOAF_SKATING, SUGARLOAF_OC],
      status: 'seasonal',
    },
  ],
  pending: [
    {
      id: 'us-me-orono-municipal-ice-rink',
      name: 'Orono Municipal Ice Rink',
      city: 'Orono',
      region: 'ME',
      country: 'US',
      kind: 'unknown',
      blocked_on:
        'No town page says where the rink is. The Orono Observer and the Parks and Open Areas page name it but give no location. A Feb. 2023 i95rocks.com post says it is behind Orono High School, but that is a radio round-up three seasons old. Needs a location from a town page or the Parks & Recreation Facebook page.',
      notes:
        'The town says it will announce the opening date, hours and rink updates on the Orono Parks and Recreation Facebook page once ice conditions allow. Parks & Recreation 207-889-6913.',
      sources: [ORONO_OBSERVER, ORONO_PARKS],
    },
    {
      id: 'us-me-kennebunk-waterhouse-center',
      name: 'Waterhouse Center Ice Rink',
      city: 'Kennebunk',
      region: 'ME',
      country: 'US',
      kind: 'unknown',
      blocked_on:
        'Not in OpenStreetMap under any name tried ("Waterhouse Center, Kennebunk, Maine", "Waterhouse Center, Kennebunk", "Waterhouse Center Pavilion, Kennebunk"); "Waterhouse, Kennebunk" returns only a bus stop on Grove Street. The town page gives no street address for the rink.',
      notes:
        'An open-sided 100 × 120 ft pavilion that the town turns into a free skating rink in winter, 8 am–8 pm daily, late November through March, weather permitting. No skate rentals. Parks & Recreation 207-985-2102 ext. 1335.',
      sources: [KENNEBUNK],
    },
  ],
};
