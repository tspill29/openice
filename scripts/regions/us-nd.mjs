// North Dakota. Bismarck Parks & Recreation publishes the whole outdoor rink
// list with addresses, phone numbers and what each park holds — one of the
// cleanest sources in the dataset so far.
//
// `kind` is 'unknown' throughout: the page never says whether these are
// refrigerated or flooded. They are almost certainly flooded, and "almost
// certainly" is not a source.
/** These pages were read a day after the first seven states. */
const READ = '2026-11-21';

const BISPARKS = {
  name: 'Bismarck Parks & Recreation District — Outdoor Rinks',
  url: 'https://www.bisparks.org/parks-facilities/skating-rinks/outdoor-rinks/',
  retrieved: READ,
};

const WARMING =
  'Warming houses: M–F 3:30–9 pm, weekends and school holidays 1–9 pm. Christmas Eve 11 am–3 pm, closed Christmas Day.';

const PRACTICE =
  'Teams can book an hour of outdoor ice by emailing the district 48 hours ahead — one practice per rink per day. Not Jaycee or Solheim.';

/** A Bismarck park rink. `pleasure` means the park also has a general sheet beside the hockey rink. */
function bis({ slug, name, address, q, phone, pleasure, notes }) {
  return {
    id: `us-nd-bismarck-${slug}`,
    name,
    address,
    city: 'Bismarck',
    q: q ?? `${address}, Bismarck, ND`,
    kind: 'unknown',
    sheets: pleasure ? 2 : 1,
    boards: 'full',
    nets: true,
    pickup: true,
    warming_house: true,
    cost: 'unknown',
    hours_note: WARMING,
    maintainer: 'district',
    phone,
    notes: notes ?? `${pleasure ? 'A hockey rink and a pleasure rink.' : 'One hockey rink.'} ${PRACTICE}`,
    url: BISPARKS.url,
    sources: [BISPARKS],
    status: 'seasonal',
  };
}

// ---------------------------------------------------------------------------
// The rest of the state, added 2026-11-22. Each city's park district page was
// read that day. Where a page is silent, the field says unknown or is left out.
const READ2 = '2026-11-22';

const FARGO = {
  name: 'Fargo Park District — Outdoor Rinks & Warming Houses',
  url: 'https://fargoparks.com/outdoor-rink-warming-house',
  retrieved: READ2,
};
const GFPARKS = {
  name: 'Grand Forks Park District — Public Indoor Skating & Outdoor Rinks',
  url: 'https://www.gfparks.org/programs-activities/youth/public-skating/',
  retrieved: READ2,
};
const MINOT = {
  name: 'Minot Park District — Outdoor Rinks & Warming Houses',
  url: 'https://minotparks.com/programs-activities/outdoor-rinks/',
  retrieved: READ2,
};
const WFPARKS = {
  name: 'West Fargo Park District — Rinks & Warming Houses',
  url: 'https://wfparks.org/rinks-warming-houses/',
  retrieved: READ2,
};
const DICKINSON = {
  name: 'Dickinson Parks & Recreation — Eastside Complex Park',
  url: 'https://dickinsonparks.org/groups/eastside-complex-park/',
  retrieved: READ2,
};

/** A park rink outside Bismarck. Everything not passed is unknown or absent. */
function rink({ city, slug, name, address, q, source, sheets = 1, boards = 'unknown', kind = 'unknown', cost = 'unknown', url, sources, ...rest }) {
  return {
    id: `us-nd-${city.toLowerCase().replace(/\s+/g, '-')}-${slug}`,
    name,
    ...(address ? { address } : {}),
    city,
    // Park names geocode to the park; several of these addresses are on long roads.
    q: q ?? `${name}, ${city}, North Dakota`,
    kind,
    sheets,
    boards,
    cost,
    maintainer: 'district',
    url: url ?? source.url,
    sources: sources ?? [source],
    status: 'seasonal',
    ...rest,
  };
}

// Fargo lists sixteen parks by name only: no addresses, and no word on which
// are hockey rinks, how many sheets each has, or price. Five have staffed
// warming houses. The page's latest dated notice closed every rink for the
// 2025-26 season on 3/9/2026.
const FARGO_HOURS =
  'Warming houses Mon–Fri 4–8 pm, Sat–Sun 12–8 pm; Dec 24–25 closed; Dec 26–Jan 2 12–8 pm. Close early at -10°F or wind chill -30. Lights off and doors locked at 8 pm.';
const FARGO_STAFFED = new Set(['Longfellow Park', 'Roosevelt Park', 'Centennial Park', 'Clara Barton Park', 'Kennedy Park']);
function fargo(name, slug, extra = {}) {
  const staffed = FARGO_STAFFED.has(name);
  return rink({
    city: 'Fargo',
    slug,
    name,
    source: FARGO,
    phone: '701-499-6060',
    hours_note: FARGO_HOURS,
    ...(staffed ? { warming_house: true } : {}),
    notes: `The district lists this park as an outdoor rink location but does not say how many sheets it has or whether it is a hockey rink.${staffed ? ' Staffed warming house.' : ''}`,
    ...extra,
  });
}

