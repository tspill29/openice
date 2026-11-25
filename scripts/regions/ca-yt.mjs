// Yukon. Started 2026-11-25 with the four places on the list.
//
// Watson Lake and Haines Junction list no outdoor ice; both are written up in
// scripts/places.mjs under CLOSED.
//
// Most Whitehorse rinks are in OpenStreetMap as unnamed ice rinks. An "ice rink
// near <street>" query returns the closest mapped rink to that street, so each
// one used here was checked against the location the city publishes: it had to
// be on the street, and beside the cross street where the city names one.
const READ = '2026-11-25';

const src = (name, url) => ({ name, url, retrieved: READ });

const WH = src(
  'City of Whitehorse — Parks, Outdoor Skating Rinks (2026/27 table)',
  'https://www.whitehorse.ca/living-in-whitehorse/parks-recreation/parks/',
);
const WH_APPLY = src(
  'City of Whitehorse — Outdoor Skating Rink Volunteer Application',
  'https://www.whitehorse.ca/outdoor-skating-rink-application/',
);
const WH_NOTICE = src(
  'City of Whitehorse — Love to skate? Volunteer at your local rink (Oct. 17, 2025)',
  'https://www.whitehorse.ca/love-to-skate-volunteer-at-your-local-rink/',
);

const DC_THAW = src('City of Dawson — Thaw di Gras at Minto Park (March 21, 2026)', 'https://cityofdawson.ca/p/thaw-di-gras-at-minto-park');
const DC_LIGHTS = src('City of Dawson — Celebration of Lights (December 3, 2025)', 'https://cityofdawson.ca/p/celebration-of-lights');
const DC_PARK = src('City of Dawson — Minto Park', 'https://cityofdawson.ca/p/minto-park');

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

// The city floods every rink on the table; volunteers clear the snow first.
const whitehorse = ({ flood, notes, also = [], ...rest }) =>
  rink({
    city: 'Whitehorse',
    sources: [WH, WH_APPLY, ...also],
    kind: 'flooded',
    phone: '867-668-8325',
    hours_note: `The city floods it on ${flood}, as weather permits. On 2026-11-25 the city’s table did not yet show it ready for 2026/27.`,
    notes: `The city floods it and neighbourhood volunteers clear the snow; a rink runs only if volunteers apply for that winter. Open to everyone, not for rent. The city says some of its rinks have snowbank sides and others full boards and night lights, but not which.${notes ? ` ${notes}` : ''}`,
    ...rest,
  });

