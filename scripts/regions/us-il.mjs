// Illinois: the Chicago Park District's six outdoor rinks, the suburban
// outdoor rinks the Sun-Times guide covers for 2026-27, and (batch 2) the park
// district rinks of Naperville, Rockford, Springfield and Aurora, and (batch 3)
// Schaumburg, Arlington Heights, Oak Park, Wilmette and Highland Park.
//
// `kind` is 'unknown' for most of these. None of the published pages says
// whether the surface is refrigerated or flooded, and that matters to a skater
// deciding whether a 40-degree week has taken the ice out, so it is left as a
// question rather than answered with a guess.
import { RETRIEVED } from '../sources.mjs';

const CPD = {
  name: 'Chicago Park District — Ice Rinks',
  url: 'https://www.chicagoparkdistrict.com/facilities/ice-rinks',
  retrieved: RETRIEVED,
};

const SUNTIMES = {
  name: 'Chicago Sun-Times — Where to ice skate in Chicago and the suburbs 2026',
  url: 'https://chicago.suntimes.com/things-to-do/2026/11/13/where-to-ice-skate-in-chicago-and-the-suburbs-2026',
  retrieved: RETRIEVED,
};

// Batch 2 (2026-11-22): downstate and the western suburbs, each from the
// operator's own page.
const READ_1122 = '2026-11-22';

const NAPERVILLE = {
  name: 'Naperville Park District — Winter Sports Facilities',
  url: 'https://napervilleparks.org/wintersportsfacilities',
  retrieved: READ_1122,
};

const ROCKFORD = {
  name: 'Nicholas Conservatory & Gardens (Rockford Park District) — Eclipse Lagoon',
  url: 'https://nicholasconservatory.com/lagoon',
  retrieved: READ_1122,
};

const SPRINGFIELD = {
  name: 'Springfield Park District — Outdoor Ice Skating',
  url: 'https://www.springfieldparks.org/locations/80/outdoor-ice-skating/springfield/location-details',
  retrieved: READ_1122,
};

const FVPD = {
  name: 'Fox Valley Park District — Winter Recreation and Operations (posted 2025-12-02)',
  url: 'https://www.foxvalleyparkdistrict.org/winter-recreation-and-operations/',
  retrieved: READ_1122,
};

// Batch 3 (2026-11-23): the north and northwest suburbs, each from the park
// district's own page.
const READ_1123 = '2026-11-23';

const SCHAUMBURG = {
  name: 'Schaumburg Park District — Ice Skating',
  url: 'https://parkfun.com/parks/ice-skating',
  retrieved: READ_1123,
};

const AHPD = {
  name: 'Arlington Heights Park District — Ice Rinks & Sled Hills',
  url: 'https://www.ahpd.org/ice-rinks-sled-hills/',
  retrieved: READ_1123,
};

const PDOP = {
  name: 'Park District of Oak Park — Outdoor Rinks',
  url: 'https://pdop.org/rinks-outdoor/',
  retrieved: READ_1123,
};

const WILMETTE = {
  name: 'Wilmette Park District — Outdoor Ice Rinks',
  url: 'https://wilmettepark.org/ice-skating-and-hockey/outdoor-ice-rinks/',
  retrieved: READ_1123,
};

const PDHP = {
  name: 'Park District of Highland Park — Outdoor Skating & Sledding',
  url: 'https://pdhp.org/?p=2149',
  retrieved: READ_1123,
};

const SKOKIE_2022 = {
  name: 'Skokie Park District — Old Orchard skating rink open for the winter (undated; its Friday, November 25 opening places it in 2022)',
  url: 'https://skokieparks.org/old-orchard-skating-rink-open-for-the-winter',
  retrieved: READ_1123,
};

const SCHAUMBURG_HOURS =
  "Sun.–Thu. 7 am–9 pm, Fri.–Sat. 7 am–11 pm when open. Skate only on a green flag, never a red one; the district posts each rink's status online.";

const AHPD_HOURS =
  'The district makes ice Dec. 15 to Feb. 15, weather permitting, and needs a long spell below freezing day and night with several inches of frost in the ground. Status is posted on the district page.';