// Grand Forks: "10 areas with supervised warming houses and lighted hockey and
// pleasure rinks." Addresses and amenities come from each park's own page.
const GF_HOURS =
  'Warming houses Mon–Fri 4–8 pm, Sat–Sun 12–8 pm (weather permitting). Holiday hours Dec 21–Jan 3 12–8 pm daily; closed Dec 24–25. May close early at -10°F or wind chill -20. Weather line 701-787-3499.';
function gf({ slug, name, address, phone, hockey, pleasure, notes, ...extra }) {
  return rink({
    city: 'Grand Forks',
    slug,
    name,
    address,
    source: GFPARKS,
    url: `https://www.gfparks.org/parks-facilities/parks/${slug}/`,
    sources: [GFPARKS, { name: `Grand Forks Park District — ${name}`, url: `https://www.gfparks.org/parks-facilities/parks/${slug}/`, retrieved: READ2 }],
    sheets: hockey && pleasure ? 2 : 1,
    boards: hockey ? 'full' : 'unknown',
    lights: true,
    warming_house: true,
    hours_note: GF_HOURS,
    phone,
    notes,
    ...extra,
  });
}

// West Fargo: free, and "typically flooded in early December". The page's
// first list is headed only "Rinks" and never says hockey, so boards stay unknown.
const WF_HOURS =
  'Warming houses weekdays 4–8 pm, weekends and holiday break 12–8 pm, Dec 24 and Dec 31 12–6 pm. Info line 701-551-7138.';
function wf({ slug, name, address, q, pleasure }) {
  return rink({
    city: 'West Fargo',
    slug,
    name,
    address,
    q,
    source: WFPARKS,
    kind: 'flooded',
    cost: 'free',
    sheets: pleasure ? 2 : 1,
    warming_house: true,
    hours_note: WF_HOURS,
    phone: '701-433-5360',
    notes: pleasure
      ? 'Listed under both "Rinks" and "Pleasure Rinks". The district does not say whether the first is a hockey rink.'
      : 'Listed under "Rinks". The district does not say whether it is a hockey rink.',
  });
}

// Minot: "The Minot Park District maintains 4 outdoor rinks." No hours, price
// or surface on the page. District office 701-857-4136.
function minot({ slug, name, address, q, hockey, leisure }) {
  return rink({
    city: 'Minot',
    slug,
    name,
    address,
    q,
    source: MINOT,
    sheets: hockey && leisure ? 2 : 1,
    boards: hockey ? 'full' : 'unknown',
    phone: '701-857-4136',
    notes: hockey && leisure ? 'Hockey and leisure rinks.' : hockey ? 'Hockey rink only.' : 'Leisure rink only.',
  });
}

