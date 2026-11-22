// Connecticut. Two downtown rinks, each read from the organisation that runs
// it. Neither page says whether the ice is chilled or flooded, so `kind` is
// 'unknown' for both, and neither calls itself a hockey rink.
//
// What the first pass could not establish is written down in
// scripts/places.mjs: New Haven's Ralph Walker rink (its operator's site now
// says it has moved to Bridgeport), Stamford's Harbor Point rink (no page of its
// own this season), and pond skating in West Hartford and Waterbury that only
// old round-ups mention. Search results for "Waterbury outdoor rink" are mostly
// Waterbury, *Vermont* — Anderson Park and Crossett Brook are not in this state.
//
// The second batch (2026-11-21) added four town-run rinks. Simsbury Farms Ice
// Rink is `refrigerated` on the town's own bid documents (a refrigeration
// condensing-unit replacement), and the 2016 shelter bid calls it "a covered
// outdoor facility" — roofed, open-air. New Britain's parks page lists
// "Ice skating (seasonal)" at Martha Hart and Stanley Quarter parks and says
// nothing else about it, so both are bare records. Litchfield Park & Rec's
// rink is behind Town Hall. Greenwich (Hamill is listed as an indoor rink),
// Norwalk and Danbury had no outdoor ice; see CLOSED in scripts/places.mjs.
const READ = '2026-11-20';
const READ2 = '2026-11-21';

const SIMSBURY_FACILITY = {
  name: 'Simsbury Culture, Parks and Recreation — Simsbury Farms Ice Rink',
  url: 'https://simsburyct.myrec.com/info/facilities/details.aspx?ActivityID=140125',
  retrieved: READ2,
};

const SIMSBURY_BROCHURE = {
  name: 'Simsbury Farms Ice Rink brochure 2026–2027 (PDF)',
  url: 'https://simsburyct.myrec.com/documents/simsbury_farms_ice_rink_brochure_20262027.pdf',
  retrieved: READ2,
};

const SIMSBURY_SHELTER_BID = {
  name: 'Town of Simsbury — Invitation to Bid, Simsbury Farms Ice Rink Shelter Construction',
  url: 'https://www.simsbury-ct.gov/DocumentCenter/View/1737',
  retrieved: READ2,
};

const SIMSBURY_REFRIG_BID = {
  name: 'Town of Simsbury — Invitation to Bid, Ice Rink Refrigeration Condensing Unit Replacement',
  url: 'https://www.simsbury-ct.gov/DocumentCenter/View/1954',
  retrieved: READ2,
};

const NEW_BRITAIN_PARKS = {
  name: 'City of New Britain — Parks',
  url: 'https://www.newbritainct.gov/visit-nb/parkshtm',
  retrieved: READ2,
};

const LITCHFIELD_RINK_OPEN = {
  name: 'Town of Litchfield Park & Recreation — Skating Rink Open! (Jan. 16, 2025)',
  url: 'https://www.townoflitchfieldct.gov/articles/skating-rink-open',
  retrieved: READ2,
};

const LITCHFIELD_KIDS_SKATE = {
  name: 'Town of Litchfield Park & Recreation — Kids Ice Skating, Monday, February 16th (2026)',
  url: 'https://www.townoflitchfieldct.gov/articles/kids-ice-skating---monday-february-16th',
  retrieved: READ2,
};

/** A New Britain park the city lists with "Ice skating (seasonal)" and nothing more. */
function newBritain({ slug, name, address, notes }) {
  return {
    id: `us-ct-new-britain-${slug}`,
    name,
    address,
    city: 'New Britain',
    q: `${name}, New Britain, Connecticut`,
    kind: 'unknown',
    sheets: 1,
    boards: 'unknown',
    cost: 'unknown',
    maintainer: 'city',
    notes,
    url: NEW_BRITAIN_PARKS.url,
    sources: [NEW_BRITAIN_PARKS],
    status: 'seasonal',
  };
}

const WINTERFEST = {
  name: 'Winterfest Hartford (iQuilt Partnership)',
  url: 'https://www.winterfesthartford.com/',
  retrieved: READ,
};

const HARTFORD_COM = {
  name: 'Hartford.com — Winterfest Hartford',
  url: 'https://hartford.com/calendar/winterfest-hartford-379/',
  retrieved: READ,
};

const MILL_RIVER = {
  name: 'Mill River Park Collaborative — Cohen Skating Center',
  url: 'https://millriverpark.org/the-park/cohen-skating-center/',
  retrieved: READ,
};

