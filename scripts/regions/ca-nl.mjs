// Newfoundland and Labrador. Started 2026-11-25 with the six largest places on the list.
//
// Mount Pearl's rinks page is gone from the city's new site, so nothing from it
// is here; see PARTIAL in scripts/places.mjs. Paradise, Gander, Grand
// Falls-Windsor and Torbay are in CLOSED. Both Labrador City rinks are parked.
const READ = '2026-11-25';

const src = (name, url) => ({ name, url, retrieved: READ });

const LOOP = src(
  'City of St. John’s — The Loop',
  'https://www.stjohns.ca/recreation-culture/outdoor-recreation-opportunities/the-loop/',
);
const LOOP_CBC = src(
  'CBC News — Bannerman Loop: Name picked for new ice skating trail (Dec. 12, 2013)',
  'https://www.cbc.ca/news/canada/newfoundland-labrador/bannerman-loop-name-picked-for-new-ice-skating-trail-1.2462642',
);

const CBS_SKATE = src('Town of Conception Bay South — Skating', 'https://www.conceptionbaysouth.ca/recreation/skating/');
const CBS_OPENING = src(
  'Town of Conception Bay South — Grand Opening of Inclusive Community Park (July 7, 2023)',
  'https://www.conceptionbaysouth.ca/conception-bay-south-makes-a-splash-with-grand-opening-of-inclusive-community-park/',
);
// On 2026-11-25 the town's own Community Park address led to a 2021 news item.
// What was read is the archived copy from the end of the 2026 season.
const CBS_PARK = src(
  'Town of Conception Bay South — Community Park (archived copy, Apr. 15, 2026)',
  'https://web.archive.org/web/20260415022147/https://www.conceptionbaysouth.ca/community-park/',
);
const CBS_TOURISM = src(
  'Newfoundland and Labrador Tourism — Conception Bay South Community Park',
  'https://www.newfoundlandlabrador.com/plan-and-book/attractions/36378405',
);

const CB = src('City of Corner Brook — Wellington Street Outdoor Rink', 'https://www.cornerbrook.com/outdoor-rink/');

const HVGB = src(
  'Town of Happy Valley-Goose Bay — Husky Park Skating Loop is OPEN! (Jan. 28, 2025)',
  'https://townhvgb.com/husky-park-skating-loop-is-open/',
);