/** An Arlington Heights Park District rink. No price is published. */
function ahpd({ slug, name, park, q, sheets = 1, boards = 'none', hockey, lights, notes }) {
  return {
    id: `us-il-arlington-heights-${slug}`,
    name,
    city: 'Arlington Heights',
    q: q ?? `${park}, Arlington Heights, IL`,
    // The district says it uses no refrigerant coils, but not how the ice is
    // laid down, so the method stays a question.
    kind: 'unknown',
    sheets,
    boards,
    ...(lights === undefined ? {} : { lights }),
    stick_and_puck: hockey,
    cost: 'unknown',
    season: { opens: '12-15', closes: '02-15' },
    hours_note: AHPD_HOURS,
    maintainer: 'district',
    notes,
    url: AHPD.url,
    sources: [AHPD],
    status: 'seasonal',
  };
}

const PDOP_NOTE =
  'The Park District fills the rink liner with water and waits for a stretch of below-20-degree days to freeze it; above freezing the ice cracks and the rink closes. Status is posted on the district page.';

/** A Park District of Oak Park liner rink. No price, hours or hockey rules published. */
function pdop({ slug, name, address, notes }) {
  return {
    id: `us-il-oak-park-${slug}`,
    name,
    address,
    city: 'Oak Park',
    q: `${address}, Oak Park, IL`,
    // "We fill the rink liners with a large layer of water": a flooded rink.
    kind: 'flooded',
    sheets: 1,
    boards: 'none',
    cost: 'unknown',
    hours_note: PDOP_NOTE,
    maintainer: 'district',
    phone: '708-725-2000',
    notes,
    url: PDOP.url,
    sources: [PDOP],
    status: 'seasonal',
  };
}

const WILMETTE_HOURS =
  'Ice-making needs ground frozen six inches deep and a week in the low teens, then takes up to a week. Work stops after Feb. 1 once the forecast says the ice cannot be kept.';

const NAPER_HOURS =
  'Typically opens on or after Dec. 15, and only after 72 hours at 15°F or below. Green flag open, red flag closed; status on the Rainout Line, 630-883-4242, or napervilleparks.org/cancellations.';

/** A Naperville Park District natural rink. The page gives no price. */
function naperville({ slug, name, address, q, lights, sheets = 1, boards = 'none', stickAndPuck, notes }) {
  return {
    id: `us-il-naperville-${slug}`,
    name,
    address,
    city: 'Naperville',
    q: q ?? `${address}, Naperville, IL`,
    // The page calls them "natural rinks that are dependent on weather conditions".
    kind: 'natural',
    sheets,
    boards,
    lights,
    stick_and_puck: stickAndPuck,
    cost: 'unknown',
    season: { opens: '12-15', closes: '02-15' },
    hours_note: NAPER_HOURS,
    maintainer: 'district',
    notes,
    url: NAPERVILLE.url,
    sources: [NAPERVILLE],
    status: 'seasonal',
  };
}

const SPRINGFIELD_HOURS =
  'Park District staff check the ice; skating is allowed once the "No Skating" signs come down. Obey them when posted.';

/** A Springfield Park District lagoon. No price, hours or amenities published. */
function springfield({ slug, name, park, notes }) {
  return {
    id: `us-il-springfield-${slug}`,
    name,
    city: 'Springfield',
    q: `${park}, Springfield, IL`,
    kind: 'pond',
    sheets: 1,
    boards: 'none',
    cost: 'unknown',
    hours_note: SPRINGFIELD_HOURS,
    maintainer: 'district',
    notes,
    url: SPRINGFIELD.url,
    sources: [SPRINGFIELD],
    status: 'seasonal',
  };
}

const FVPD_NOTE =
  'The Fox Valley Park District lays this rink out each December and waits for it to freeze. Informal and unsupervised; bring your own skates. The newest district page is from the 2025-26 season.';

const CPD_FREE = 'Admission is free. Skate rental is $7, any age.';
const CPD_REGISTER =
  'The Park District requires pre-registration for every open-skate session, released on a rolling basis — you cannot just turn up.';

