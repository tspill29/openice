// Nova Scotia. Started 2026-11-25 with the six largest places on the list.
//
// Few rinks: Halifax no longer tests lake ice, and the towns publish little.
// Sydney, New Glasgow and Wolfville are written up in scripts/places.mjs.
const READ = '2026-11-25';

const src = (name, url) => ({ name, url, retrieved: READ });

const OVAL = src('Halifax Regional Municipality — Emera Oval', 'https://www.halifax.ca/parks-recreation/programs-activities/outdoor-recreation/emera-oval');
const OVAL_2025 = src(
  'Halifax Regional Municipality — Emera Oval opens for the 2025/26 winter season (Dec. 15, 2025)',
  'https://www.halifax.ca/home/news/emera-oval-opens-202526-winter-season',
);

const TRURO = src('Town of Truro — Civic Square', 'https://truro.ca/civic-square.html');
const TRURO_LOAN = src('Town of Truro — Equipment Loan Program', 'https://truro.ca/equipment-loan-program.html');
// Undated, with COVID-19 rules in it. Used only for how the ice is made and for
// Meadowland's street number.
const WINTER_GUIDE = src(
  'Town of Truro — winter guide to outdoor spaces in Colchester County (pdf, undated)',
  'https://truro.ca/documents/parks-rec-culture/1323-blazes-the-blazes-out-please-and-thank-you-winter-guide/file',
);
const BIBLE_HILL = src('Village of Bible Hill — Parks', 'https://biblehill.ca/parks-explore-bible-hill');

const KENTVILLE = src('Town of Kentville — Ice Hockey and Skating', 'https://kentville.ca/parks-and-recreation/ice-hockey-and-skating');
const kentvillePark = (name, page) => src(`Town of Kentville — ${name}`, `https://kentville.ca/parks-and-recreation/parks/${page}`);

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

const THICK = 'Only when the ice is thick enough; the town says skaters go at their own risk and should check conditions first.';

const kentvillePond = (rest) => rink({ city: 'Kentville', kind: 'pond', hours_note: THICK, ...rest });

const RINKS = [
  rink({
    id: 'ca-ns-halifax-emera-oval',
    name: 'Emera Oval',
    address: 'Halifax North Common',
    city: 'Halifax',
    q: 'Emera Oval, Halifax, Nova Scotia',
    sources: [OVAL, OVAL_2025],
    kind: 'refrigerated',
    cost: 'free',
    cost_note: 'Public skates and equipment rentals are free. ID is needed to borrow equipment.',
    restrooms: true,
    skate_rental: true,
    pickup: false,
    stick_and_puck: false,
    hours_note: 'Session times are posted on the city’s Emera Oval page each winter.',
    notes: 'A refrigerated oval the city puts at three NHL rinks. Hockey sticks and pucks are not allowed. Helmets are required; children 12 and under need a hockey helmet. On the Common, off Cogswell Street.',
  }),
  rink({
    id: 'ca-ns-truro-civic-square',
    name: 'Civic Square Skating Oval',
    address: '740 Prince St',
    city: 'Truro',
    q: '740 Prince Street, Truro, Nova Scotia',
    sources: [TRURO, WINTER_GUIDE, TRURO_LOAN],
    kind: 'refrigerated',
    cost: 'free',
    hours_note: 'Dawn to dusk, closing for short periods for maintenance. No booking needed.',
    notes: 'A skating oval on the town square in winter. "Refrigerated" comes from the town’s undated winter guide. Skates can be borrowed free from the public library with a library card.',
  }),
  rink({
    id: 'ca-ns-bible-hill-meadowland-park',
    name: 'Meadowland Park Outdoor Rink',
    address: '52 Meadowland Ave',
    city: 'Bible Hill',
    q: '52 Meadowland Avenue, Bible Hill, Nova Scotia',
    sources: [BIBLE_HILL, WINTER_GUIDE],
    kind: 'pond',
    pickup: true,
    notes: 'Used for skating and hockey. "Natural pond" and the street number come from the Town of Truro’s undated winter guide; the village says the park is on the western corner of Meadowland Ave.',
  }),
  kentvillePond({
    id: 'ca-ns-kentville-oakdene-park-duck-pond',
    name: 'Oakdene Park Duck Pond',
    address: '46 Campbell Rd',
    q: 'Oakdene Park, Kentville, Nova Scotia',
    sources: [KENTVILLE, kentvillePark('Oakdene Park', 'oakdene-park')],
    notes: 'A duck pond that becomes a skating rink in winter. Parking off Campbell Road and Oakdene Avenue. The map pin is the middle of the park.',
  }),
  kentvillePond({
    id: 'ca-ns-kentville-memorial-park-frog-pond',
    name: 'Memorial Park Frog Pond',
    address: '125 Park St',
    q: 'Memorial Park, Kentville, Nova Scotia',
    sources: [KENTVILLE, kentvillePark('Kentville Memorial Park', 'memorial-park')],
    notes: 'A skating pond in the park. The map pin is the middle of the park; the town does not say where in it the pond is.',
  }),
  kentvillePond({
    id: 'ca-ns-kentville-miners-marsh',
    name: 'Miner’s Marsh',
    address: 'Barclay St',
    q: "Miner's Marsh, Kentville, Nova Scotia",
    sources: [KENTVILLE, kentvillePark('Miner’s Marsh', 'miners-marsh')],
    notes: 'A Ducks Unlimited marsh the town lists as one of its three outdoor skating ponds. Reach it from the Harvest Moon Trail at Leverett Avenue, or from the parking area behind the Law Courts on Bridge Street.',
  }),
];

export const region = {
  file: 'ca-ns',
  region: 'NS',
  country: 'CA',
  timezone: 'America/Halifax',
  records: RINKS,
  pending: [],
};