export const region = {
  file: 'us-ct',
  region: 'CT',
  country: 'US',
  timezone: 'America/New_York',
  records: [
    {
      id: 'us-ct-hartford-winterfest-bushnell-park',
      name: 'Winterfest Hartford Rink',
      address: 'Bushnell Park, beside the Pump House',
      city: 'Hartford',
      // The page gives 60 Elm Street "for GPS"; a house number on Elm risks a
      // street midpoint, and the rink is in the park itself.
      q: 'Bushnell Park, Hartford, Connecticut',
      kind: 'unknown',
      sheets: 1,
      boards: 'none',
      skate_rental: true,
      cost: 'free',
      cost_note: 'Free skating, free skate rentals and free learn-to-skate classes.',
      season: { opens: '11-27', closes: '01-03' },
      hours_note: 'Tuesdays through Sundays, 11 am – 8 pm. The 2026–27 run is November 27 to January 3.',
      maintainer: 'private',
      notes:
        'A seasonal rink in Bushnell Park produced by the iQuilt Partnership, a nonprofit. Free street parking on Elm Street (Trinity Street to Pulaski Circle) and Jewell Street while it runs.',
      url: WINTERFEST.url,
      sources: [WINTERFEST, HARTFORD_COM],
      status: 'seasonal',
    },
    {
      id: 'us-ct-stamford-cohen-skating-center',
      name: 'Cohen Skating Center at Mill River Park',
      city: 'Stamford',
      q: 'Mill River Park, Stamford, Connecticut',
      kind: 'unknown',
      sheets: 1,
      boards: 'none',
      cost: 'unknown',
      cost_note: 'The park sells tickets, but the page gives no price.',
      hours_note: 'The page says the rink reopens in late November; no opening day had been posted when it was read.',
      maintainer: 'private',
      phone: '203-989-0321',
      notes:
        'The rink at the Cohen Display Fountain in downtown Stamford, run by the Mill River Park Collaborative, a nonprofit. Rink rentals are available.',
      url: MILL_RIVER.url,
      sources: [MILL_RIVER],
      status: 'seasonal',
    },
    {
      id: 'us-ct-simsbury-farms-ice-rink',
      name: 'Simsbury Farms Ice Rink',
      address: '100 Old Farms Rd., West Simsbury',
      city: 'Simsbury',
      // Old Farms Road is long; the rink is part of the Simsbury Farms complex.
      q: 'Simsbury Farms, Simsbury, Connecticut',
      kind: 'refrigerated',
      sheets: 1,
      boards: 'unknown',
      skate_rental: true,
      pickup: true,
      cost: 'fee',
      cost_note:
        'Public skating $6 residents, $8 non-residents; skate rental $5, sharpening $5. Season passes from $55 (individual, resident). Rink rental from $310 an hour.',
      hours_note:
        'Opened for the 2026–27 season on November 2. Public skating Monday–Friday 10 am–noon and Sunday 2:15–4:15 pm. Closed for public activities on November 11.',
      maintainer: 'city',
      phone: '860-658-3836',
      notes:
        'A roofed, open-air town rink at Simsbury Farms, run by Simsbury Culture, Parks and Recreation. Adult pick-up hockey (18+) is one of its programs; no hockey sticks during public skating. Learn-to-skate classes on Sundays.',
      url: SIMSBURY_FACILITY.url,
      sources: [SIMSBURY_FACILITY, SIMSBURY_BROCHURE, SIMSBURY_SHELTER_BID, SIMSBURY_REFRIG_BID],
      status: 'seasonal',
    },
    newBritain({
      slug: 'martha-hart-park',
      name: 'Martha Hart Park',
      address: '135 Corbin Ave.',
      notes:
        'The city lists "Ice skating (seasonal)" among this park’s features, with a fishing pond, ball diamonds and a basketball court. It does not say where on the park the ice is or how it is made.',
    }),
    newBritain({
      slug: 'stanley-quarter-park',
      name: 'Stanley Quarter Park',
      address: '451 Blake Rd.',
      notes:
        'The city lists "Ice skating (seasonal)" among this park’s features, with a children’s fishing pond, a skate park and a walking path. It does not say where on the park the ice is or how it is made.',
    }),
    {
      id: 'us-ct-litchfield-town-hall-rink',
      name: 'Litchfield Town Skating Rink',
      address: 'Behind Litchfield Town Hall',
      city: 'Litchfield',
      q: 'Litchfield Town Hall, Litchfield, Connecticut',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      cost: 'unknown',
      hours_note:
        'Opens when the weather allows; in 2025 Park & Rec announced it open on January 16. No 2026–27 opening had been posted when the pages were read.',
      maintainer: 'city',
      notes:
        'A town skating rink "located behind Litchfield Town Hall", announced by Litchfield Park & Recreation. Park & Rec also held a kids’ ice-skating morning at Community Field on Feb. 16, 2026; the flyer does not say whether that is the same rink.',
      url: LITCHFIELD_RINK_OPEN.url,
      sources: [LITCHFIELD_RINK_OPEN, LITCHFIELD_KIDS_SKATE],
      status: 'seasonal',
    },
  ],
  pending: [],
};
