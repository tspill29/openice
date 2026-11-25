// Nunavut. Started 2026-11-25 with the three places on the list.
//
// Iqaluit is the only one with an operator page: a February 2025 public service
// announcement naming three rinks. Nothing newer was found, so all three are
// unverified. Rankin Inlet and Cambridge Bay are written up in scripts/places.mjs.
const READ = '2026-11-25';

const src = (name, url) => ({ name, url, retrieved: READ });

const PSA = src(
  'City of Iqaluit — Outdoor Ice Rinks Open for Public Use (February 28, 2025)',
  'https://iqaluit.ca/news/outdoor-ice-rinks-open-public-use',
);
const NORTHMART_2024 = src(
  'Nunatsiaq News — Iqaluit youth take advantage of outdoor ice rink (March 1, 2024)',
  'https://nunatsiaq.com/stories/article/under-a-beautiful-sunset-iqaluit-youth-take-advantage-of-outdoor-ice-rink/',
);
const APEX_2014 = src(
  'Nunatsiaq News — Photo: Hockeyville in Iqaluit (February 2014)',
  'https://nunatsiaq.com/stories/article/65674photo_hockeyville_in_iqaluit/',
);
// Ties the ball diamond to the field OpenStreetMap calls Iqaluit Softball Field,
// which sits between Ungalliqpaat Crescent and Sivumugiaq Street.
const SOFTBALL = src(
  'City of Iqaluit — Road Closure, Ungalliqpaat Cres (September 8, 2026)',
  'https://iqaluit.ca/news/road-closure-%E2%80%93-ungalliqpaat-cres',
);

const iqaluit = ({ also = [], notes, ...rest }) => ({
  city: 'Iqaluit',
  kind: 'unknown',
  sheets: 1,
  boards: 'unknown',
  cost: 'unknown',
  maintainer: 'city',
  status: 'unverified',
  url: PSA.url,
  sources: [PSA, ...also],
  notes: `One of three outdoor rinks the city announced open on February 28, 2025; no newer notice was found by 2026-11-25. Not supervised; the city recommends helmets for all and parental supervision for children under 12. ${notes}`,
  ...rest,
});

export const region = {
  file: 'ca-nu',
  region: 'NU',
  country: 'CA',
  timezone: 'America/Iqaluit',
  records: [
    iqaluit({
      id: 'ca-nu-iqaluit-northmart',
      name: 'NorthMart Outdoor Rink',
      address: 'Adjacent to NorthMart',
      q: 'Northmart, Iqaluit',
      also: [NORTHMART_2024],
      notes: 'The pin is the store.',
    }),
    iqaluit({
      id: 'ca-nu-iqaluit-ball-diamond',
      name: 'Iqaluit Ball Diamond Rink',
      address: 'Iqaluit Ball Diamond',
      q: 'Iqaluit Softball Field',
      also: [SOFTBALL],
      notes: 'The pin is the mapped softball field, the only ball field in OpenStreetMap there.',
    }),
    iqaluit({
      id: 'ca-nu-iqaluit-apex-playground',
      name: 'Apex Playground Rink',
      address: 'Apex Playground, Apex',
      q: 'Apex Playground, Iqaluit',
      also: [APEX_2014],
      notes: 'The pin is the playground.',
    }),
  ],
};
