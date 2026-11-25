// Northwest Territories. Started 2026-11-25 with the four places on the list.
//
// Yellowknife publishes all five of its rinks on one page. Hay River's two are
// parked: the town rebuilt both in 2026 and publishes no address for either.
// Fort Smith and Inuvik are written up in scripts/places.mjs.
const READ = '2026-11-25';

const src = (name, url) => ({ name, url, retrieved: READ });

const YK = src(
  'City of Yellowknife — Outdoor Ice Rinks',
  'https://www.yellowknife.ca/trails-parks-and-playgrounds/outdoor-ice-rinks',
);
const YK_PARKS = src(
  'City of Yellowknife — Parks and Playgrounds',
  'https://www.yellowknife.ca/trails-parks-and-playgrounds/parks-and-playgrounds',
);
const YK_PLAZA = src(
  'City of Yellowknife — Somba K’e Civic Plaza',
  'https://www.yellowknife.ca/trails-parks-and-playgrounds/parks-and-playgrounds/somba-ke-civic-plaza',
);

const HR_HIGHLIGHTS = src(
  'Town of Hay River — Summer 2026 Recreation Project Highlights (November 2026)',
  'https://hayriver.com/wp-content/uploads/2026/11/FINAL-Summer-2026-Recreation-Highlights.pdf',
);
const HR_COUNCIL = src(
  'Town of Hay River — Standing Committee of Council package, November 9, 2026',
  'https://hayriver.com/wp-content/uploads/2026/11/1109-Standing-Committee-of-Council-package.pdf',
);

// One page covers all five: floods, no boards, lights at night. Its table read
// "Open" for every rink, but the page carries a July 2026 update stamp, so that
// may well be last winter's entry and no record claims it.
const yellowknife = ({ also = [], notes, ...rest }) => ({
  city: 'Yellowknife',
  kind: 'flooded',
  sheets: 1,
  boards: 'none',
  lights: true,
  cost: 'unknown',
  maintainer: 'city',
  status: 'seasonal',
  url: YK.url,
  sources: [YK, ...also],
  notes: `The city floods it and asks people to stay off until it opens. No boards; lit at night. The page read on 2026-11-25 was last updated in July 2026, so it does not settle what is open now. ${notes}`,
  ...rest,
});

const hayRiver = (rest) => ({
  city: 'Hay River',
  kind: 'unknown',
  sheets: 1,
  boards: 'unknown',
  cost: 'unknown',
  maintainer: 'city',
  status: 'unverified',
  url: HR_HIGHLIGHTS.url,
  sources: [HR_HIGHLIGHTS, HR_COUNCIL],
  ...rest,
});

/** Sourced, but there is nothing to geocode that would land on the rink. */
const PARKED = [
  hayRiver({
    id: 'ca-nt-hay-river-ray-benoit',
    name: 'Ray Benoit Rink',
    address: 'Inukshuk Park',
    notes:
      'Rebuilt in 2026 on a new concrete slab. The town expected the aluminum boards at the end of November 2026, to be installed on arrival; on November 9 it reported the rink systems still in production.',
    blocked_on:
      'Neither the rink nor Inukshuk Park is in OpenStreetMap, the town publishes no street address, and a permit in its September 2026 council package says the rink was being relocated.',
  }),
  hayRiver({
    id: 'ca-nt-hay-river-vale-island',
    name: 'Vale Island Multi-Use Recreation Area Rink',
    address: 'Vale Island (Old Town)',
    notes:
      'New in 2026, with a concrete multi-sport surface. On November 9, 2026 the town reported site work complete and the rink system still in production.',
    blocked_on:
      'The recreation area is not in OpenStreetMap and the town publishes no address. Two unnamed playgrounds are mapped in Old Town (103rd Avenue and Lakeshore Drive); nothing read ties the rink to either.',
  }),
];

export const region = {
  file: 'ca-nt',
  region: 'NT',
  country: 'CA',
  timezone: 'America/Edmonton',
  records: [
    yellowknife({
      id: 'ca-nt-yellowknife-jeske-crescent-park',
      name: 'Jeske Crescent Park Rink',
      address: 'Jeske Crescent Park',
      q: 'park near Jeske Crescent, Yellowknife',
      notes: 'The pin is the park.',
    }),
    yellowknife({
      id: 'ca-nt-yellowknife-forrest-drive-park',
      name: 'Forrest Drive Park Rink',
      address: 'Forrest Drive Park',
      q: 'Forrest Drive Park, Yellowknife',
      notes: 'The pin is the park.',
    }),
    yellowknife({
      id: 'ca-nt-yellowknife-tommy-forrest-ball-park',
      name: 'Tommy Forrest Ball Field Rink',
      address: 'Tommy Forrest Ball Park',
      q: 'Tommy Forrest Ball Park, Yellowknife',
      notes: 'The pin is the ball park.',
    }),
    yellowknife({
      id: 'ca-nt-yellowknife-hall-crescent',
      name: 'Hall Crescent Rink',
      address: 'Hall Crescent Park',
      q: 'park near Hall Crescent, Yellowknife',
      also: [YK_PARKS],
      notes: 'The pin is the park on Hall Crescent.',
    }),
    yellowknife({
      id: 'ca-nt-yellowknife-somba-ke-civic-plaza',
      name: 'Somba K’e Civic Plaza Rinks (Frame Lake)',
      address: 'Somba K’e Civic Plaza, by City Hall',
      q: "Somba K'e Civic Plaza, Yellowknife",
      also: [YK_PARKS, YK_PLAZA],
      sheets: 2,
      restrooms: true,
      warming_house: true,
      hours_note:
        'Plaza washrooms: Mon–Fri 11:30 am–1:30 pm and 4–8 pm, Sat–Sun noon–8 pm; closed below -25°C with wind chill.',
      notes: 'Benches and a warm-up area. The city says “rinks” with no count; two is the least that means. The pin is the plaza.',
    }),
  ],
  pending: PARKED.map((r) => ({ ...r, region: 'NT', country: 'CA' })),
};