const ALL = [
  whitehorse({
    id: 'ca-yt-whitehorse-shipyards-park-loop',
    name: 'Shipyards Park Skating Loop',
    address: 'Second Ave and Ogilvie St',
    q: 'Shipyards Park, Whitehorse',
    flood: 'Mondays and Thursdays',
    notes: 'A skating loop. The pin is the middle of the park.',
  }),
  whitehorse({
    id: 'ca-yt-whitehorse-cook-street-park',
    name: 'Cook Street Park Rink',
    address: 'West end of Cook St, by the escarpment',
    q: 'Cook Street Rink, Whitehorse',
    flood: 'Mondays',
  }),
  whitehorse({
    id: 'ca-yt-whitehorse-morley-peel-park',
    name: 'Morley / Peel Park Rink',
    address: 'Morley Rd at Peel Rd',
    q: 'ice rink near Morley Road, Whitehorse',
    flood: 'Wednesdays',
  }),
  whitehorse({
    id: 'ca-yt-whitehorse-nisutlin',
    name: 'Nisutlin Rink',
    address: 'Nisutlin Dr across from Alsek Rd',
    q: 'ice rink near Nisutlin Drive, Whitehorse',
    flood: 'Wednesdays',
  }),
  whitehorse({
    id: 'ca-yt-whitehorse-gadzoosdaa',
    name: 'Gadzoosdaa Rink',
    address: 'Beside the F.H. Collins student residence',
    flood: 'Wednesdays',
  }),
  whitehorse({
    id: 'ca-yt-whitehorse-stewart',
    name: 'Stewart Rink',
    address: 'Off Stewart Rd',
    flood: 'Wednesdays',
  }),
  whitehorse({
    id: 'ca-yt-whitehorse-liard-park',
    name: 'Liard Park Rink',
    address: 'Off Liard Rd',
    q: 'ice rink near Liard Road, Whitehorse',
    flood: 'Wednesdays',
    notes: 'The pin is the mapped rink nearest Liard Road.',
  }),
  whitehorse({
    id: 'ca-yt-whitehorse-alsek-park',
    name: 'Alsek Park Rink',
    address: 'Alsek Rd between Tagish Rd and Tatchun Rd',
    q: 'ice rink near Tagish Road, Whitehorse',
    flood: 'Wednesdays',
  }),
  whitehorse({
    id: 'ca-yt-whitehorse-takhini-north',
    name: 'Takhini North Rink',
    address: 'Antwerp St and Ortona Ave',
    q: 'ice rink near Antwerp Street, Whitehorse',
    flood: 'Tuesdays',
  }),
  whitehorse({
    id: 'ca-yt-whitehorse-normandy',
    name: 'Normandy Rink',
    address: 'Normandy Rd and Falaise Rd',
    q: 'Normandy Park, Whitehorse',
    flood: 'Tuesdays',
    also: [WH_NOTICE],
    notes: 'New in 2025/26. The pin is the park.',
  }),
  whitehorse({
    id: 'ca-yt-whitehorse-hickory-wann-park',
    name: 'Hickory / Wann Park Rink',
    address: 'Hickory St at Wann Rd',
    q: 'Grey Mountain Lions Club Hickory Street Park, Whitehorse',
    flood: 'Mondays',
    notes: 'The pin is the park.',
  }),
  whitehorse({
    id: 'ca-yt-whitehorse-tamarack-street-park',
    name: 'Tamarack Street Park Rink',
    address: 'Tamarack Dr off Hickory St',
    q: 'Tamarack Park, Whitehorse',
    flood: 'Mondays',
    notes: 'The pin is the park.',
  }),
  whitehorse({
    id: 'ca-yt-whitehorse-pine-street-park',
    name: 'Pine Street Park Rink',
    address: 'Pine St across from Walnut Cres',
    q: 'Pine Street Park, Whitehorse',
    flood: 'Mondays',
    notes: 'The pin is the playground.',
  }),
  whitehorse({
    id: 'ca-yt-whitehorse-stan-mccowan',
    name: 'Stan McCowan Rink',
    address: 'Off Sycamore St across from Oak St',
    q: 'ice rink near Stan Mc Cowan Place, Whitehorse',
    flood: 'Mondays',
  }),
  whitehorse({
    id: 'ca-yt-whitehorse-crestview-park',
    name: 'Crestview Park Rink',
    address: 'Rainbow Rd east of Klukshu Ave',
    q: 'ice rink near Rainbow Road, Whitehorse',
    flood: 'Mondays',
  }),
  whitehorse({
    id: 'ca-yt-whitehorse-granger-park',
    name: 'Granger Park Rink',
    address: 'Thompson Rd just past Wilson Dr',
    q: 'ice rink near Thompson Road, Whitehorse',
    flood: 'Tuesdays',
  }),
  whitehorse({
    id: 'ca-yt-whitehorse-lazulite-park',
    name: 'Lazulite Park Rink',
    address: 'Lazulite Dr',
    q: 'ice rink near Lazulite Drive, Whitehorse',
    flood: 'Tuesdays',
  }),
  whitehorse({
    id: 'ca-yt-whitehorse-winze-park',
    name: 'Winze Park Rink',
    address: 'Winze Ln',
    flood: 'Tuesdays',
  }),
  whitehorse({
    id: 'ca-yt-whitehorse-kwanlin-dun',
    name: 'Kwanlin Dün Rink',
    address: 'Murphy Rd',
    flood: 'Tuesdays',
  }),
  whitehorse({
    id: 'ca-yt-whitehorse-valleyview-park',
    name: 'Valleyview Park Rink',
    address: 'Alleyway behind Valleyview Dr',
    q: 'ice rink near Valleyview Drive, Whitehorse',
    flood: 'Wednesdays',
  }),
  whitehorse({
    id: 'ca-yt-whitehorse-hillcrest-park',
    name: 'Hillcrest Park Rink',
    address: 'Park Ln off Hillcrest Dr',
    q: 'Hillcrest Playground, Whitehorse',
    flood: 'Tuesdays',
    notes: 'The pin is the Park Lane playground.',
  }),
  whitehorse({
    id: 'ca-yt-whitehorse-aksala',
    name: 'Aksala Rink',
    address: 'Aksala Dr',
    flood: 'Wednesdays',
  }),
  whitehorse({
    id: 'ca-yt-whitehorse-gilles-lapres-memorial-park',
    name: 'Gilles Lapres Memorial Park Rink',
    address: 'Fireweed Dr, left past Aster Pl (Mary Lake)',
    q: 'ice rink near Aster Place, Whitehorse',
    flood: 'Thursdays',
  }),
  whitehorse({
    id: 'ca-yt-whitehorse-wolf-creek-park',
    name: 'Wolf Creek Park Rink',
    address: 'Dawson Rd past Harbottle Rd',
    flood: 'Thursdays',
  }),
  whitehorse({
    id: 'ca-yt-whitehorse-pine-ridge-park',
    name: 'Pine Ridge Park Rink',
    address: 'Harvey Rd south of Nanson Dr',
    flood: 'Thursdays',
  }),
  whitehorse({
    id: 'ca-yt-whitehorse-spruce-hill',
    name: 'Spruce Hill Rink',
    address: 'Engelmann Dr and Sitka Cres',
    q: 'ice rink near Sitka Crescent, Whitehorse',
    flood: 'Thursdays',
  }),
  whitehorse({
    id: 'ca-yt-whitehorse-salmon-trail-park',
    name: 'Salmon Trail Park Rink',
    address: 'Salmon Trail',
    flood: 'Thursdays',
  }),
  whitehorse({
    id: 'ca-yt-whitehorse-dolly-varden-park',
    name: 'Dolly Varden Park Rink',
    address: 'Dolly Varden Dr',
    q: 'ice rink near Dolly Varden Drive, Whitehorse',
    flood: 'Thursdays',
  }),
  whitehorse({
    id: 'ca-yt-whitehorse-canyon-crescent-park',
    name: 'Canyon Crescent Park Rink',
    address: 'Canyon Cres',
    flood: 'Wednesdays',
  }),
  whitehorse({
    id: 'ca-yt-whitehorse-whitehorse-copper-park',
    name: 'Whitehorse Copper Park Rink',
    address: 'Esker Dr and Talus Dr',
    flood: 'Thursdays',
  }),
  whitehorse({
    id: 'ca-yt-whitehorse-hidden-valley-park',
    name: 'Hidden Valley Park Rink',
    address: 'Mossberry Ln off Couch Rd',
    flood: 'Mondays',
  }),
  whitehorse({
    id: 'ca-yt-whitehorse-ravens-ridge',
    name: 'Raven’s Ridge Rink',
    address: 'War Eagle Way',
    flood: 'Thursdays',
  }),

  rink({
    id: 'ca-yt-dawson-city-minto-park',
    name: 'Minto Park Outdoor Rink',
    address: 'Minto Park',
    city: 'Dawson City',
    q: 'Minto Park, Dawson City',
    sources: [DC_THAW, DC_LIGHTS, DC_PARK],
    status: 'unverified',
    notes:
      'Known only from two city event pages: skating on an outdoor rink at the December 2025 Celebration of Lights, and a puck-passing contest at Thaw di Gras in March 2026. The city’s Minto Park page does not mention ice, and nothing read gives hours or says whether it runs outside events or in 2026-27. The pin is the middle of the park.',
  }),
];

