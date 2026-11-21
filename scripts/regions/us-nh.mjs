// New Hampshire. Concord Parks & Recreation publishes an unusually honest
// winter page: it names each skating area, says which one you may play hockey
// on, and states the rule it opens pond ice by.
//
// The ice is flooded by city staff — the page says so — so `kind` is not a
// guess here, unlike most of this dataset.
const READ = '2026-11-21';

const CONCORD = {
  name: 'City of Concord Parks & Recreation — Winter Activities',
  url: 'https://www.concordnh.gov/1410/Winter-Activities',
  retrieved: READ,
};

const THICKNESS =
  'Concord will not open pond ice until there is at least 5.5 inches of good ice, measured in several places — enough to hold 75 skaters and the tractor that floods it.';

const ORDER =
  'When it is cold enough, staff flood in the early morning, White Park first, then Rollins, then Beaver Meadow.';

function concord(record) {
  return {
    city: 'Concord',
    cost: 'unknown',
    maintainer: 'city',
    url: CONCORD.url,
    sources: [CONCORD],
    status: 'seasonal',
    ...record,
    id: `us-nh-concord-${record.slug}`,
  };
}

export const region = {
  file: 'us-nh',
  region: 'NH',
  country: 'US',
  timezone: 'America/New_York',
  records: [
    concord({
      slug: 'white-park-rink',
      name: 'White Park Hockey Rink',
      q: 'White Park, Concord, New Hampshire',
      kind: 'flooded',
      sheets: 1,
      boards: 'full',
      pickup: true,
      lights: true,
      hours_note:
        'LED lights on a switch beside the rink. Flick it and they run for an hour, up to 11 pm.',
      notes: `The rink is for pick-up games and the city asks players to rotate as needed. ${ORDER}`,
    }),
    concord({
      slug: 'white-park-pond',
      name: 'White Park Pond',
      q: 'White Park, Concord, New Hampshire',
      kind: 'pond',
      sheets: 1,
      boards: 'none',
      // Not an omission: the city says so outright.
      pickup: false,
      notes: `No hockey on the pond — the city says to use the rink beside it, except during special events. ${THICKNESS}`,
    }),
    concord({
      slug: 'rollins-park',
      name: 'Rollins Park',
      q: 'Rollins Park, Concord, New Hampshire',
      kind: 'flooded',
      sheets: 1,
      boards: 'none',
      address: 'North side of Broadway Street',
      notes: `A flooded skating area rather than a rink; the city lists no hockey here. ${ORDER}`,
    }),
    concord({
      slug: 'beaver-meadow-pond',
      name: 'Beaver Meadow Pond',
      q: 'Beaver Meadow Golf Course, Concord, New Hampshire',
      kind: 'pond',
      sheets: 1,
      boards: 'none',
      notes: `Pond ice at the municipal golf course, last in line when staff flood. ${THICKNESS}`,
    }),
  ],
  pending: [],
};
