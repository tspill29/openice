// Manitoba. Started 2026-11-25 with the six largest places on the list.
//
// Winnipeg’s list is the city’s own and still showed last season’s "Closed"
// against every rink, so nothing is taken from its status column. The two city
// stories are where "free" and "flooding" come from; the list itself says neither.
const READ = '2026-11-25';

const src = (name, url) => ({ name, url, retrieved: READ });

const WINNIPEG = src(
  'City of Winnipeg — Winter skating (park ponds and pleasure rinks)',
  'https://legacy.winnipeg.ca/publicworks/parksOpenSpace/ThingsToDo/PleasureRinks.stm',
);
const WINNIPEG_2023 = src(
  'City of Winnipeg — Outdoor winter fun abounds for everyone this holiday season (Dec. 22, 2023)',
  'https://www.winnipeg.ca/people-culture/our-city-our-stories/outdoor-winter-fun-abounds-everyone-holiday-season',
);
const WINNIPEG_2025 = src(
  'City of Winnipeg — Free winter activities around Winnipeg (Dec. 19, 2025)',
  'https://www.winnipeg.ca/people-culture/our-city-our-stories/free-winter-activities-around-winnipeg',
);

const FORKS_STATUS = src('The Forks — Skating Trail & Park Conditions', 'https://www.theforks.com/events/skating-trail-and-park-conditions');
const FORKS_PARK = src('The Forks — Winter Park', 'https://www.theforks.com/attractions/winter-park-at-the-forks');
const FORKS_CANOPY = src('The Forks — The Canopy', 'https://www.theforks.com/attractions/the-forks-market-plaza');
const FORKS_LIST = src('The Forks — Attractions', 'https://www.theforks.com/attractions');
const FORKS_TRAIL = src('The Forks — Nestaweya River Trail', 'https://www.theforks.com/attractions/nestaweya-river-trail');
const FORKS_SKATES = src('The Forks — Iceland Skate Rentals', 'https://www.theforks.com/attractions/iceland-skate-rentals');

const BRANDON = src('City of Brandon — Outdoor Ice Rinks', 'https://www.brandon.ca/parks-recreation/recreation-and-sports/outdoor-ice-rinks/');
const BRANDON_FIELDS = src(
  'City of Brandon — Athletic Fields, Diamonds & Courts',
  'https://www.brandon.ca/parks-recreation/parks-greenspaces/athletic-fields-diamonds-courts/',
);
const brandonCentre = (name, page) =>
  src(`City of Brandon — ${name} Community Centre`, `https://www.brandon.ca/parks-recreation/facilities-rentals/community-centres/${page}/`);
const BRANDON_SPORTSPLEX = src(
  'bdnmb.ca — North Hill Outdoor Rink is NOW OPEN (City of Brandon announcement, Dec. 24, 2024)',
  'https://bdnmb.ca/north-hill-outdoor-rink-is-now-open/',
);

const STEINBACH = src('City of Steinbach — Recreation Facilities (StoryMap)', 'https://storymaps.arcgis.com/stories/6f1f463582c946ddb5ce76e606fae0db');
const STEINBACH_RENTALS = src('City of Steinbach — Facility & Park Rentals', 'https://www.steinbach.ca/recreation-culture/facility-park-rentals/');
const STEINBACH_CORNER = src(
  'City of Steinbach — Volleyball Courts, Dog Water Fountains, and Parks Washrooms Closing for the Season (Oct. 6, 2026)',
  'https://www.steinbach.ca/news/posts/volleyball-courts-dog-water-fountains-and-parks-washrooms-closing-for-the-season/',
);

const PORTAGE = src('City of Portage la Prairie — Outdoor Skating Rinks (Jan. 23, 2024)', 'https://www.city-plap.com/news/posts/outdoor-skating-rinks/');
const PORTAGE_GUIDE = src(
  'City of Portage la Prairie — City Guide, January to June 2026 (pdf)',
  'https://cdnc.heyzine.com/flip-book/pdf/310c08a355ad318f8095cb30ea854c86d76228d6.pdf',
);
const KOKO = src('Koko Platz Recreation Club — Hours of Operation', 'https://www.kokoplatzrecclub.com/hours-of-operation');
const KOKO_HOME = src('Koko Platz Recreation Club', 'https://www.kokoplatzrecclub.com/');
const KOKO_CONTACT = src('Koko Platz Recreation Club — Contact', 'https://www.kokoplatzrecclub.com/contact-7');