const wholeStreet = (street) => `OpenStreetMap has no park or rink here by name, and "${street}" comes back only as the street.`;

/** Sourced, but there is nothing to geocode that would land on the rink. */
const BLOCKED = {
  'ca-yt-whitehorse-gadzoosdaa':
    'Neither the rink nor the student residence is in OpenStreetMap by name. An unnamed rink is mapped off Selkirk Street, but nothing read ties it to the residence.',
  'ca-yt-whitehorse-stewart': wholeStreet('Stewart Road'),
  'ca-yt-whitehorse-winze-park': wholeStreet('Winze Lane'),
  'ca-yt-whitehorse-kwanlin-dun': wholeStreet('Murphy Road'),
  'ca-yt-whitehorse-aksala':
    'OpenStreetMap has no Aksala Drive or Aksala Park. Two unnamed rinks are mapped in Whistle Bend by Casca Boulevard, but nothing read ties either to Aksala.',
  'ca-yt-whitehorse-wolf-creek-park': wholeStreet('Dawson Road'),
  'ca-yt-whitehorse-pine-ridge-park': wholeStreet('Harvey Road'),
  'ca-yt-whitehorse-salmon-trail-park': wholeStreet('Salmon Trail'),
  'ca-yt-whitehorse-canyon-crescent-park': wholeStreet('Canyon Crescent'),
  'ca-yt-whitehorse-whitehorse-copper-park': wholeStreet('Esker Drive'),
  'ca-yt-whitehorse-hidden-valley-park': wholeStreet('Mossberry Lane'),
  'ca-yt-whitehorse-ravens-ridge': wholeStreet('War Eagle Way'),
};

export const region = {
  file: 'ca-yt',
  region: 'YT',
  country: 'CA',
  timezone: 'America/Whitehorse',
  records: ALL.filter((r) => !BLOCKED[r.id]),
  pending: ALL.filter((r) => BLOCKED[r.id]).map((r) => ({ ...r, region: 'YT', country: 'CA', blocked_on: BLOCKED[r.id] })),
};