const ND_REST = [
  fargo('Bennett Park', 'bennett'),
  fargo('Broadway Square', 'broadway-square', { url: 'https://www.fargoparks.com/broadway-square' }),
  fargo('Centennial Park', 'centennial'),
  fargo('Clara Barton Park', 'clara-barton'),
  fargo('Horace Mann Park', 'horace-mann'),
  fargo('Jefferson Park', 'jefferson'),
  fargo('Kennedy Park', 'kennedy'),
  fargo('Lemke Park', 'lemke'),
  fargo('Lewis & Clark Park', 'lewis-clark'),
  fargo('Lincoln Park', 'lincoln'),
  fargo('Longfellow Park', 'longfellow'),
  fargo('Madison Park', 'madison', { name: 'Madison Park & Bicycle Playground', q: 'Madison Park, Fargo, North Dakota' }),
  fargo('McKinley Park', 'mckinley'),
  fargo('Roosevelt Park', 'roosevelt'),
  fargo('Washington Park', 'washington'),
  fargo('Westgate Park', 'westgate'),

  gf({ slug: 'ben-franklin', name: 'Ben Franklin Park', address: '2111 Westward Drive', q: '2111 Westward Drive, Grand Forks, ND', phone: '701-746-2771', hockey: true, pleasure: true, notes: 'Outdoor hockey rinks and a skating rink.' }),
  gf({ slug: 'cox', name: 'Cox Park', address: '800 24th Avenue South', phone: '701-746-2773', hockey: true, pleasure: true, restrooms: true, notes: 'Outdoor hockey and pleasure rinks.' }),
  gf({ slug: 'jaycees', name: 'Jaycees Park', address: '4790 Technology Circle', q: '4790 Technology Circle, Grand Forks, ND', phone: '701-787-2229', hockey: true, pleasure: true, restrooms: true, notes: 'Outdoor hockey and pleasure rinks.' }),
  gf({ slug: 'kelly', name: 'Kelly Park', address: '904 32nd Avenue South', phone: '701-746-2774', hockey: true, pleasure: true, restrooms: true, notes: 'Outdoor hockey and pleasure rinks.' }),
  gf({ slug: 'lincoln-drive', name: 'Lincoln Drive Park', address: '120 Euclid Ave.', phone: '701-740-1826', hockey: false, pleasure: true, notes: 'A skating rink; the park page lists no hockey rink.' }),
  gf({ slug: 'lions', name: 'Lions Park', address: '3211 17th Avenue South', phone: '701-746-2782', hockey: true, pleasure: true, notes: 'An outdoor hockey rink and a skating rink.' }),
  gf({ slug: 'optimist', name: 'Optimist Park', address: '4600 Cherry Street', phone: '701-746-2784', hockey: true, pleasure: true, notes: 'An outdoor hockey rink and a skating rink.' }),
  gf({
    slug: 'riverside',
    name: 'Riverside Park',
    // The park page says 1811 N 1st Street; its directions link says 1801.
    address: '1811 N. 1st Street',
    phone: '701-215-9469',
    hockey: true,
    pleasure: true,
    notes: 'Outdoor hockey rinks and a skating rink. The hockey rink doubles as an asphalt roller-blade rink in summer; the community room is the warming house.',
  }),
  gf({ slug: 'university', name: 'University Park', address: '320 North 25th Street', phone: '701-746-2778', hockey: true, pleasure: true, notes: 'Outdoor hockey rinks and a skating rink; the community room is the warming house.' }),
  rink({
    city: 'Grand Forks',
    slug: 'icon-pond-hockey',
    name: 'ICON Sports Center (pond hockey)',
    address: '1060 47th Avenue South',
    q: 'ICON Sports Center, Grand Forks, North Dakota',
    source: GFPARKS,
    warming_house: true,
    hours_note: GF_HOURS,
    phone: '701-746-2750',
    notes: 'The district lists ICON as a warming-house location "(pond hockey)". ICON’s own page describes only its two indoor sheets, so the outdoor surface is not described anywhere.',
  }),

  minot({ slug: 'roosevelt-school', name: 'Roosevelt School', address: '619 9th St NE', hockey: true, leisure: true }),
  minot({ slug: 'polaris', name: 'Polaris Park', address: '712 26th Ave NW', hockey: true, leisure: true }),
  minot({ slug: 'perkett-school', name: 'Perkett School', address: '2000 5th Ave SW', hockey: true, leisure: false }),
  minot({ slug: 'corbett', name: 'Corbett Ballpark', address: '600 13th St SE', q: '600 13th St SE, Minot, ND', hockey: false, leisure: true }),

  wf({ slug: 'dakota', name: 'Dakota Park', address: '5600 9th St W', q: '5600 9th St W, West Fargo, ND', pleasure: false }),
  wf({ slug: 'maplewood', name: 'Maplewood Park', address: '1504 17th Ave E', q: '1504 17th Ave E, West Fargo, ND', pleasure: true }),
  wf({ slug: 'rendezvous', name: 'Rendezvous Park', address: '1055 32nd Ave W', pleasure: false }),
  wf({ slug: 'tintes', name: 'Tintes Park', address: '131 6th Ave E', pleasure: true }),

  rink({
    city: 'Dickinson',
    slug: 'eastside-complex',
    name: 'Eastside Complex Park',
    address: '245 9th Ave E',
    source: DICKINSON,
    notes: '"The complex offers an outdoor skating rink for those cold winter months." Nothing more is published: no hours, price, or whether it has boards.',
  }),
];

export const region = {
  file: 'us-nd',
  region: 'ND',
  country: 'US',
  timezone: 'America/Chicago',
  records: [
    bis({
      slug: 'municipal-ballpark',
      name: 'Bismarck Municipal Ballpark',
      address: '303 W. Front Ave.',
      // West Front Avenue is long; the ballpark is its own feature.
      q: 'Bismarck Municipal Ballpark, Bismarck, North Dakota',
      phone: '701-222-6636',
      pleasure: false,
      notes: `One hockey rink and no pleasure sheet, so the whole surface is for hockey. ${PRACTICE}`,
    }),
    bis({ slug: 'jaycee-centennial', name: 'Jaycee Centennial Park', address: '321 E. Century Ave.', phone: '701-222-6632', pleasure: true }),
    bis({
      slug: 'lions',
      name: 'Lions Park',
      address: '1001 N. 17th St.',
      q: 'Lions Park, Bismarck, North Dakota',
      phone: '701-751-1827',
      pleasure: true,
    }),
    bis({
      slug: 'new-generations',
      name: 'New Generations Park',
      address: '1021 Mustang Dr.',
      phone: '701-751-0690',
      pleasure: true,
      notes: `A hockey rink and a pleasure rink. Team practices here are Tuesdays and Thursdays 6–7 pm only. ${PRACTICE}`,
    }),
    bis({ slug: 'north-central', name: 'North Central Park', address: '830 Central Ave.', phone: '701-221-6875', pleasure: true }),
    bis({
      slug: 'solheim-vfw',
      name: 'Solheim School / VFW Post #1326 Family Recreational Park',
      address: '325 Munich Dr.',
      phone: '701-221-3499',
      pleasure: true,
      notes: 'A hockey rink and a pleasure rink. The district does not take practice bookings at this one.',
    }),
    bis({ slug: 'tatley-eagles', name: 'Tatley-Eagles Park', address: '602 Airport Rd.', phone: '701-222-6634', pleasure: true }),
    ...ND_REST,
  ],
  pending: [],
};