const WINKLER = src('PLAYwinkler (City of Winkler) — Outdoor Rinks', 'https://playwinkler.ca/outdoor-rinks');
const SELKIRK = src('City of Selkirk — Outdoor Rink', 'https://www.myselkirk.ca/parks-recreation/recreation-facilities/outdoor-rink/');

const slugify = (s) =>
  s
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[’'.]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** Everything not passed is unknown or absent. */
function rink({ city, slug, name, address, q, sources, url, sheets = 1, boards = 'unknown', kind = 'unknown', cost = 'unknown', maintainer = 'city', status = 'seasonal', ...rest }) {
  return {
    id: `ca-mb-${slugify(city)}-${slug ?? slugify(name)}`,
    name,
    ...(address ? { address } : {}),
    city,
    q: q ?? `${address}, ${city}, Manitoba`,
    kind,
    sheets,
    boards,
    cost,
    maintainer,
    url: url ?? sources[0].url,
    sources,
    status,
    ...rest,
  };
}

// ---------------------------------------------------------------------------
// Winnipeg. `pickup` is left out: the list bans organized hockey only, though the
// 2023 story told people to leave their sticks at home.
const WPG_HOURS = 'Whether it is open is posted rink by rink on the city’s winter skating page.';
const MIDDLE = 'The map pin is the middle of the park; the city does not say where in it the ice is.';

function pleasure(name, address, { q, notes, ...rest } = {}) {
  return rink({
    city: 'Winnipeg',
    slug: slugify(name),
    name: `${name} Pleasure Rink`,
    address,
    q: q ?? `${name}, Winnipeg, Manitoba`,
    sources: [WINNIPEG, WINNIPEG_2023, WINNIPEG_2025],
    kind: 'flooded',
    cost: 'free',
    hours_note: WPG_HOURS,
    notes: `${notes ? `${notes} ` : ''}A city pleasure rink: no organized hockey.`,
    ...rest,
  });
}

function pond(name, address, hours, { notes, ...rest }) {
  return rink({
    city: 'Winnipeg',
    name,
    address,
    sources: [WINNIPEG, WINNIPEG_2023, WINNIPEG_2025],
    kind: 'pond',
    cost: 'free',
    hours_note: `Open daily ${hours} when the ice is ready. ${WPG_HOURS}`,
    notes: `${notes} No organized hockey.`,
    ...rest,
  });
}

const WINNIPEG_RINKS = [
  pond('Kildonan Park Skating Pond', '2015 Main St', '8 am–9:30 pm', { q: 'Kildonan Park, Winnipeg, Manitoba', notes: `A park skating pond. ${MIDDLE}` }),
  pond('Harbourview Recreation Complex Skating Surface', '1867 Springfield Rd', '9 am–9 pm', {
    slug: 'harbourview-recreation-complex',
    kind: 'unknown',
    notes: 'Listed with the skating ponds, but the city says the surface has moved to the southwest parking lot because the pond’s water level fluctuates.',
  }),
  pond('St. Vital Park Duck Pond', '190 River Rd', '9 am–9 pm', {
    q: 'Saint Vital Park Duck Pond, Winnipeg, Manitoba',
    notes: 'A park skating pond; the city lists change facilities.',
  }),

  // East area
  pleasure('Abdo and Samira El Tassi Park', '100 Elmwood Rd', { q: 'El Tassi Park, Winnipeg, Manitoba' }),
  pleasure('Archambault Park', '224 Rutledge Cres'),
  pleasure('Brentford Park', '70 Brentford Rd'),
  pleasure('Bunn’s Creek Centennial Park', '365 McIvor Ave', { q: "Bunn's Creek Centennial Park, Winnipeg, Manitoba", notes: MIDDLE }),
  pleasure('Coronation Park', '41 St. Mary’s Rd'),
  pleasure('Elmwood Park', '380 Henderson Hwy'),
  pleasure('Fraser’s Grove Park', '85 Fraser’s Grove', { q: "Fraser's Grove Park, Winnipeg, Manitoba" }),
  pleasure('Hap Hopkinson Park', '1043 Manhattan Ave'),
  pleasure('Kingston Park', '320 Kingston Cr'),
  pleasure('Parc De La Seigneurie', '175 De La Seigneurie Blvd'),
  pleasure('Paulicelli Park', '152 Atwood St'),
  pleasure('Royalwood Park', '254 Shorehill Dr'),
  pleasure('Sir Winston Churchill Park', '150 John Duncan Dr'),
  pleasure('Tamarind Park', '25 Tamarind Dr'),
  pleasure('Tikina’gaan Park', '100 Comanche Rd', { q: '100 Comanche Rd, Winnipeg, Manitoba' }),

  // North area
  pleasure('Central Park', '400 Cumberland Ave'),
  pleasure('Colish Tot Lot', '19 Colish Dr'),
  pleasure('Garden Grove Park', '2370 Burrows Ave'),
  pleasure('Helen Promislow Park', '295 Kingsbury Ave'),
  pleasure('Leicester Square Park', '27 Leicester Square'),
  pleasure('Lismore Park', '1815 Lismore Ave'),
  pleasure('Magnus Eliason Rec Centre', '430 Langside St', { q: '430 Langside Street, Winnipeg, Manitoba' }),
  pleasure('Old Market Square', '275 Bannatyne Ave'),
  pleasure('Primrose Park', '46 Primrose Cres', { notes: 'OpenStreetMap has it as Primrose Tot Lot.' }),
  pleasure('Pritchard Playground', '295 Pritchard Ave'),
  pleasure('Robertson Park', '665 Radford St', { notes: 'OpenStreetMap has it as John Yuzyk Park.' }),
  pleasure('Tanoak Tot Lot', '53 Hillhouse Rd'),
  pleasure('Vimy Ridge Memorial Park', '821 Preston Ave'),
  pleasure('Voyageur Park', '71 Voyageur Ave'),

  // South area
  pleasure('Belair Park', '15 Belair Rd'),
  pleasure('Bridgwater Lakes', 'Bridge Lake Dr and Sablewood Rd North'),
  pleasure('Byng Park', '913 Byng Pl'),
  pleasure('Caron Park', '50 Cass St'),
  pleasure('Crescent Drive Park', '781 Crescent Dr', { notes: MIDDLE }),
  pleasure('Eaglewood Park', '110 Eaglewood Dr'),
  pleasure('Fort Rouge Leisure Centre', '625 Osborne St'),
  pleasure('Harrow Park', '1000 Fleet Ave'),
  pleasure('Kirkbridge Park', undefined, {
    q: 'Kirkbridge Park, Bairdmore Boulevard, Winnipeg, Manitoba',
    notes: 'On the north side of the west parking lot, off Bairdmore Blvd.',
  }),
  pleasure('Parc de Moissac', '920 St Gabriel Ave'),
  pleasure('Shoreham Bay', 'Shoreham Bay'),
  pleasure('Sir John Franklin Park', '1405 Wellington Cres'),
  pleasure('Parc Trottier', 'West end of Dorge Dr, south of Gendreau Ave'),

  // The Forks, run by the Forks North Portage Partnership, not the city.
  rink({
    city: 'Winnipeg',
    slug: 'the-forks-canopy',
    name: 'The Forks Canopy Rink',
    address: '1 Forks Market Rd',
    q: 'The Forks Market, Winnipeg, Manitoba',
    sources: [FORKS_CANOPY, FORKS_PARK, FORKS_STATUS, FORKS_SKATES],
    kind: 'refrigerated',
    cost: 'free',
    cost_note: 'Skate rental CA$8 adults, CA$4 children and seniors.',
    maintainer: 'private',
    skate_rental: true,
    hours_note: 'Open or closed is posted on the Skating Trail & Park Conditions page. Skate rental daily 10 am–10 pm, weather permitting.',
    notes: 'An artificially cooled rink under the canopy near The Forks Market; The Forks calls it perfect for beginners. Over a kilometre of groomed skating trail leads on to the CN Stage rink. Placed at the market.',
  }),
  rink({
    city: 'Winnipeg',
    slug: 'the-forks-cn-stage',
    name: 'CN Stage Rink, The Forks',
    q: 'CN Stage, Winnipeg, Manitoba',
    sources: [FORKS_PARK, FORKS_STATUS, FORKS_LIST],
    maintainer: 'private',
    pickup: true,
    hours_note: 'Open or closed is posted on the Skating Trail & Park Conditions page.',
    notes: 'The shinny rink of The Forks’ Winter Park, reached by about a kilometre of groomed skating trail.',
  }),
  rink({
    city: 'Winnipeg',
    slug: 'nestaweya-river-trail',
    name: 'Nestaweya River Trail and Forks Port Rink',
    q: 'Nestaweya River Trail, Winnipeg, Manitoba',
    sources: [FORKS_TRAIL, FORKS_STATUS, FORKS_LIST],
    kind: 'natural',
    maintainer: 'private',
    skate_rental: true,
    hours_note: 'Posted section by section on the Skating Trail & Park Conditions page.',
    notes: 'A naturally frozen skating trail on the Red and Assiniboine rivers, with a rink at The Forks Port.',
  }),
];

// ---------------------------------------------------------------------------
// Brandon. "Rinks are operated by noted Community Centre and hours vary."
const brandon = (name, page, address, rest) =>
  rink({
    city: 'Brandon',
    slug: page,
    name: `${name} Community Centre Rink`,
    address,
    q: `${name} Community Centre, Brandon, Manitoba`,
    sources: [BRANDON, brandonCentre(name, page)],
    maintainer: 'volunteer',
    hours_note: 'Run by the community centre; hours vary.',
    ...rest,
  });

const BRANDON_RINKS = [
  rink({
    city: 'Brandon',
    slug: 'community-sportsplex',
    name: 'Brandon’s Community Sportsplex Outdoor Rink',
    address: '30 Knowlton Dr',
    sources: [BRANDON, BRANDON_SPORTSPLEX],
    boards: 'full',
    nets: true,
    hours_note: 'Daily 9 am–10 pm when it opened in December 2024; the city’s page gives no hours now.',
    notes: 'On the track infield, with boards, netting and hockey nets. Unsupervised; no body contact.',
  }),
  brandon('Central', 'central', '529 4th St', { sources: [BRANDON] }),
  brandon('East End', 'east-end', '405 Park St', { sources: [BRANDON] }),
  brandon('Green Acres', 'green-acres', '411 Queens Ave E', { sources: [BRANDON] }),
  brandon('North End', 'north-end', '1313 Stickney Ave', {
    sources: [BRANDON_FIELDS],
    sheets: 2,
    boards: 'full',
    lights: true,
    status: 'unverified',
    maintainer: 'city',
    hours_note: undefined,
    notes: 'The city’s athletic fields page lists a lit hockey rink and a lit ice skating rink at North End Park, but its outdoor ice rinks page does not list the site.',
  }),
  rink({
    city: 'Brandon',
    slug: 'skating-oval',
    name: 'Brandon Skating Oval',
    address: 'McGregor Ave',
    sources: [BRANDON, BRANDON_FIELDS],
    boards: 'none',
    cost: 'free',
    lights: true,
    warming_house: true,
    restrooms: true,
    pickup: false,
    stick_and_puck: false,
    hours_note: 'Lights go off at 11 pm. Unsupervised.',
    notes: 'A skating oval and ice paths through the Waterfall of Lights, immediately west of the Community Services Complex. Warming shacks, portable washrooms and fire pits. No sticks or pucks.',
  }),
  brandon('West End', 'west-end', '247 23rd St', { sources: [BRANDON] }),
  brandon('Westridge', 'westridge', '32 Willowdale Cres', {
    hours_note: 'Mon–Fri 8 am–9 pm, Sat–Sun noon–9 pm; open to the public.',
  }),
  brandon('Valleyview', 'valleyview', '77 Whillier Dr', {
    sheets: 2,
    boards: 'full',
    pickup: true,
    notes: 'The centre’s page lists hockey and skating rinks in winter: two sheets, the hockey one boarded.',
  }),
];

// ---------------------------------------------------------------------------
// Steinbach: "two free public outdoor skating rinks ... weather permitting".
const STEINBACH_RINKS = [
  rink({
    city: 'Steinbach',
    slug: 'southeast-event-centre',
    name: 'Outdoor Rink by Southeast Event Centre',
    address: '321 Elmdale St',
    // The event centre is not in OpenStreetMap; the arena it is joined to is.
    q: 'T.G. Smith Centre, Steinbach, Manitoba',
    sources: [STEINBACH, STEINBACH_RENTALS, STEINBACH_CORNER],
    cost: 'free',
    pickup: true,
    notes: 'For both skating and shinny, at Elmdale St and Barkman Ave; beach volleyball courts in summer. Weather permitting. Placed at the T.G. Smith Centre, which the event centre adjoins.',
  }),
  rink({
    city: 'Steinbach',
    slug: 'jake-epp-library',
    name: 'Jake Epp Library Outdoor Rink',
    address: '255 Elmdale St',
    sources: [STEINBACH],
    cost: 'free',
    lights: true,
    warming_house: true,
    pickup: false,
    stick_and_puck: false,
    notes: 'Pleasure skating only, beside the library. Bordered by bales, with lights for evening skating and a warming hut. Weather permitting.',
  }),
];

// ---------------------------------------------------------------------------
// Portage la Prairie. The only page that names the city’s four rinks is a January
// 2024 notice, so they are 'unverified'. Koko Platz is run by its own volunteers.
const plap = (name, where, rest) =>
  rink({
    city: 'Portage la Prairie',
    name: `${name} Outdoor Rink`,
    slug: slugify(name),
    address: where,
    q: `${name}, Portage la Prairie, Manitoba`,
    sources: [PORTAGE],
    kind: 'flooded',
    boards: 'full',
    status: 'unverified',
    notes: 'One of four rinks the city said in January 2024 that it boards, floods and cleans for public use. No later notice was found.',
    ...rest,
  });

const PORTAGE_RINKS = [
  rink({
    city: 'Portage la Prairie',
    slug: 'koko-platz',
    name: 'Koko Platz Recreation Club Outdoor Rink',
    address: '6 Garrioch Park Dr',
    q: '6 Garrioch Park Drive, Portage la Prairie, Manitoba',
    sources: [KOKO, KOKO_HOME, KOKO_CONTACT, PORTAGE_GUIDE],
    kind: 'flooded',
    cost: 'fee',
    cost_note: 'Drop-in CA$5 a skate; members skate free, and kids 5 and under are free.',
    maintainer: 'volunteer',
    lights: true,
    restrooms: true,
    pickup: true,
    stick_and_puck: true,
    season: { opens: '11-01', closes: '03-31' },
    hours_note: 'November–March, weather dependent. Mon–Fri 5–9 pm, Sat–Sun 1–9 pm, split between public skating, sticks and pucks, and shared ice. Outside those hours skate at your own risk; lights off at 10 pm.',
    notes: 'New rink, volunteer-run, reopened winter 2025 after a 2021 fire. Washrooms and a change room during open hours. The city’s 2026 guide gives different weekend hours.',
  }),
  plap('Red River College', 'Saskatchewan Ave and 5th St SE'),
  plap('North Memorial School', '6th Ave and 6th St NE'),
  plap('Prosvita Park', '7th Ave and 3rd St NW'),
  plap('McKay Playground', '15th St NW and McKay Ave'),
];

// ---------------------------------------------------------------------------
// Winkler. "Skating, hockey, and family-friendly recreation."
const winkler = (name, slug, address, rest) =>
  rink({ city: 'Winkler', slug, name, address, sources: [WINKLER], pickup: true, hours_note: 'Open throughout the season.', ...rest });

const WINKLER_RINKS = [
  winkler('Meridian Exhibition Centre Outdoor Rink', 'meridian-exhibition-centre', 'Grandeur Ave and Park St', {
    q: 'Meridian Exhibition Centre, Winkler, Manitoba',
    notes: 'West of the Meridian Exhibition Centre; placed at the centre.',
  }),
  winkler('RCU Outdoor Rink (Emerado Park)', 'emerado-park', '675 Prairie View Dr', {
    q: '675 Prairie View Drive, Winkler, Manitoba',
    warming_house: true,
    hours_note: 'Warming shack daily 10 am–10 pm in season.',
  }),
  winkler('Snowdrop Drive Outdoor Rink', 'snowdrop-drive', 'Snowdrop Dr'),
  winkler('Winkler Elementary School Outdoor Rink', 'winkler-elementary-school', '9th St and Mountain Ave', {
    q: 'Winkler Elementary School, Winkler, Manitoba',
  }),
];

// ---------------------------------------------------------------------------
const SELKIRK_RINKS = [
  rink({
    city: 'Selkirk',
    slug: 'water-tower-park',
    name: 'Water Tower Park Outdoor Rink',
    address: '368 Jemima St',
    sources: [SELKIRK],
    cost: 'free',
    pickup: true,
    skate_rental: false,
    hours_note: 'Typically mid-December through February, weather permitting.',
    notes: 'Across from the Selkirk Arena; casual skating and friendly hockey share the ice. The Kin Centre is sometimes open to change in, with no set hours.',
  }),
];

// ---------------------------------------------------------------------------
// Thompson. The city page says the outdoor rinks are flooded and always open, but
// names none; the three parks come from Travel Manitoba.
const THOMPSON = src('City of Thompson — Arenas & Skating', 'https://thompson.ca/p/arenas-skating');
const TRAVEL_MB_NORTH = src(
  'Travel Manitoba — Hockey & Indoor/Outdoor Rinks, Manitoba North',
  'https://www.travelmanitoba.com/manitoba-north/things-to-do/ice-skating/',
);
const thompson = (park) =>
  rink({
    city: 'Thompson',
    slug: slugify(park),
    name: `${park} Outdoor Rink`,
    q: `${park}, Thompson, Manitoba`,
    sources: [THOMPSON, TRAVEL_MB_NORTH],
    kind: 'flooded',
    hours_note: 'Always accessible once flooded; lighting hours are limited. Closed when it is colder than -35°C.',
    notes: `The rink is named by Travel Manitoba; the city page lists no rinks by name. ${MIDDLE}`,
  });
const THOMPSON_RINKS = [thompson('Eastwood Park'), thompson('Juniper Park'), thompson('Southwood Park')];

// ---------------------------------------------------------------------------
// Flin Flon. The seasonal facilities page names seven rinks with Street View links
// only; the community profile says they are for casual skating and shinny.
const FLIN_FLON = src('City of Flin Flon — Seasonal Facilities', 'https://cityofflinflon.ca/seasonal-facilities');
const FLIN_FLON_PROFILE = src('City of Flin Flon — Sports and Recreation', 'https://www.cityofflinflon.ca/profile-recreation');
const flinFlon = (name, q) =>
  rink({
    city: 'Flin Flon',
    slug: slugify(name.replace(/ Rink$/, '')),
    name: / Rink$/.test(name) ? name : `${name} Outdoor Rink`,
    q,
    sources: [FLIN_FLON, FLIN_FLON_PROFILE],
    kind: 'flooded',
    pickup: true,
    notes: 'Flooded every winter by the city; skaters usually clear the snow themselves after a snowfall. The city gives no address, only a Street View link.',
  });
const FLIN_FLON_RINKS = [
  flinFlon('Birchview Rink', 'Birchview, Flin Flon, Manitoba'),
  flinFlon('South Hudson', 'South Hudson, Flin Flon, Manitoba'),
  flinFlon('Channing', 'Channing, Flin Flon, Manitoba'),
  flinFlon('Creekside', 'Creekside Drive, Flin Flon, Manitoba'),
  flinFlon('Alder Ave', 'Alder Avenue, Flin Flon, Manitoba'),
  flinFlon('Trailer Court', 'Trailer Court, Flin Flon, Manitoba'),
  flinFlon('Prince Charles', 'Prince Charles, Flin Flon, Manitoba'),
];

// ---------------------------------------------------------------------------
// Dauphin. Dauphin Recreation Services (Parkland Recreation Services) runs the DMCC
// Grounds, a 50-acre site; the page does not say where on it the rink is.
const DAUPHIN = src('Parkland Recreation Services (Dauphin) — DMCC Grounds', 'https://dauphinrec.com/facilities/dmcc-grounds');
const DAUPHIN_RINKS = [
  rink({
    city: 'Dauphin',
    slug: 'dct-outdoor-rink',
    name: 'DCT Outdoor Rink (DMCC Grounds)',
    q: 'Credit Union Place, Dauphin, Manitoba',
    sources: [DAUPHIN],
    maintainer: 'district',
    lights: true,
    notes: 'On the DMCC Grounds (main entrance off 1st Ave SE), with a heated dressing area and a lighted ice surface. Placed at Credit Union Place on the same grounds.',
  }),
];

// Known, sourced and not placed.
const WHOLE_STREET = 'OpenStreetMap has no house numbers on this street, so the address comes back as the whole street, and the venue is not there by name.';
const NOT_FOUND = 'Not in OpenStreetMap under the name, and the intersection the city gives does not geocode.';
const BLOCKED = {
  'ca-mb-winnipeg-bridgwater-lakes': 'The city gives an intersection, which does not geocode; the name comes back as the whole neighbourhood.',
  'ca-mb-winnipeg-shoreham-bay': 'The city gives only the street, which comes back as the whole street.',
  'ca-mb-winnipeg-parc-trottier': 'Not in OpenStreetMap under the name; the city describes the spot by streets, which does not geocode.',
  'ca-mb-winnipeg-the-forks-cn-stage': 'Not in OpenStreetMap as CN Stage, and The Forks gives no address for it.',
  'ca-mb-winnipeg-nestaweya-river-trail': 'A trail on two rivers with no single spot; neither the trail nor The Forks Port is in OpenStreetMap by name.',
  'ca-mb-brandon-central': WHOLE_STREET,
  'ca-mb-brandon-green-acres': WHOLE_STREET,
  'ca-mb-brandon-westridge': WHOLE_STREET,
  'ca-mb-brandon-skating-oval': 'The city gives only McGregor Avenue, which comes back as the whole street; the oval and Canada Games Park are not in OpenStreetMap by name.',
  'ca-mb-portage-la-prairie-prosvita-park': NOT_FOUND,
  'ca-mb-portage-la-prairie-mckay-playground': NOT_FOUND,
  'ca-mb-winkler-snowdrop-drive': 'The city gives only the street, which comes back as the whole street.',
  'ca-mb-selkirk-water-tower-park': WHOLE_STREET,
  'ca-mb-flin-flon-birchview': 'The city gives only a name and a Street View link; Birchview is not in OpenStreetMap as a park, street or neighbourhood.',
  'ca-mb-flin-flon-south-hudson': 'The city gives only a name and a Street View link; South Hudson does not geocode in Flin Flon.',
  'ca-mb-flin-flon-trailer-court': 'The city gives only "Trailer Court" and a Street View link; no trailer court in Flin Flon is in OpenStreetMap by name.',
};

const ALL = [...WINNIPEG_RINKS, ...BRANDON_RINKS, ...STEINBACH_RINKS, ...PORTAGE_RINKS, ...WINKLER_RINKS, ...SELKIRK_RINKS, ...THOMPSON_RINKS, ...FLIN_FLON_RINKS, ...DAUPHIN_RINKS];

export const region = {
  file: 'ca-mb',
  region: 'MB',
  country: 'CA',
  timezone: 'America/Winnipeg',
  records: ALL.filter((r) => !BLOCKED[r.id]),
  pending: ALL.filter((r) => BLOCKED[r.id]).map(({ q, ...r }) => ({ ...r, region: 'MB', country: 'CA', blocked_on: BLOCKED[r.id] })),
};