/** A Chicago Park District outdoor rink. All but Maggie Daley are free to enter. */
function cpd({ slug, name, address, q, pickup, stickAndPuck, phone, notes }) {
  return {
    id: `us-il-chicago-${slug}`,
    name,
    address,
    city: 'Chicago',
    q: q ?? `${address}, Chicago, IL`,
    kind: 'unknown',
    sheets: 1,
    boards: 'none',
    skate_rental: true,
    ...(pickup === undefined ? {} : { pickup }),
    ...(stickAndPuck === undefined ? {} : { stick_and_puck: stickAndPuck }),
    cost: 'free',
    cost_note: CPD_FREE,
    season: { opens: '11-27', closes: '02-15' },
    hours_note: CPD_REGISTER,
    maintainer: 'district',
    ...(phone ? { phone } : {}),
    notes,
    url: CPD.url,
    sources: [CPD, SUNTIMES],
    status: 'seasonal',
  };
}

const records = [
  {
    id: 'us-il-chicago-maggie-daley',
    name: 'Maggie Daley Park Skating Ribbon',
    address: '337 E. Randolph St.',
    city: 'Chicago',
    q: '337 E Randolph St, Chicago, IL',
    kind: 'unknown',
    sheets: 1,
    boards: 'none',
    skate_rental: true,
    restrooms: true,
    cost: 'fee',
    cost_note:
      'With your own skates: free at the 11 am weekday session or the 8 am weekend session, $5 any other time. Rentals $17–$23 depending on the day.',
    season: { opens: '11-13', closes: '03-07' },
    hours_note: 'Reservations are strongly advised; walk-ups are not guaranteed once a session fills.',
    maintainer: 'district',
    phone: '312-552-3000',
    notes:
      'A quarter-mile curved ribbon through the pines rather than a rink, with a café and fire pits. Not somewhere to bring a stick.',
    url: CPD.url,
    sources: [CPD, SUNTIMES],
    status: 'seasonal',
  },
  cpd({
    slug: 'midway-plaisance',
    name: 'Midway Plaisance Ice Rink',
    address: '1130 Midway Plaisance North',
    // "Midway Plaisance North" finds nothing; without the "North" the geocoder
    // lands on the rink itself.
    q: '1130 Midway Plaisance, Chicago, IL',
    pickup: true,
    stickAndPuck: true,
    phone: '312-745-2470',
    notes:
      'The Park District rink with real hockey time: Stick & Puck sessions and five-on-five no-contact Pond Hockey, $8 for adults. Sits on the Midway in Hyde Park. Registration required for both.',
  }),
  cpd({
    slug: 'warren-park',
    name: 'Warren Park Ice Rink',
    address: '6601 N. Western Ave.',
    pickup: true,
    phone: '773-761-8663',
    notes:
      'Olympic-sized, in West Ridge, and the busiest of the Park District rinks. Runs Rat Hockey — pick-up games for a $10 fee.',
  }),
  cpd({
    slug: 'mckinley',
    name: 'McKinley Ice Rink',
    address: '2210 W. Pershing Rd.',
    notes: 'A neighbourhood Park District rink in McKinley Park. Nothing published says whether sticks are allowed.',
  }),
  cpd({
    slug: 'mt-greenwood',
    name: 'Mt. Greenwood Ice Rink',
    address: '3721 W. 111th St',
    notes: 'A neighbourhood Park District rink on the far south side. No hockey programming is listed.',
  }),
  cpd({
    slug: 'wentworth',
    name: 'Wentworth Ice Rink',
    address: '5625 S. Mobile Ave.',
    notes: 'A neighbourhood Park District rink in Garfield Ridge. No hockey programming is listed.',
  }),
  {
    id: 'us-il-chicago-gallagher',
    name: 'Gallagher Ice Rink',
    address: '3635 N. Clark St.',
    city: 'Chicago',
    q: '3635 N Clark St, Chicago, IL',
    kind: 'unknown',
    sheets: 1,
    boards: 'none',
    skate_rental: true,
    cost: 'fee',
    cost_note: 'Admission $8, skate rental $16. Residents of 60613, 60614, 60640 and 60657 pay $4 on Monday and Tuesday.',
    season: { opens: '11-20', closes: '12-31' },
    maintainer: 'private',
    phone: '773-388-8260',
    notes:
      'A holiday rink in Wrigleyville, part of the Winterland setup beside the ballpark. Six weeks only — it closes at New Year.',
    sources: [SUNTIMES],
    status: 'seasonal',
  },
  {
    id: 'us-il-rosemont-wolves',
    name: 'Chicago Wolves Ice Rink',
    address: '5501 Park Place',
    city: 'Rosemont',
    q: '5501 Park Place, Rosemont, IL',
    kind: 'unknown',
    sheets: 1,
    boards: 'none',
    skate_rental: true,
    cost: 'free',
    cost_note: 'Admission is free. Skate rental $8.',
    season: { opens: '11-29', closes: '01-31' },
    maintainer: 'private',
    phone: '847-349-5009',
    notes:
      'In the Parkway Bank Park entertainment block, reachable on the Blue Line, parking free with validation. Free to skate if you bring your own.',
    sources: [SUNTIMES],
    status: 'seasonal',
  },
  {
    id: 'us-il-evanston-arrington-lagoon',
    name: 'Arrington Lagoon Outdoor Ice Rink',
    address: '1700 Sheridan Rd.',
    city: 'Evanston',
    q: '1700 Sheridan Rd, Evanston, IL',
    kind: 'pond',
    sheets: 1,
    boards: 'none',
    warming_house: true,
    cost: 'unknown',
    hours_note:
      'Usually mid-December to mid-February, but the city makes no promises: it takes several days and nights of cold to build skateable ice.',
    maintainer: 'city',
    phone: '847-448-0034',
    notes:
      'Natural ice on the lagoon at Dawes Park, with a warming room and a café. Evanston posts the status in the Statusfy app under “Evanston Parks and Recreation”.',
    sources: [SUNTIMES],
    status: 'seasonal',
  },
  {
    id: 'us-il-glencoe-weinberg',
    name: 'Weinberg Family Recreation Center Ice Rink',
    address: '305 Randolph St.',
    city: 'Glencoe',
    q: '305 Randolph St, Glencoe, IL',
    kind: 'refrigerated',
    sheets: 1,
    boards: 'none',
    skate_rental: true,
    cost: 'fee',
    cost_note:
      '$12 a day for Glencoe residents, $24 for everyone else; rentals $5. Weekends need a season pass or a 10-visit punch pass.',
    season: { opens: '11-27', closes: '02-28' },
    maintainer: 'district',
    phone: '847-835-4440',
    notes:
      'Refrigerated, so the ice holds when the weather will not — the park district says as much. Three acres at Watts Park, and a good beginner sheet.',
    sources: [SUNTIMES],
    status: 'seasonal',
  },

  // ── Naperville ──
  naperville({
    slug: 'centennial-hockey',
    name: 'Centennial Park Hockey Rinks',
    address: '500 W. Jackson Ave.',
    // The house number returns the whole of Jackson Ave.; ask for the park.
    q: 'Centennial Park, Naperville, IL',
    lights: true,
    sheets: 2,
    // The page's "two boarded rinks", the only Naperville ice where hockey and
    // broomball are allowed.
    boards: 'full',
    stickAndPuck: true,
    notes:
      'The two boarded rinks at Centennial Park, the only place in the Naperville Park District where hockey and broomball are allowed. Lit until 10 pm by a push-button at the rink.',
  }),
  naperville({
    slug: 'centennial-skate',
    name: 'Centennial Park Free-Skate Rink',
    address: '500 W. Jackson Ave.',
    // The house number returns the whole of Jackson Ave.; ask for the park.
    q: 'Centennial Park, Naperville, IL',
    lights: true,
    stickAndPuck: false,
    notes: 'The third rink at Centennial Park, for free skating only: no sticks or pucks. Lit until 10 pm.',
  }),
  naperville({
    slug: 'nike-sports-complex',
    name: 'Nike Sports Complex Ice Rink',
    address: '288 W. Diehl Rd.',
    lights: true,
    stickAndPuck: false,
    notes: 'A lit Park District free-skating rink, open until 10 pm. No sticks or pucks — hockey is Centennial only.',
  }),
  naperville({
    slug: 'wolfs-crossing',
    name: "Wolf's Crossing Community Park Ice Rink",
    address: "3252 Wolf's Crossing Rd.",
    q: "Wolf's Crossing Community Park, Naperville, IL",
    lights: true,
    stickAndPuck: false,
    notes: 'A lit Park District free-skating rink on the south side, open until 10 pm. No sticks or pucks.',
  }),
  naperville({
    slug: 'gartner',
    name: 'Gartner Park Ice Rink',
    address: '524 W. Gartner Rd.',
    lights: false,
    stickAndPuck: false,
    notes: 'The one unlit Park District rink; it closes an hour after sunset. No sticks or pucks.',
  }),

  // ── Rockford ──
  {
    id: 'us-il-rockford-eclipse-lagoon',
    name: 'Eclipse Lagoon',
    city: 'Rockford',
    // The page gives no street address; ask for the conservatory it sits beside.
    q: 'Nicholas Conservatory & Gardens, Rockford, IL',
    kind: 'pond',
    sheets: 1,
    boards: 'none',
    nets: true,
    restrooms: true,
    skate_rental: true,
    pickup: true,
    stick_and_puck: true,
    cost: 'free',
    cost_note: 'Skating and hockey are free. Skate rental is $5 inside the conservatory, Tuesday–Sunday daytime only.',
    hours_note:
      'Daily 9 am–10 pm once the ice is 4–5 inches thick; staff check it every day. Status: 815-987-8858 (press 9 after hours).',
    maintainer: 'district',
    phone: '815-987-8858',
    notes:
      'A 500-foot lagoon in Sinnissippi Gardens. Hockey is allowed on the north end only, with goals first come, first served; heated restrooms in the pavilion. Unsupervised.',
    url: ROCKFORD.url,
    sources: [ROCKFORD],
    status: 'seasonal',
  },

  // ── Springfield ──
  springfield({
    slug: 'lincoln-park-lagoon',
    name: 'Lincoln Park Lagoon',
    park: 'Lincoln Park',
    notes: 'One of three Park District lagoons opened for skating when the ice is safe. Nothing published about sticks or amenities.',
  }),
  springfield({
    slug: 'southwind-park-lagoon',
    name: 'Southwind Park Lagoon',
    park: 'Southwind Park',
    notes: 'One of three Park District lagoons opened for skating when the ice is safe. Nothing published about sticks or amenities.',
  }),
  springfield({
    slug: 'washington-park-lagoon',
    name: 'Washington Park Lower Lagoon',
    park: 'Washington Park',
    notes: 'The lower lagoon at Washington Park, opened for skating when the ice is safe. Nothing published about sticks or amenities.',
  }),

  // ── Aurora ──
  {
    id: 'us-il-aurora-eola',
    name: 'Eola Community Center Ice Rink',
    address: '555 S. Eola Rd.',
    city: 'Aurora',
    q: '555 S Eola Rd, Aurora, IL',
    kind: 'unknown',
    sheets: 1,
    boards: 'none',
    skate_rental: false,
    cost: 'unknown',
    hours_note: 'Green flag open, red flag closed; the district posts each rink\'s status online.',
    maintainer: 'district',
    notes: FVPD_NOTE,
    url: FVPD.url,
    sources: [FVPD],
    status: 'seasonal',
  },
  {
    id: 'us-il-aurora-prisco',
    name: 'Prisco Community Center Ice Rink',
    address: '100 W. Illinois Ave.',
    city: 'Aurora',
    q: '100 W Illinois Ave, Aurora, IL',
    kind: 'unknown',
    sheets: 1,
    boards: 'none',
    skate_rental: false,
    cost: 'unknown',
    hours_note: 'Green flag open, red flag closed; the district posts each rink\'s status online.',
    maintainer: 'district',
    notes: `In McCullough Park. ${FVPD_NOTE}`,
    url: FVPD.url,
    sources: [FVPD],
    status: 'seasonal',
  },
  // ── Schaumburg ──
  {
    id: 'us-il-schaumburg-volkening-lake',
    name: 'Volkening Lake',
    address: '900 W. Schaumburg Rd.',
    city: 'Schaumburg',
    q: 'Volkening Lake, Schaumburg, IL',
    // The district's "one outdoor ice skating area that is inspected": the lake itself.
    kind: 'lake',
    sheets: 1,
    boards: 'none',
    cost: 'unknown',
    hours_note: SCHAUMBURG_HOURS,
    maintainer: 'district',
    notes:
      'Skating on the lake once the Park District has inspected the ice. Unsupervised; the warming shelter was closed when the page was last updated.',
    url: SCHAUMBURG.url,
    sources: [SCHAUMBURG],
    status: 'seasonal',
  },
  {
    id: 'us-il-schaumburg-timbercrest',
    name: 'Timbercrest Park Ice Rinks',
    address: '120 W. Beech Dr.',
    city: 'Schaumburg',
    q: 'Timbercrest Park, Schaumburg, IL',
    // "Man-made ice rinks that are made when conditions are favorable" — the
    // page does not say flooded or refrigerated.
    kind: 'unknown',
    sheets: 2,
    boards: 'none',
    cost: 'unknown',
    hours_note: SCHAUMBURG_HOURS,
    maintainer: 'district',
    notes:
      'Two rinks the Park District builds when the weather allows, with bleachers for spectators. Parking at Dirksen School and the north-side lot. Nothing published about hockey.',
    url: SCHAUMBURG.url,
    sources: [SCHAUMBURG],
    status: 'seasonal',
  },

  // ── Arlington Heights ──
  ahpd({
    slug: 'legacy-park',
    name: 'Legacy Park Ice Rink',
    park: 'Arlington Ridge Center',
    hockey: false,
    notes: 'A free-skate liner rink at Legacy Park, by the Arlington Ridge Center. The district designates every rink free skate or hockey; this one is free skate.',
  }),
  ahpd({
    slug: 'camelot',
    name: 'Camelot Park Hockey Rink',
    park: 'Camelot Park',
    hockey: true,
    lights: true,
    notes: 'A lit liner rink the district designates for hockey.',
  }),
  ahpd({
    slug: 'heritage',
    name: 'Heritage Park Ice Rinks',
    park: 'Heritage Park',
    sheets: 2,
    // "Free Skate/Hockey with Boards & Lights", "both rinks": a boarded hockey
    // rink beside a free-skate rink.
    boards: 'full',
    hockey: true,
    lights: true,
    notes: "Two lit rinks, free skate and a boarded hockey rink — the district's only boarded ice.",
  }),
  ahpd({
    slug: 'hickory-meadows',
    name: 'Hickory Meadows Hockey Rink',
    park: 'Hickory Meadows Park',
    hockey: true,
    lights: true,
    notes: 'A lit liner rink the district designates for hockey.',
  }),
  ahpd({
    slug: 'pioneer',
    name: 'Pioneer Park Ice Rink',
    park: 'Pioneer Park',
    hockey: false,
    lights: true,
    notes: 'A lit free-skate rink. The district designates every rink free skate or hockey; this one is free skate.',
  }),

  // ── Oak Park ──
  pdop({
    slug: 'longfellow',
    name: 'Longfellow Park Outdoor Rink',
    address: '610 S. Ridgeland Ave.',
    notes: "One of the Park District's two outdoor liner rinks. Nothing published about sticks or amenities.",
  }),
  pdop({
    slug: 'taylor',
    name: 'Taylor Park Outdoor Rink',
    address: '400 Division St.',
    notes: "One of the Park District's two outdoor liner rinks. Nothing published about sticks or amenities.",
  }),

  // ── Wilmette ──
  {
    id: 'us-il-wilmette-mallinckrodt',
    name: 'Mallinckrodt Park Ice Rink',
    city: 'Wilmette',
    q: 'Mallinckrodt Park, Wilmette, IL',
    // "The water being put down" on frozen ground: a flooded rink.
    kind: 'flooded',
    sheets: 1,
    boards: 'none',
    lights: true,
    stick_and_puck: false,
    cost: 'unknown',
    hours_note: `Lights on Mon.–Thu. sunset–8 pm, Fri.–Sun. sunset–9:30 pm. ${WILMETTE_HOURS}`,
    maintainer: 'district',
    notes: 'North of the building on Elmwood Ave., parking in the north lot. Recreational skating only — no hockey.',
    url: WILMETTE.url,
    sources: [WILMETTE],
    status: 'seasonal',
  },
  {
    id: 'us-il-wilmette-thornwood',
    name: 'Thornwood Park Ice Rink',
    city: 'Wilmette',
    q: 'Thornwood Park, Wilmette, IL',
    kind: 'flooded',
    sheets: 1,
    boards: 'none',
    lights: true,
    stick_and_puck: true,
    cost: 'unknown',
    hours_note: `Lights on Sun.–Thu. sunset–7:30 pm, Fri.–Sat. sunset–9 pm. ${WILMETTE_HOURS}`,
    maintainer: 'district',
    notes: 'Off Thornwood Ave., parking along Dartmouth Ave. The one Wilmette rink open to pond hockey as well as skating.',
    url: WILMETTE.url,
    sources: [WILMETTE],
    status: 'seasonal',
  },

  // ── Highland Park ──
  {
    id: 'us-il-highland-park-sunset-woods',
    name: 'Sunset Woods Park Open Ice',
    address: '1801 Sunset Rd.',
    city: 'Highland Park',
    q: 'Sunset Woods Park, Highland Park, IL',
    // The page: "Park District staff will begin flooding the open ice."
    kind: 'flooded',
    sheets: 1,
    boards: 'none',
    lights: true,
    skate_rental: false,
    cost: 'free',
    hours_note:
      '9 am–9 pm daily, lit by the park lights. Flooding starts after five days averaging 20°F or colder with 5–6 inches of ground frost, then takes four days. May close for snow removal or unsafe ice.',
    maintainer: 'district',
    notes: 'Free open skating, unsupervised, no skate rental. Nothing published about hockey.',
    url: PDHP.url,
    sources: [PDHP],
    status: 'seasonal',
  },
];