const LC_HARRIE = src(
  'Town of Labrador City — Harrie Lake Outdoor Rink',
  'https://labradorwest.com/labrador-city/directories/harrie-lake-outdoor-rink/',
);
const LC_CHILL = src(
  'Town of Labrador City — Chill’s Loop',
  'https://labradorwest.com/labrador-city/directories/chills-loop/',
);
const LC_ARENA = src(
  'Town of Labrador City — Labrador City Arena',
  'https://labradorwest.com/labrador-city/directories/labrador-city-arena/',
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

export const region = {
  file: 'ca-nl',
  region: 'NL',
  country: 'CA',
  timezone: 'America/St_Johns',
  records: [
    rink({
      id: 'ca-nl-st-johns-the-loop',
      name: 'The Loop',
      address: 'Bannerman Park, Bannerman Rd',
      city: 'St. John’s',
      q: "Bannerman Park, St. John's, Newfoundland",
      sources: [LOOP, LOOP_CBC],
      kind: 'refrigerated',
      cost: 'free',
      skate_rental: true,
      pickup: false,
      stick_and_puck: false,
      phone: '709-733-5667',
      hours_note:
        'Daily 10 a.m. to 10 p.m. once open for the season. Closed for maintenance 1–2 p.m., and also 4–5 p.m. Friday to Monday. Call the Loop Line before going.',
      notes:
        'A skating trail in Bannerman Park, not a hockey rink: no sticks or pucks, skates only, skate forward. Skate rental is run from the park canteen by the Ukrainian National Federation, Avalon Branch, during its own hours. "Refrigerated" comes from CBC in 2013, which describes 16 km (10 miles) of refrigerated pipe under the concrete. The map pin is the middle of the park.',
    }),
    rink({
      id: 'ca-nl-conception-bay-south-community-park',
      name: 'Community Park Ice Rink',
      address: '20 Bishops Rd',
      city: 'Conception Bay South',
      q: 'Conception Bay South Community Park',
      sources: [CBS_SKATE, CBS_PARK, CBS_OPENING, CBS_TOURISM],
      kind: 'refrigerated',
      cost_note: 'The provincial tourism listing says the park is free. The town gives no price for the rink.',
      restrooms: true,
      pickup: false,
      stick_and_puck: false,
      phone: '709-834-6500',
      hours_note: 'In the 2026 season: daily 10 a.m. to 10 p.m., closed 2–3 p.m. for maintenance.',
      notes:
        'A refrigerated rink that is a splash pad in summer. In the 2026 season: no hockey or sticks, at most 50 skaters, skate forward and counterclockwise. Those rules and the hours are from an archived copy of the town’s park page, which was not up on 2026-11-25. The map pin is the middle of the park.',
    }),
    rink({
      id: 'ca-nl-corner-brook-wellington-street',
      name: 'Wellington Street Outdoor Rink',
      address: 'Wellington St',
      city: 'Corner Brook',
      q: 'C.C. Loughlin, Corner Brook',
      sources: [CB],
      cost: 'free',
      lights: true,
      pickup: true,
      phone: '709-637-1666',
      hours_note:
        'Daily 8 a.m. to 10 p.m. when weather and ice allow. The city posts opening on its Facebook and Instagram pages.',
      notes:
        'Beside the Basha softball pitch, for skating and shinny. Unsupervised. Children need a certified helmet, and under-12s should have an adult with them. The city takes reports about the boards and lighting at the phone number here, but does not say how high the boards are. The map pin is C.C. Loughlin Elementary School, across the street.',
    }),
    rink({
      id: 'ca-nl-happy-valley-goose-bay-husky-park',
      name: 'Husky Park Skating Loop',
      address: 'Husky Park',
      city: 'Happy Valley-Goose Bay',
      timezone: 'America/Goose_Bay',
      q: 'Husky Park, Happy Valley-Goose Bay',
      sources: [HVGB],
      pickup: false,
      stick_and_puck: false,
      phone: '709-899-3321',
      notes:
        'A skating loop run by the town: skating only, no hockey and no pucks. Helmets required, no pets, unsupervised. Skaters are asked to clear the ice with the shovel provided, before or after skating. The rules are from the town’s notice of January 2025; nothing newer about the loop was found. The map pin is the middle of the park.',
    }),
  ],
  pending: [
    {
      ...rink({
        id: 'ca-nl-labrador-city-harrie-lake',
        name: 'Harrie Lake Outdoor Rink',
        address: 'Top of Canning Ave',
        city: 'Labrador City',
        timezone: 'America/Goose_Bay',
        q: 'Canning Avenue, Labrador City',
        sources: [LC_HARRIE],
        nets: true,
        pickup: true,
        phone: '709-944-3602',
        notes:
          'Built in March, in the Harrie Lake subdivision, with nets for outdoor hockey. No booking needed. The town maintains it as resources permit and suggests bringing something to clear the ice. The town’s page for this rink was last changed in September 2025; its list of rinks, changed the next day, leaves this one out.',
      }),
      region: 'NL',
      country: 'CA',
      blocked_on:
        'Not in OpenStreetMap by name. The town says only "at the top of Canning Avenue", which comes back as five pieces of street about 1,200 feet (360 m) end to end, and nothing says which end is the top.',
    },
    {
      ...rink({
        id: 'ca-nl-labrador-city-chills-loop',
        name: 'Chill’s Loop',
        address: 'Beside Labrador City Arena, 411 Booth Ave',
        city: 'Labrador City',
        timezone: 'America/Goose_Bay',
        q: '411 Booth Avenue, Labrador City',
        sources: [LC_CHILL, LC_ARENA],
        notes:
          'An outdoor rink built each year beside the arena. The site, usually ready in March, is also used for sliding and bonfires during Winter Carnival. The town says it can be used day or night. The street address is the arena’s.',
      }),
      region: 'NL',
      country: 'CA',
      blocked_on:
        'OpenStreetMap has no Labrador City Arena, curling club or house number 411; "411 Booth Avenue" returns the middle of a street about a third of a mile long.',
    },
  ],
};
