// Illinois: the Chicago Park District's six outdoor rinks plus the suburban
// outdoor rinks the Sun-Times guide covers for the 2026-27 season.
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
];

export const region = {
  file: 'us-il',
  region: 'IL',
  country: 'US',
  timezone: 'America/Chicago',
  records,
  pending: [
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
