// Wisconsin: every City of Madison skating park, plus Milwaukee County's
// downtown rink.
//
// Madison publishes the whole list and states plainly that the skating is free,
// so these records can say so. No street addresses are published on that page,
// so the geocoder gets the park name and `address` is left out rather than
// filled from a third-hand listing.
import { RETRIEVED } from '../sources.mjs';

const MADISON = {
  name: 'City of Madison Parks — Ice Skating',
  url: 'https://www.cityofmadison.com/parks/find-a-park/winter/ice-skating',
  retrieved: RETRIEVED,
};

const MKE = {
  name: 'Milwaukee County Parks — Slice of Ice at Red Arrow Park',
  url: 'https://county.milwaukee.gov/EN/Parks/Explore/Slice-of-Ice',
  retrieved: RETRIEVED,
};

const MKE_RELEASE = {
  name: 'Milwaukee County Parks — Slice of Ice opens for the season (press release)',
  url: 'https://urbanmilwaukee.com/pressrelease/milwaukee-county-parks-opens-slice-of-ice-at-red-arrow-park-for-2025-26-season/',
  retrieved: RETRIEVED,
};

const RENTAL_NOTE =
  'Skating is free. Rentals, where they are staffed, run $6 an hour for adults, $3 for 15 and under, $2 each extra hour, $3 for a hockey stick.';

const GENERAL_RINK =
  'A general skating rink. Madison Parks says hockey may be played on other rinks only if no other skaters are present — general rinks are meant for skating.';

const CLOSE_RULE =
  'Madison closes a rink as soon as meltwater shows, to keep the ice from being wrecked for the rest of the week. Check the status before you drive.';

/** A City of Madison skating park. `hockey` means the city lists a boarded hockey rink there. */
function madison({ slug, name, q, kind = 'flooded', sheets, hockey, rental, warming, lights, notes }) {
  return {
    id: `us-wi-madison-${slug}`,
    name,
    city: 'Madison',
    q: q ?? `${name}, Madison, Wisconsin`,
    kind,
    sheets,
    boards: hockey ? 'full' : 'none',
    ...(hockey ? { nets: true, pickup: true } : {}),
    ...(lights === undefined ? {} : { lights }),
    ...(warming === undefined ? {} : { warming_house: warming }),
    ...(rental === undefined ? {} : { skate_rental: rental }),
    cost: 'free',
    cost_note: rental ? RENTAL_NOTE : 'Free. No rentals listed at this one — bring your own.',
    maintainer: 'city',
    notes: notes ?? (hockey ? CLOSE_RULE : GENERAL_RINK),
    url: MADISON.url,
    sources: [MADISON],
    status: 'seasonal',
  };
}

const records = [
  // The five parks where Madison lists a boarded hockey rink.
  madison({
    slug: 'elver',
    name: 'Elver Park',
    sheets: 2,
    hockey: true,
    rental: true,
    warming: true,
    notes: `A groomed hockey rink with boards plus a general rink, a staffed warming shelter and hockey sticks for rent. ${CLOSE_RULE}`,
  }),
  madison({
    slug: 'tenney',
    name: 'Tenney Park',
    sheets: 2,
    hockey: true,
    rental: true,
    warming: true,
    notes: `A groomed hockey rink with boards, plus the frozen lagoon beside it. Staffed warming shelter and stick rental. ${CLOSE_RULE}`,
  }),
  madison({
    slug: 'vilas',
    name: 'Vilas (Henry) Park',
    q: 'Vilas Park, Madison, Wisconsin',
    sheets: 3,
    hockey: true,
    rental: true,
    warming: true,
    notes: `Three surfaces: a boarded hockey rink, a general rink and the frozen lagoon. Staffed warming shelter and stick rental. ${CLOSE_RULE}`,
  }),
  madison({
    slug: 'westmorland',
    name: 'Westmorland Park',
    sheets: 2,
    hockey: true,
    rental: true,
    warming: true,
    notes: `A groomed hockey rink with boards and a general rink. Free loaner skates from inside the warming shelter. ${CLOSE_RULE}`,
  }),
  madison({
    slug: 'olbrich',
    name: 'Olbrich Park',
    sheets: 2,
    hockey: true,
    rental: true,
    warming: true,
    lights: true,
    notes: `Boards, nets and lights until 10 pm — the best bet in Madison for a late skate. Free loaner skates inside the shelter. ${CLOSE_RULE}`,
  }),

  // General skating only, by the city's own listing.
  madison({ slug: 'door-creek', name: 'Door Creek Park', sheets: 1, rental: true, warming: true }),
  madison({ slug: 'goodman', name: 'Goodman Park', q: 'Goodman Park, Madison, Wisconsin', sheets: 1 }),
  madison({ slug: 'heritage-heights', name: 'Heritage Heights Park', sheets: 1 }),
    // The city calls it a park; OSM has it as plain "Hillington Green".
  madison({ slug: 'hillington-green', name: 'Hillington Green Park', q: 'Hillington Green, Madison, Wisconsin', sheets: 1 }),
  madison({ slug: 'nakoma', name: 'Nakoma Park', sheets: 1 }),
  madison({
    slug: 'rennebohm',
    name: 'Rennebohm Park',
    sheets: 1,
    rental: true,
    warming: true,
    notes: `${GENERAL_RINK} Free loaner skates from inside the warming shelter.`,
  }),
  madison({ slug: 'sunset', name: 'Sunset Park', q: 'Sunset Park, Madison, Wisconsin', sheets: 1 }),
  madison({
    slug: 'warner',
    name: 'Warner Park',
    kind: 'pond',
    sheets: 1,
    rental: true,
    warming: true,
    notes:
      'A designated skating lagoon rather than a rink, with free loaner skates in the shelter. Lagoon ice is only skateable when the city says it is — check the status first.',
  }),
  madison({ slug: 'wexford', name: 'Wexford Park', sheets: 1 }),

  // Milwaukee.
  {
    id: 'us-wi-milwaukee-red-arrow',
    name: 'Slice of Ice at Red Arrow Park',
    city: 'Milwaukee',
    q: 'Red Arrow Park, Milwaukee, Wisconsin',
    kind: 'unknown',
    sheets: 1,
    boards: 'none',
    lights: true,
    skate_rental: true,
    cost: 'free',
    cost_note: 'Free if you bring your own skates. Rentals are extra.',
    maintainer: 'county',
    notes:
      'Milwaukee County’s downtown rink, in the plaza beside the Starbucks on Water Street. It is a public-skate rink, not a hockey rink: nothing published says whether sticks are allowed.',
    url: MKE.url,
    sources: [MKE, MKE_RELEASE],
    status: 'seasonal',
  },
];

export const region = {
  file: 'us-wi',
  region: 'WI',
  country: 'US',
  timezone: 'America/Chicago',
  records,
  pending: [],
};