export const region = {
  file: 'us-il',
  region: 'IL',
  country: 'US',
  timezone: 'America/Chicago',
  records,
  pending: [
    {
      id: 'us-il-wilmette-gillson',
      name: 'Gillson Park Ice Rink',
      city: 'Wilmette',
      region: 'IL',
      country: 'US',
      kind: 'unknown',
      blocked_on:
        'The district page lists it but marks it "NOT AVAILABLE IN 2025" (a Gillson Park construction project); nothing yet says whether it returns for 2026-27.',
      notes: 'West of the tennis courts, lit sunset to 10 pm, recreational skating only (no hockey); upper-floor restrooms open 7 am–5 pm.',
      sources: [WILMETTE],
    },
    {
      id: 'us-il-skokie-old-orchard',
      name: 'Westfield Old Orchard Ice Rink',
      city: 'Skokie',
      region: 'IL',
      country: 'US',
      kind: 'unknown',
      blocked_on:
        'The only operator page is an undated Skokie Park District news post whose "Friday, November 25" opening places it in 2022. No current-season page was found, so its prices and dates cannot be cited for 2026-27.',
      notes: "At the northwest end of the mall by Bloomingdale's east entrance; Skatium staff supervised it, open between 17°F and 50°F with wind chill above -5°F. Weather hotline 847-929-7999.",
      sources: [SKOKIE_2022],
    },
    {
      id: 'us-il-chicago-peninsula-sky-rink',
      name: 'Peninsula Sky Rink',
      city: 'Chicago',
      region: 'IL',
      country: 'US',
      kind: 'unknown',
      blocked_on:
        'Not ice. The hotel says the surface is synthetic polyethylene, so it does not belong in a dataset of ice rinks — kept here so nobody adds it later by mistake.',
      notes: 'A 2,100 sq ft synthetic rink on a terrace above Michigan Avenue, open mid-November to mid-February.',
      sources: [SUNTIMES],
    },
  ],
};
