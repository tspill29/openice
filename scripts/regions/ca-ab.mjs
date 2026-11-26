// Alberta. Started 2026-11-25 with the six largest cities on the list.
//
// Every list here is the city's own. Calgary and Red Deer say they flood their
// rinks, and Medicine Hat's volunteers do; Edmonton and St. Albert do not say how
// the ice is made, so `kind` is 'unknown' there bar the freezeways. The status
// columns on these pages still showed the end of last season, so nothing is taken
// from them.
const READ = '2026-11-25';

const src = (name, url) => ({ name, url, retrieved: READ });

const CALGARY = src('City of Calgary — Outdoor skating rinks', 'https://www.calgary.ca/parks/activities/outdoor-skating-rinks.html');
const CALGARY_TRAILS = src('City of Calgary — Ice trails', 'https://www.calgary.ca/parks/activities/ice-trails.html');
const CALGARY_ADOPT = src('City of Calgary — Adopt-a-Rink volunteer program', 'https://www.calgary.ca/volunteer/adopt-a-rink.html');
const calgaryPark = (name, page) => src(`City of Calgary — ${name}`, `https://www.calgary.ca/parks/${page}.html`);

const EDMONTON = src('City of Edmonton — Outdoor Skating Rinks and Ice Surfaces', 'https://www.edmonton.ca/activities_parks_recreation/outdoor-ice-rinks');
const edmontonPark = (name, page) => src(`City of Edmonton — ${name}`, `https://www.edmonton.ca/activities_parks_recreation/parks_rivervalley/${page}`);

const RED_DEER = src('City of Red Deer — Outdoor Skating', 'https://www.reddeer.ca/recreation-and-culture/outdoor-recreation/cold-weather-activities/outdoor-skating/');
const RED_DEER_CLASS = src(
  'City of Red Deer — Outdoor Rink Classifications and Standards of Practice (pdf)',
  'https://www.reddeer.ca/media/reddeerca/recreation-and-culture/outdoor-facilities/Outdoor-Rink-Classifications-and-Standards-of-Practice.pdf',
);
const BOWER_PONDS = src(
  'City of Red Deer — Bower Ponds',
  'https://www.reddeer.ca/recreation-and-culture/outdoor-recreation/year-round-activities/multi-use-trails-and-parks/bower-ponds/',
);
const SETTERS = src(
  'City of Red Deer — Setters Place at Great Chief Park',
  'https://www.reddeer.ca/recreation-and-culture/recreation/recreation-facilities/setters-place-at-great-chief-park/',
);

const LETHBRIDGE = src(
  'City of Lethbridge — Arenas and Skating (lake ice and outdoor skating)',
  'https://www.lethbridge.ca/parks-leisure-recreation/arenas-and-skating',
);
const lethbridgePark = (name, page) => src(`City of Lethbridge — ${name}`, `https://www.lethbridge.ca/parks-leisure-recreation/parks-and-playgrounds/${page}/`);

const ST_ALBERT = src('City of St. Albert — Outdoor Skating & Ice Conditions', 'https://stalbert.ca/rec/facilities/sports/rinks/');
const FREEZEWAY = src('City of St. Albert — Freezeway Fun Facts (Feb. 23, 2021)', 'https://stalbert.ca/rec/community/blog/freezeway-facts/');

const MEDICINE_HAT = src(
  'City of Medicine Hat — Skating & Shinny (outdoor rinks and ponds)',
  'https://www.medicinehat.ca/parks-recreation/programs-activities/skating-shinny/',
);

const slugify = (s) =>
  s
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[’'.]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** Everything not passed is unknown or absent. */
function rink({ city, slug, name, address, q, sources, url, sheets = 1, boards = 'unknown', kind = 'unknown', cost = 'unknown', maintainer = 'city', ...rest }) {
  return {
    id: `ca-ab-${slugify(city)}-${slug ?? slugify(name)}`,
    name,
    ...(address ? { address } : {}),
    city,
    q: q ?? `${address}, ${city}, Alberta`,
    kind,
    sheets,
    boards,
    cost,
    maintainer,
    url: url ?? sources[0].url,
    sources,
    status: 'seasonal',
    ...rest,
  };
}

// ---------------------------------------------------------------------------
// Calgary, the city's own eight. "Flooded as needed", free, no sticks or nets.
// North Glenmore is the exception: its status table names a Shinny Hockey Rink.
const CAL_HOURS = 'Whether it is open is posted by park on the city’s rinks page.';

function cal(name, address, page, { shinny, notes, ...rest } = {}) {
  return rink({
    city: 'Calgary',
    slug: slugify(name),
    name: `${name} Rink`,
    address,
    q: `${name}, Calgary, Alberta`,
    sources: [CALGARY, ...(page ? [calgaryPark(name, page)] : [])],
    kind: 'flooded',
    cost: 'free',
    ...(shinny ? { pickup: true } : { pickup: false, stick_and_puck: false }),
    hours_note: CAL_HOURS,
    notes: notes ?? 'Skating only: no hockey sticks or nets.',
    ...rest,
  });
}

const CALGARY_CITY = [
  cal('Big Marlborough Park', '6033 Madigan Dr NE', 'big-marlborough-park', {
    notes: 'Skating only: no hockey sticks or nets. The Adopt-a-Rink list gives the same address under Marlborough Park.',
  }),
  cal('Bowness Park', '8900 48 Ave NW', null, {
    sources: [CALGARY, CALGARY_TRAILS, calgaryPark('Bowness Park winter features', 'bowness-park-winter-activities')],
    skate_rental: true,
    hours_note: `Ice trail daily 10 am–11 pm, mid-November to mid-March, weather dependent. ${CAL_HOURS}`,
    notes: 'A rink and a 1.6 km (about 1 mile) ice trail beside the Bow River. Skating only: no hockey sticks or nets. Skate rentals by the University of Calgary Outdoor Centre.',
  }),
  cal('Carburn Park', '67 Riverview Dr SE', 'carburn-park', { restrooms: true }),
  cal('North Glenmore Park', '7305 Crowchild Tr SW', null, {
    sources: [CALGARY, CALGARY_TRAILS, calgaryPark('North Glenmore Park', 'north-glenmore-park')],
    // Bare "North Glenmore Park" is the neighbourhood of that name, north of the park.
    q: 'North Glenmore Park, Glenmore Park, Calgary, Alberta',
    shinny: true,
    boards: 'full',
    hours_note: `Ice trail daily 11 am–10 pm, mid-November to mid-March, weather dependent. ${CAL_HOURS}`,
    notes: 'The one city rink listed as a shinny hockey rink, though the same page’s general rule bans sticks and nets. Its 730-metre (about 2,395 ft) connected ice trail is skating only.',
  }),
  cal('Prairie Winds Park', '223 Castleridge Blvd NE', 'prairie-winds-park', {
    notes: 'North of the cricket pitch. Skating only: no hockey sticks or nets. Park hours 5 am–11 pm.',
  }),
  cal('Prince’s Island Park', '4 St and 1 Ave SW', 'princes-island-park', {
    skate_rental: true,
    restrooms: true,
    hours_note: `5 am–11 pm when open. ${CAL_HOURS}`,
    notes: 'Natural ice on the park lagoon, downtown. Skating only: no hockey sticks or nets. Year-round washroom under River Café.',
  }),
  cal('Thomson Family Park', '1236 16 Ave SW', 'thomson-family-park'),
  cal('West Confederation Park', '2019 Chicoutimi Dr NW', null, {
    sources: [CALGARY, calgaryPark('Park features, West Confederation Park', 'west-confederation-park-features')],
    lights: true,
    hours_note: `9 am–10 pm daily in winter, weather dependent; the city says most years its rinks open near the last week of December. ${CAL_HOURS}`,
    notes: 'Northeast corner of the park, between the tennis courts and the baseball field. Seasonal lighting until 10 pm, fire pits and two geo-domes. Skating only: no hockey sticks or nets. Washrooms are seasonal.',
  }),
];

// Calgary, Adopt-a-Rink: the list on the program page. "Pleasure skating only.
// Hockey equipment and games are not permitted." No price is given. `where` tells
// two rinks in one community apart. 6033 Madigan Dr NE is left to the city record.
const STAGE_4 = 'On 2026-11-25 the city said flooding of outdoor rinks is not permitted during its Stage 4 water restrictions.';

function adopt(community, address, { where, track, ...rest } = {}) {
  return rink({
    city: 'Calgary',
    slug: `adopt-${slugify(community)}${where ? `-${slugify(where)}` : ''}`,
    name: `${community} Adopt-a-Rink${where ? ` (${where})` : ''}`,
    address,
    sources: [CALGARY_ADOPT],
    kind: 'flooded',
    boards: track ? 'none' : 'unknown',
    pickup: false,
    stick_and_puck: false,
    maintainer: 'volunteer',
    hours_note: STAGE_4,
    notes: `${track ? 'A skate track beside the community rink. ' : ''}Flooded and kept by volunteers. Pleasure skating only: no hockey equipment or games. The city says locations change with volunteers.`,
    ...rest,
  });
}

const CALGARY_ADOPTED = [
  adopt('Altadore', '1908 47 Ave SW', { where: '47 Ave SW' }),
  adopt('Altadore', '3815 16 St SW', { where: '16 St SW' }),
  adopt('Britannia', '925 Crescent Blvd SW'),
  adopt('Cedarbrae', '475 Cedarille Cr SW'),
  adopt('Chaparral', '135 Chaparral Valley Square SE'),
  adopt('Chinook Park', '91 Colleen Cr SW'),
  adopt('Cougar Ridge', '625 Cougar Ridge Dr SW'),
  adopt('Discovery Ridge', '3 Discovery Ridge Gate SW'),
  adopt('Eagle Ridge', '39 Eagle Ridge Pl SW'),
  adopt('Elbow Park', '3820 13A St SW'),
  adopt('Evergreen', '1150 Everidge Dr SW'),
  adopt('Fairview', '45 Flavelle Rd SE'),
  adopt('Garrison Green', '2640 Dallaire Ave SW'),
  adopt('Garrison Woods', '34 Ypres Green SW'),
  adopt('Glenbrook', '4725 Graham Dr SW'),
  adopt('Killarney', '3620 Kildare Cr SW'),
  adopt('Kelvin Grove', '1315 Kelowna Cr SW'),
  adopt('Legacy', '346 Legacy Blvd SE'),
  adopt('Maple Ridge', '10828 MapleCrest Rd SE'),
  adopt('Mayfair', '160 Malibou Rd SW'),
  adopt('McKenzie Towne', '433 McKenzie Towne Dr SE'),
  adopt('Meadowlark', '623 58 Ave SW'),
  adopt('Oakridge', '9605 Oakcliffe Dr SW'),
  adopt('Ogden', '2324 74 Ave SE'),
  adopt('Ramsay', '2077 Ramsay St SE', { where: 'Ramsay St SE' }),
  adopt('Ramsay', '1120 10 St SE', { where: '10 St SE' }),
  adopt('Richmond-Knob Hill', '2433 26 Ave SW', { track: true }),
  adopt('Silverado', '131 Silverado Blvd SW'),
  adopt('Springbank Hill', '3804 Springbank Blvd SW'),
  adopt('Walden', '34 Walden Heights SE'),
  adopt('West Springs', '148 West Grove Way SW'),
  adopt('Willow Park', '555 Winterbourne Cres SE'),
  adopt('Woodbine', '257 Woodbriar Cir SW', { where: 'Woodbriar Cir SW' }),
  adopt('Woodbine', '49 Woodmark Cr SW', { where: 'Woodmark Cr SW' }),
  adopt('Bowness', '4603 82 St NW', { where: '82 St NW' }),
  adopt('Bowness', '6307 Bowview Rd NW', { where: 'Bowview Rd NW' }),
  adopt('Country Hills', '719 Country Hills Dr NW'),
  adopt('Greenview', '4428 Greenview Dr NE'),
  adopt('Hamptons', '10370 Hamptons Blvd NW', { track: true }),
  adopt('Hawkwood', '545 Hawkford Way NW'),
  adopt('Hillhurst', '1715 Broadview Rd NW'),
  adopt('Houndsfield Heights', '1404 21 St NW'),
  adopt('Huntington Hills', '130 Huntington Gr NW', { where: 'Huntington Gr NW' }),
  adopt('Huntington Hills', '7831 Hunterquay Way NW', { where: 'Hunterquay Way NW' }),
  adopt('Kincora', '1100 Kincora Dr NW'),
  adopt('Mayland Heights', '320 19 St NE'),
  adopt('Mount Pleasant', '607 30 Ave NW'),
  adopt('Renfrew', '1116 Rupert Rd NW'),
  adopt('Sage Hill', '235 Sage Valley Dr NW'),
  adopt('Sherwood', '264-100 Sherwood Pl NW'),
  adopt('Silver Springs', 'Beside 232 Silver Springs Green NW', { where: 'Silver Springs Green NW', q: '232 Silver Springs Green NW, Calgary, Alberta' }),
  adopt('Silver Springs', '204 Silver Valley Rd NW', { where: 'Silver Valley Rd NW' }),
  adopt('Sunnyside', '5A St and 3 Ave NW', { q: 'Sunnyside Outdoor Skating Rink, Calgary' }),
  adopt('Taradale', 'Green space between Taralake Way NE and Taralake Manor NE'),
  adopt('Tuscany', '62 Tuscany Reserve Gate NW'),
  adopt('University Heights', 'Green space between Utah Pl NW and Utah Crescent NW'),
  adopt('Varsity', '25 Varsville Place NW', { where: 'Varsville Place NW' }),
  adopt('Varsity', '4931 Viceroy Dr NW', { where: 'Viceroy Dr NW' }),
  adopt('West Hillhurst', '616 28 St NW', { where: '28 St NW' }),
  adopt('West Hillhurst', '2132 2 Ave NW', { where: '2 Ave NW' }),
  adopt('Winston Heights', '9 Marsden Rd NE'),
];

// ---------------------------------------------------------------------------
// Edmonton, the city-operated ice. "Admission is free for all City of Edmonton
// operated outdoor skating facilities." Only Rundle has a shinny area.
function edm(name, slug, address, { sources = [], ...rest }) {
  return rink({ city: 'Edmonton', slug, name, address, sources: [EDMONTON, ...sources], cost: 'free', ...rest });
}
const EDM_STICKS = 'The city allows sticks and pucks only in shinny and hockey areas.';

const EDMONTON_RINKS = [
  edm('Rundle Park IceWay and Shinny Ice', 'rundle-park', '2909 113 Avenue', {
    sources: [edmontonPark('Rundle Park', 'rundle-park')],
    q: 'Rundle Park, Edmonton, Alberta',
    pickup: true,
    skate_rental: true,
    restrooms: true,
    warming_house: true,
    hours_note: 'IceWay and ice surface 10 am–10 pm; Rundle Family Centre 9 am–10 pm. Check the city’s ice status first.',
    notes: 'Shinny is allowed only on the ice surface at the end of the IceWay trail, reached by skating in; no sticks or pucks on the IceWay. Skate change, warming station and rentals on site.',
  }),
  edm('Victoria Park Oval and IceWay', 'victoria-park', '12030 River Valley Road', {
    sources: [edmontonPark('Victoria Park', 'victoria-park')],
    q: 'Victoria Park, Edmonton, Alberta',
    restrooms: true,
    pickup: false,
    stick_and_puck: false,
    hours_note:
      'IceWay 10 am–10 pm. Oval Mon/Wed 10 am–5 pm and 7–10 pm, Tue/Thu 10 am–5 pm and 9–10 pm, Fri–Sun 10 am–10 pm; speed skating only in the gaps, except Dec 25–Jan 1.',
    notes: 'A leisure skating oval and an ice trail; no sticks or pucks on either. Pavilion with skate change rooms.',
  }),
  edm('City Hall Outdoor Ice', 'city-hall', '1 Sir Winston Churchill Square', {
    q: 'Edmonton City Hall, Edmonton, Alberta',
    notes: `Downtown skating beside City Hall. ${EDM_STICKS} No hours or dates posted on 2026-11-25.`,
  }),
  edm('Sir Wilfrid Laurier Park Ice', 'sir-wilfrid-laurier-park', '13221 Buena Vista Road', {
    q: 'Sir Wilfrid Laurier Park, Edmonton, Alberta',
    restrooms: true,
    pickup: false,
    stick_and_puck: false,
    hours_note: 'Ice 10 am–9 pm; washrooms 9 am–9 pm.',
    notes: 'No sticks or pucks on the ice.',
  }),
  edm('Castle Downs Park Ice', 'castle-downs-park', '11510 153 Avenue', {
    // The park is not in OpenStreetMap; the arena beside it at 11520 is.
    q: 'Castle Downs Arena, Edmonton',
    restrooms: true,
    hours_note: 'Pavilion (washrooms only) 9 am–10 pm.',
    notes: `Skate change areas are outside; the pavilion lounge is closed. ${EDM_STICKS}`,
  }),
  edm('Jackie Parker Park Ice', 'jackie-parker-park', '4540 50 Street', {
    q: 'Jackie Parker Park, Edmonton, Alberta',
    restrooms: true,
    pickup: false,
    stick_and_puck: false,
    hours_note: 'Pavilion 6 am–9 pm.',
    notes: 'No sticks or pucks on the ice. Skate change areas are outside; the pavilion lounge is closed.',
  }),
  edm('The Meadows Outdoor Leisure Ice', 'the-meadows', '2704 17 Street', {
    q: 'Meadows Community Recreation Centre, Edmonton, Alberta',
    restrooms: true,
    hours_note: 'Ice 8:30 am–10:30 pm.',
    notes: `Leisure ice with skate change rooms next to it and indoor washrooms. ${EDM_STICKS}`,
  }),
];

// ---------------------------------------------------------------------------
// Red Deer. `type` is the city's column: BS = Board & Snowbank, B = Board,
// 2B = two boarded, S = Snowbank. `shack` is its "Neighbourhood Activity Centre
// On Site (Indoor Skate Shack)" column. A Yes does not say it is open to skaters,
// so it is a note; a No is a No. Anders on the Lake and West Lake are left out:
// the city closes them as storm ponds.
const RD_TYPES = {
  BS: { sheets: 2, boards: 'full', pickup: true, say: 'A boarded rink for hockey and ringette and a snowbank rink for leisure skating (no sticks or pucks).' },
  B: { sheets: 1, boards: 'full', pickup: true, say: 'A boarded rink for hockey and ringette.' },
  '2B': { sheets: 2, boards: 'full', pickup: true, say: 'Two boarded rinks for hockey and ringette.' },
  S: { sheets: 1, boards: 'none', pickup: false, stick_and_puck: false, say: 'A snowbank rink for leisure skating; no sticks or pucks.' },
};
function rd(place, address, type, shack, { school, slug, ...rest } = {}) {
  const { say, ...t } = RD_TYPES[type];
  return rink({
    city: 'Red Deer',
    slug: slug ?? slugify(place),
    name: `${place} Outdoor Rink${t.sheets > 1 ? 's' : ''}${school ? ` (${school})` : ''}`,
    address,
    sources: [RED_DEER, RED_DEER_CLASS],
    kind: 'flooded',
    ...t,
    ...(shack ? {} : { warming_house: false }),
    phone: '403-342-8238',
    hours_note: 'Open or closed is posted by rink on the city’s page. Where there are lights they shut off below -28°C (-18°F).',
    notes: `${say} ${shack ? 'An indoor skate shack run by the community association is on site; the city does not give its hours.' : 'No indoor skate shack.'} Flooded by the city.`,
    ...rest,
  });
}

// `q` is the school the city names where the address geocodes to the whole street.
const RED_DEER_RINKS = [
  rd('Anders Park', '20 Ayers Avenue', 'BS', false, { school: 'St. Elizabeth Seton School' }),
  rd('Aspen Ridge', '156 Addington Drive', 'BS', false),
  rd('Bower', '85 Boyce Street', '2B', true),
  rd('Clearview Meadows', '93 Cornett Drive', 'BS', true),
  rd('Clearview Ridge', '186 Carrington Drive', 'BS', false, { school: 'Father Henri Voisin School', q: 'Father Henri Voisin School, Red Deer, Alberta' }),
  rd('Davenport', '239 Dempsey Street', 'B', false),
  rd('Dawson Park', '140 Davison Drive', 'BS', false),
  rd('Devonshire', '196 Duston Street', 'BS', false),
  rd('Deer Park Estates', '181 Dowler Street', 'BS', true, { school: 'Holy Family School' }),
  rd('Eastview', '4030 Embury Crescent', 'BS', true, { school: 'Joseph Welsh Elementary School' }),
  rd('Eastview Estates', '120 Ellenwood Drive', 'BS', true),
  rd('Grandview', '4510 41 Avenue', 'BS', true, { school: 'Escuela Vista Grande School' }),
  rd('Highland Green', '65 Halladay Avenue', 'BS', true),
  rd('Inglewood', '253 Inglewood Drive', 'BS', false, { school: 'Don Campbell Elementary School' }),
  rd('Ironstone', '12 Ibbotson Close', 'BS', false),
  rd('Johnstone Crossing', '69 Jordan Parkway', 'BS', false),
  rd('Johnstone Park', 'Jewell Street & Jacobs Close', 'BS', false),
  rd('Kentwood West', '4 Krause Crescent', 'BS', false),
  rd('Kingsgate', '226 Kingston Drive', 'BS', false),
  rd('Lancaster', '275 Lindsay Avenue', 'BS', false, { school: 'St. Francis of Assisi School', q: 'St. Francis of Assisi School, Red Deer, Alberta' }),
  rd('Laredo', '22 St & Lalor Drive', 'BS', false),
  rd('Lonsdale', '26 Lawford Avenue', 'BS', true, { school: 'Mattie McCullough School', q: 'Mattie McCullough School, Red Deer, Alberta' }),
  rd('McLean Park', '91 McLean Street', 'BS', true),
  rd('Morrisroe West', '5 McIntosh Avenue', 'BS', true, { school: 'Annie L. Gaetz School', q: 'Annie L. Gaetz School, Red Deer, Alberta' }),
  rd('Mountview', '4316 32 Street', 'BS', true, { school: 'Mountview Elementary School' }),
  rd('Normandeau', '5707 71 Street', 'BS', false, { school: 'Aspen Heights School', slug: 'normandeau-aspen-heights' }),
  rd('Normandeau', '49 Noble Avenue', 'BS', true, { school: 'Normandeau School' }),
  // The city's page spells it "Odgen".
  rd('Oriole Park', '5 Ogden Avenue', 'BS', true, { school: 'Oriole Park School' }),
  rd('Pines', '141 Pamely Avenue', 'BS', true),
  rd('Riverside Meadows', '6021 57 Avenue', 'BS', true),
  rd('Riverside Meadows', '5901 55 Street', 'S', false, { school: 'Fairview Elementary School', slug: 'riverside-meadows-fairview-school', q: 'Fairview School, Red Deer' }),
  rd('Rosedale Estates', '2 Roland Street', 'BS', true),
  rd('South Hill', '4726 34 Street', 'BS', false, { school: 'École La Prairie' }),
  rd('Timberlands', '302 Timothy Drive', 'B', false, { school: 'Barrie Wilson Elementary School', q: 'Barrie Wilson Elementary School, Red Deer, Alberta' }),
  rd('Victoria Park', '324 Allan Street', 'BS', false),
  rd('Waskasoo', '4402 55 Street', 'B', false, { school: 'Camille J. Lerouge School' }),
  rd('West Park', '3811 57 Avenue', 'BS', true, { school: 'West Park Elementary School', slug: 'west-park-elementary' }),
  rd('West Park', '3310 55 Avenue', 'S', false, { school: 'West Park Middle School', slug: 'west-park-middle-school' }),
  rd('Woodlea', '55 Street & 42 Avenue', 'S', false),
  rink({
    city: 'Red Deer',
    slug: 'bower-ponds',
    name: 'Bower Ponds',
    address: '4707 Fountain Drive',
    q: 'Bower Ponds, Red Deer, Alberta',
    sources: [RED_DEER, BOWER_PONDS, RED_DEER_CLASS],
    kind: 'pond',
    lights: true,
    pickup: false,
    stick_and_puck: false,
    phone: '403-318-6298',
    hours_note: 'Maintained daily. Open or closed is posted on the city’s page. Lights shut off below -28°C (-18°F).',
    notes: 'A natural skating area the city floods, with a shelter on site. No hockey sticks or pucks.',
  }),
  rink({
    city: 'Red Deer',
    slug: 'setters-place-oval',
    name: 'Setters Place Outdoor Ice Oval',
    address: '4707 Fountain Drive',
    q: 'Great Chief Park, Red Deer, Alberta',
    sources: [SETTERS, RED_DEER],
    kind: 'flooded',
    cost: 'fee',
    cost_note: 'Daily admission (cash only) or a monthly recreation pass. Free public skating most Fridays.',
    restrooms: true,
    warming_house: true,
    pickup: false,
    stick_and_puck: false,
    phone: '403-309-8411',
    hours_note: 'Drop-in typically Mon–Thu and Sat–Sun 11 am–4 pm; check the city’s drop-in schedule, as bookings and weather change it.',
    notes: 'A 400-metre (about 1,310 ft) natural-ice oval in Great Chief Park. No hockey sticks or pucks. Heated pavilion space to lace up, free to drop-in skaters.',
  }),
];

// ---------------------------------------------------------------------------
// Lethbridge. Four designated skating areas, checked at least weekly; the two
// Legacy Park ponds are one record because the city places them no more closely.
const LB_HOURS = 'Closed unless the ice meets city standards; the city checks at least weekly and posts the status. Chinook winds can weaken it quickly.';
const LB_HOCKEY = 'The pages read do not mention hockey either way.';
function leth(slug, name, address, kind, park, rest) {
  return rink({ city: 'Lethbridge', slug, name, address, sources: [LETHBRIDGE, park], kind, hours_note: LB_HOURS, restrooms: true, ...rest });
}
const LETHBRIDGE_ICE = [
  leth('henderson-lake', 'Henderson Lake', '2710 Parkside Drive South', 'lake', lethbridgePark('Henderson Lake Park', 'south-parks-and-playgrounds/henderson-lake-park'), {
    q: 'Henderson Lake, Lethbridge, Alberta',
    notes: `One of the city’s four designated skating areas, on a man-made lake. ${LB_HOCKEY}`,
  }),
  leth('nicholas-sheran-lake', 'Nicholas Sheran Lake', '245 McMaster Blvd West', 'lake', lethbridgePark('Nicholas Sheran Park', 'west-parks-and-playgrounds/nicholas-sheran-park'), {
    q: 'Nicholas Sheran Park, Lethbridge, Alberta',
    notes: `One of the city’s four designated skating areas, on a man-made lake. ${LB_HOCKEY}`,
  }),
  leth('legacy-ponds', 'Legacy Park Ponds', '400 Blackwolf Blvd', 'pond', lethbridgePark('Legacy Park', 'north-parks-and-playgrounds/legacy-park'), {
    q: 'Legacy Park, Lethbridge, Alberta',
    sheets: 2,
    notes: `Two of the city’s four designated skating areas: the Northwest Pond and the East Pond, opened and closed separately. Placed at the park. Stay off storm ponds. ${LB_HOCKEY}`,
  }),
];

// ---------------------------------------------------------------------------
// St. Albert. B = boarded ice surface, S = social surface, F = freezeway.
// `byName` asks for the park where the address geocodes to the whole street.
// "Change building" is not called heated or a warming house, so it stays a note.
const SA_HOURS = 'Spontaneous use 5 am–11 pm when not booked. Rink lights run 4–10 pm daily.';
const SA_CHANGE = 'Change building open Wed–Fri 2–10 pm and weekends 1–9 pm.';
const SA_PARTS = { B: 'a boarded rink', S: 'a social ice surface', F: 'a freezeway (skating trail)' };
function sa(name, address, parts, { change, extra, byName, ...rest } = {}) {
  const list = [...parts].map((p) => SA_PARTS[p]).join(' and ');
  const freeze = parts.includes('F');
  const label = { F: 'Freezeway', FS: 'Freezeway and Social Ice', S: 'Social Ice', B: 'Outdoor Rink', BS: 'Outdoor Rink' }[parts];
  return rink({
    city: 'St. Albert',
    slug: slugify(name),
    name: `${name} ${label}`,
    address,
    ...(byName ? { q: `${name}, St. Albert, Alberta` } : {}),
    sources: [ST_ALBERT, ...(freeze ? [FREEZEWAY] : [])],
    sheets: parts.length,
    boards: parts.includes('B') ? 'full' : parts === 'F' ? 'none' : 'unknown',
    ...(freeze ? { kind: 'flooded', lights: true, cost: 'free', cost_note: 'The city said in 2021 that the freezeway costs nothing to use.' } : {}),
    phone: '780-459-1568',
    hours_note: change ? `${SA_HOURS} ${SA_CHANGE}` : SA_HOURS,
    notes: `${list[0].toUpperCase()}${list.slice(1)}. Unsupervised.${extra ? ` ${extra}` : ''}`,
    ...rest,
  });
}
const ST_ALBERT_RINKS = [
  sa('Alpine Park', '36 Alpine Blvd', 'BS', { change: true }),
  sa('Braeside Park', '59 Sir Winston Churchill Ave', 'B', { byName: true }),
  sa('Deer Ridge Park', '120 Deer Ridge Dr', 'B'),
  sa('Deerbourne Park', '5 Deerbourne Dr', 'S'),
  sa('Lions Park', '21 Sir Winston Churchill Ave', 'FS', { byName: true, restrooms: true, extra: 'Washrooms open 8 am–9 pm daily.' }),
  sa('Erin Ridge Park', '40 Erin Ridge Dr', 'S', { byName: true }),
  sa('Element Park', '39 Evermore Cr', 'BS', { byName: true }),
  sa('Flagstone Park', '51 Flagstone Cr', 'BS', { byName: true, change: true }),
  sa('Gatewood Park', '17 Gatewood Ave', 'BS', { byName: true, change: true }),
  sa('Grosvenor Park', '44 Grosvenor Blvd', 'BS', { byName: true }),
  sa('Hodgson Park', '50 Heritage Dr', 'B'),
  // The city's page spells it "Kingwood".
  sa('Kingsmeade Park', '255 Kingswood Blvd', 'BS', { byName: true }),
  sa('Kingswood Park', '395 Sturgeon Rd', 'S', { byName: true, restrooms: true, extra: 'Washroom and change building open 8 am–10 pm daily.' }),
  sa('Larose Park', '149 Larose Dr', 'BS', { change: true }),
  sa('Lacombe Lake Park', '151 McKenney Ave', 'S', { byName: true, restrooms: true, extra: 'Washroom and change building open 8 am–10 pm daily.' }),
  sa('St. Albert Catholic High School', '33 Malmo Ave', 'B'),
  sa('Natalia Park', 'North Ridge Dr & Natalia Way', 'B', { byName: true }),
  sa('Napoleon Park', 'Napoleon Cr', 'S', { byName: true }),
  sa('Oakmont Park', '96 Oak Vista Dr', 'BS'),
  sa('Princeton Park', '28 Princeton Cr', 'S', { byName: true }),
  sa('Rotary Park', '2 Rodeo Dr', 'F', { byName: true, restrooms: true, extra: 'Portable toilets.' }),
  sa('Salisbury Park', '81 Salisbury Ave', 'BS', { byName: true }),
  sa('Willoughby Park', '6 Willoughby Dr', 'BS', { change: true, q: 'Willoughby Rink, St. Albert, Alberta' }),
];

// ---------------------------------------------------------------------------
// Medicine Hat. The Crokicurl rink on the same list is not a skating rink.
function mh(name, address, { pond, seeking, ...rest } = {}) {
  return rink({
    city: 'Medicine Hat',
    slug: slugify(name),
    name: `${name} ${pond ? 'Pond' : 'Outdoor Rink'}`,
    address,
    // Every street address comes back as the whole street; the parks are there by name.
    q: `${name}, Medicine Hat, Alberta`,
    sources: [MEDICINE_HAT],
    kind: pond ? 'pond' : 'flooded',
    hours_note: 'Typically December to March, weather dependent. The city posts each surface’s condition on its page.',
    notes: [
      pond ? 'A pond; the city says to stay off until the ice is at least six inches thick.' : 'Monitored by the city and flooded by Adopt-a-Rink volunteers.',
      'Check the sign at the ice before skating.',
      seeking ? 'On 2026-11-25 the city was still looking for volunteers for it, so it may not open.' : '',
    ]
      .filter(Boolean)
      .join(' '),
    ...rest,
  });
}
const MEDICINE_HAT_RINKS = [
  mh('East Glen Park', '65 East Glen Dr SE'),
  mh('Heald Park', '202 2 Ave NW'),
  mh('Jeffries Park', '372 8 St NE'),
  mh('Kensington Park', 'Connaught Drive SW'),
  mh('Kiwanis Central Park', '900 3 Ave SE'),
  mh('Palliser Park', '47 Palliser Way NE', { seeking: true }),
  mh('River Heights Park', '5 Ave SW'),
  mh('Saamis Rotary Park', 'Saamis Rotary Way SW'),
  mh('Southlands Park', '4500 Southlands Drive SE', { seeking: true }),
  mh('Upland Park', '130 Upland Drive SE'),
  mh('Viterra Park', '2163 Hull Way NE', { seeking: true }),
  mh('Celebration Park', undefined, { pond: true }),
  mh('Leinweber Park', undefined, { pond: true, seeking: true }),
  mh('Southridge Park', undefined, { pond: true, seeking: true }),
];

// ---------------------------------------------------------------------------
// Grande Prairie. The city's table gives lights (until 10 pm) and whether hockey
// is allowed, nothing about boards. Aquatera supplies the rink program's water,
// so the city rinks are flooded; the pond is a pond.
const GRANDE_PRAIRIE = src('City of Grande Prairie — Outdoor Rinks', 'https://cityofgp.com/parks-recreation/gyms-ice-fields/outdoor-rinks');
function gp(name, address, lights, hockey, { pond, slug, ...rest } = {}) {
  return rink({
    city: 'Grande Prairie',
    slug: slug ?? slugify(name),
    name: pond || /oval/i.test(name) ? name : `${name} Outdoor Rink`,
    address,
    sources: [GRANDE_PRAIRIE],
    kind: pond ? 'pond' : 'flooded',
    lights,
    ...(hockey ? { pickup: true, stick_and_puck: true } : { stick_and_puck: false }),
    phone: '780-538-0300',
    hours_note: `Opens once the ice is thick enough; the city posts open or closed on its AccessNow dashboard.${lights ? ' Lights until 10 pm.' : ''}`,
    notes: `${hockey ? 'Hockey allowed.' : 'No hockey.'} Maintained by City of Grande Prairie Parks Operations.`,
    ...rest,
  });
}
const GRANDE_PRAIRIE_RINKS = [
  gp('Alexander Forbes', '7240 Poplar Drive', true, true, { q: 'Alexander Forbes School, Grande Prairie, Alberta' }),
  gp('Crystal Park', '9351 116 Avenue', true, true, { q: 'Crystal Park School, Grande Prairie, Alberta' }),
  gp('Hillside', '9410 106 Avenue', true, true),
  gp('I.V. Macklin', '8876 108 Avenue', false, false, { slug: 'iv-macklin', q: 'I.V. Macklin School, Grande Prairie, Alberta' }),
  gp('J.C. Mackie Park', '108 Avenue & 111 Street', true, false, { slug: 'jc-mackie-park', q: 'J.C. Mackie Park, Grande Prairie, Alberta' }),
  gp('MCC Skating Oval', '9839 103 Avenue', false, false),
  gp('Montrose', '6431 98 Street', true, true),
  gp('Muskoseepi Pond', undefined, true, false, {
    pond: true,
    q: 'Muskoseepi Park, Grande Prairie, Alberta',
    notes: 'A pond in Muskoseepi Park. No hockey. Maintained by City of Grande Prairie Parks Operations.',
  }),
  gp('Swanavon', '8908 100 Street', true, true),
  gp('Parkside', '9617 91A Avenue', false, false),
  rink({
    city: 'Grande Prairie',
    slug: 'aquatera-community-skating-oval',
    name: 'Aquatera Community Skating Oval',
    address: '10 Knowledge Way',
    q: 'Community Knowledge Campus, Grande Prairie, Alberta',
    sources: [GRANDE_PRAIRIE],
    maintainer: 'private',
    stick_and_puck: false,
    hours_note: 'Mondays, Wednesdays and Fridays 6:30–8 pm, per the city’s table. Aquatera posts updates on its Facebook page.',
    notes: 'At the Community Knowledge Campus. Not operated by the city. No hockey.',
  }),
];

// ---------------------------------------------------------------------------
// Airdrie. The city floods once it holds -10°C for a week and requires helmets.
// The page names eight snowbank rinks (it says seven) and six boarded ones. The
// three natural ice surfaces are on its map but not named on the page.
const AIRDRIE = src('City of Airdrie — Outdoor ice rinks', 'https://www.airdrie.ca/index.cfm?serviceID=2103');
const AIR_HOURS = 'Flooded once the temperature holds at -10°C (14°F) for a week. First come, first served; the city does not book outdoor rinks.';
const AIR_SNOW = 'A snowbank rink for passive skating; the city discourages sticks, balls and pucks. Helmets are a condition of use.';
const AIR_BOARD = 'A boarded rink. Helmets are a condition of use.';
function air(name, boarded, { q, place, where, ...rest } = {}) {
  return rink({
    city: 'Airdrie',
    slug: slugify(name),
    name: `${name} ${boarded ? 'Boarded Rink' : 'Snowbank Rink'}`,
    q: q ?? `${place ?? name}, Airdrie, Alberta`,
    sources: [AIRDRIE],
    kind: 'flooded',
    boards: boarded ? 'full' : 'none',
    ...(boarded ? {} : { pickup: false }),
    phone: '311',
    hours_note: AIR_HOURS,
    notes: `${where ? `${where} ` : ''}${boarded ? AIR_BOARD : AIR_SNOW}`,
    ...rest,
  });
}
const AIRDRIE_RINKS = [
  air('Bayview Way Park', false, { q: 'Bayview Way, Airdrie, Alberta', where: 'At the tennis courts, Bayview Way and Bayview Street.' }),
  air('Fletcher Regional Park', false, { place: 'Fletcher Park' }),
  air('Midtown', false, { q: 'Midtown Drive, Airdrie, Alberta', where: 'Green space at Midtown Dr and Midtown Rd.' }),
  air('Northeast Regional Park', false, { place: 'North East Regional Park' }),
  air('Plainsmen Arena / Jensen Park', false, { q: 'Plainsmen Arena, Airdrie, Alberta' }),
  air('Ravenswood', false, { q: 'Ravensmoor Way, Airdrie, Alberta', where: 'Green space at Ravensmoor Cm and Ravensmoor Way.' }),
  air('Town and Country Centre', false, { q: 'Airdrie Town and Country Centre, Airdrie, Alberta' }),
  air('Windsong', false, { place: 'Windstone Park', where: 'Green space near Windstone Ave.' }),
  air('Bayside Drive', true),
  air('Big Springs Crescent', true, { where: 'In the Big Springs Crescent green space.' }),
  air('Chinook Winds Regional Park', true),
  air('East Lake Regional Park', true),
  air('Kings Heights Drive', true),
  air('Monklands Regional Park', true),
];

// ---------------------------------------------------------------------------
// Sherwood Park (Strathcona County). The county's table: boards, snowbank,
// path, lights, shelter, heat. A boarded rink beside a snowbank rink is two
// sheets; a path is mentioned, not counted. Shelter with heat is the county's
// heated change facility, which it says closes at 9 pm.
const STRATHCONA = src('Strathcona County — Outdoor skating', 'https://www.strathcona.ca/recreation-events/activities/outdoor-skating/');
// cols: B boards, S snowbank, P path, L lights, W shelter, H heat.
function sp(name, cols, { q, slug, extra, ...rest } = {}) {
  const has = (c) => cols.includes(c);
  const B = has('B'), S = has('S'), P = has('P');
  const parts = [B && 'a boarded rink', S && 'a snowbank rink', P && 'a skating path'].filter(Boolean);
  const list = parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}` : parts[0];
  const warm = has('H') && has('W');
  return rink({
    city: 'Sherwood Park',
    slug: slug ?? slugify(name),
    name: /path|track/i.test(name) ? name : `${name} Outdoor Rink${B && S ? 's' : ''}`,
    q: q ?? `${name}, Sherwood Park, Alberta`,
    sources: [STRATHCONA],
    sheets: B && S ? 2 : 1,
    boards: B ? 'full' : 'none',
    maintainer: 'county',
    lights: has('L'),
    ...(B ? { pickup: true, stick_and_puck: true } : { pickup: false, stick_and_puck: false }),
    ...(warm ? { warming_house: true } : has('W') ? {} : { warming_house: false }),
    phone: '780-467-2211',
    hours_note: `Mon–Fri 4–10 pm, weekends and holidays 1–10 pm${warm ? '; the change facility closes at 9 pm' : ''}. Closed above 5°C (41°F) or below -20°C (-4°F). Maintenance daily 6 am–2:30 pm.`,
    notes: `${list[0].toUpperCase()}${list.slice(1)}.${B ? ' Sticks and pucks on the boarded rink only.' : ' Leisure skating; no sticks or pucks.'}${has('W') && !warm ? ' The county lists a shelter, not heated.' : ''}${extra ? ` ${extra}` : ''}`,
    ...rest,
  });
}
const SHERWOOD_PARK_RINKS = [
  sp('Brentwood', 'BSLWH', { q: 'Brentwood Park, Sherwood Park, Alberta', extra: 'Bookable weekends 11 am–1 pm.' }),
  sp('Cloverbar Ranch', 'SPL'),
  sp('Pasta Pantry Skate Path at Emerald Hills Regional Park', 'SPWH', { slug: 'emerald-hills-skate-path', q: 'Emerald Hills Regional Park, Sherwood Park, Alberta' }),
  sp('Davidson Creek', 'S'),
  sp('Estates Sports Park', 'S'),
  sp('Fountain Creek', 'S'),
  sp('Helen Lavender Park', 'SLW'),
  sp('Heritage Hills Sports Park', 'BSLW'),
  sp('Kinsmen/Westboro Park', 'BSLWH', { slug: 'kinsmen-westboro-park', address: '1011 Strathcona Drive', q: 'Kinsmen Westboro Park, Sherwood Park, Alberta' }),
  sp('McGhan Park', 'BSPL', { address: '751 Meadowview Drive' }),
  sp('McPherson Park', 'S'),
  sp('Mills Haven', 'BL'),
  sp('Rainbow Park', 'SW'),
  sp('Sedum Park', 'S'),
  sp('Sherwood Heights', 'BSLWH', { address: '50 Spruce Avenue', q: 'Sherwood Heights Athletic Park, Sherwood Park, Alberta' }),
  sp('Sin Bin Skate Track at Broadmoor Lake Park', 'PL', { slug: 'broadmoor-lake-sin-bin-skate-track', q: 'Broadmoor Lake Park, Sherwood Park, Alberta' }),
  sp('Strathcona Athletic Park', 'BSLWH', { extra: 'Bookable weekends 11 am–1 pm.' }),
];

// ---------------------------------------------------------------------------
// Spruce Grove. Free, unscheduled, flooded daily by city staff; benches but no
// shelters. Sticks and pucks only at the three neighbourhood rinks.
const SPRUCE_GROVE = src('City of Spruce Grove — Ice Surfaces - Outdoor', 'https://www.sprucegrove.org/community/sports-recreation/ice-surfaces-outdoor/');
function sg(name, address, { rinkSize, toilets, oval, q, where, ...rest } = {}) {
  const hockey = !!rinkSize;
  return rink({
    city: 'Spruce Grove',
    slug: slugify(name),
    name,
    address,
    ...(q ? { q } : {}),
    sources: [SPRUCE_GROVE],
    kind: 'flooded',
    cost: 'free',
    boards: hockey ? 'full' : 'none',
    ...(hockey
      ? { pickup: true, stick_and_puck: true, size_ft: { length: Math.round(rinkSize[0] * 3.281), width: Math.round(rinkSize[1] * 3.281) } }
      : { pickup: false, stick_and_puck: false }),
    restrooms: !!toilets,
    warming_house: false,
    phone: '780-962-7584',
    hours_note: 'Closes daily at 10 pm. Flooded and inspected daily, weather permitting, except statutory holidays.',
    notes: [
      hockey ? `A boarded rink, ${rinkSize[0]} m × ${rinkSize[1]} m.` : oval ? `A skating oval, ${oval} m around; no sticks or pucks.` : 'Leisure ice; no sticks or pucks.',
      toilets ? 'Portable toilets.' : '',
      where ?? '',
      'Helmets recommended.',
    ]
      .filter(Boolean)
      .join(' '),
    ...rest,
  });
}
const SPRUCE_GROVE_RINKS = [
  sg('Aspenglen Rink', '180 Grove Drive', { rinkSize: [55, 26] }),
  sg('Brookwood Rink', '460 King Street', { rinkSize: [60, 26], toilets: true }),
  sg('Lakewood Rink', undefined, { rinkSize: [55, 26], toilets: true, q: 'Lakewood Park, Spruce Grove, Alberta', where: 'In Lakewood Park on McLeod Avenue.' }),
  sg('Central Park Skating Oval', '454 King Street', { oval: 196, toilets: true, q: 'Central Park, Spruce Grove, Alberta' }),
  sg('Jubilee Park Skating Oval', '510 Grove Drive', { oval: 457, toilets: true, q: 'Jubilee Park, Spruce Grove, Alberta' }),
  sg('Fairway Park Leisure Ice', undefined, { q: 'Fairway Park, Spruce Grove, Alberta' }),
  sg('McKean Park Leisure Ice', undefined, { q: 'McKean Park, Spruce Grove, Alberta' }),
  sg('Spruce Ridge Park Leisure Ice', undefined, { q: 'Spruce Ridge Park, Spruce Grove, Alberta' }),
  sg('Westview Park Leisure Ice', undefined, { q: 'Woodside Park, Spruce Grove, Alberta', where: 'The city gives the location as Woodside Park.' }),
  sg('Dillon Park Leisure Ice', undefined, { q: 'Dillon Park, Spruce Grove, Alberta' }),
];

// ---------------------------------------------------------------------------
// Leduc. The page splits recreational skating ice from hockey ice and gives no
// addresses; the city's map places them. It does not say how the ice is made
// or what it costs.
const LEDUC = src('City of Leduc — Outdoor Ice Surfaces', 'https://www.leduc.ca/community/parks-recreation/outdoor-facilities/outdoor-ice-surfaces');
const LEDUC_MAP = src('City of Leduc — Outdoor Ice Surfaces map (pdf)', 'https://www.leduc.ca/wp-content/uploads/2025/03/Leduc-Outdoor-Ice-Surfaces.pdf');
function ld(name, hockey, place, { slug, ...rest } = {}) {
  return rink({
    city: 'Leduc',
    slug: slug ?? slugify(name),
    name,
    q: `${place}, Leduc, Alberta`,
    sources: [LEDUC, LEDUC_MAP],
    ...(hockey ? { boards: 'full', pickup: true, stick_and_puck: true } : {}),
    phone: '780-980-7133',
    hours_note: '5 am–11 pm when weather and ice allow. The city posts open or closed by surface on its page.',
    notes: hockey ? 'Outdoor hockey ice. Nets go out only once temperatures hold below -10°C (14°F).' : 'Listed by the city as recreational skating ice.',
    ...rest,
  });
}
const LEDUC_RINKS = [
  ld('Telford Skating Oval', false, 'Telford Lake'),
  ld('Golf Club Skating Oval', false, 'Leduc Golf and Country Club', {
    notes: 'Listed by the city as recreational skating ice ("Golf Course"); its map puts it at the Leduc Golf & Country Club.',
  }),
  ld('Harry Bienert Park Skating Ice', false, 'Harry Bienert Park', { slug: 'harry-bienert-park' }),
  ld('Caledonia Park Skating Ice', false, 'Caledonia Park School', { slug: 'caledonia-park' }),
  ld('Christ the King Skating Ice', false, 'Christ The King School', { slug: 'christ-the-king' }),
  ld('Mark Hayduk Park Rink', true, 'Mark Hayduk Park', { slug: 'mark-hayduk-park' }),
  ld('Kinsmen Rink', true, 'Kinsmen Park'),
  ld('Lions Rink at Aileen Faller Park', true, 'Aileen Faller Park', { slug: 'lions-rink-aileen-faller-park' }),
  ld('Black Stone Rink', true, 'Black Stone Park'),
  ld('Southfork Rink', true, 'Southfork Park'),
];

// ---------------------------------------------------------------------------
// Okotoks. The page says the town maintains outdoor rinks at various locations
// and points to its status map; the list and addresses are that map's own layer.
// Open daily 5 am–11 pm; helmets are required with a stick in hand. Nothing says
// how the ice is made, which rinks have boards, or what it costs.
const OKOTOKS = src('Town of Okotoks — Outdoor Rinks & Toboggan Hills', 'https://www.okotoks.ca/your-community/amenities/outdoor-facilities/outdoor-rinks-toboggan-hills');
const OKOTOKS_MAP = src(
  'Town of Okotoks — Outdoor Rinks, Diamonds and Field Status map (Outdoor Rinks layer)',
  'https://services3.arcgis.com/Fl5sQFvYY7w7mPQj/arcgis/rest/services/Open_and_Closed_Park_Surfaces_Public_View/FeatureServer/0',
);
const OKO_HOURS = 'Open daily 5 am–11 pm when the ice is in. The town marks each rink open, closed or in progress on its status map.';
const OKO_NOTE = 'Unsupervised. CSA-approved helmets must be worn when hockey sticks are in hand. The town says rink locations may change from year to year.';
function oko(name, address, { slug, notes, ...rest } = {}) {
  return rink({
    city: 'Okotoks',
    slug: slug ?? slugify(name),
    name,
    address,
    sources: [OKOTOKS, OKOTOKS_MAP],
    url: OKOTOKS.url,
    hours_note: OKO_HOURS,
    notes: notes ?? OKO_NOTE,
    ...rest,
  });
}
const OKOTOKS_RINKS = [
  oko('Kinsmen Rink at Okotoks Rec Centre', '99 Okotoks Drive', { slug: 'kinsmen-rink' }),
  oko('Ardiel Park Rink', '20 Ardiel Drive', { slug: 'ardiel-park', q: 'Ardiel Park, Okotoks, Alberta' }),
  oko('Cedar Grove Park Rink', '103 Lock Crescent', { slug: 'cedar-grove-park' }),
  oko('Drake Landing Gardens Park Rink', '26 Drake Landing Gardens', { slug: 'drake-landing-gardens-park' }),
  oko('Westridge Close Park Rink', '118 Westridge Close', { slug: 'westridge-close-park' }),
  oko('Cimarron Park Rink', '175 Cimarron Drive', { slug: 'cimarron-park' }),
  oko('Suntree Park Rink', '24 Suntree Lane', { slug: 'suntree-park', q: 'Suntree Park, Okotoks, Alberta' }),
  oko('Hunters Glen Rink', '100 Hunters Place', { slug: 'hunters-glen' }),
  oko('Skating Trail at Lion’s Campground', '99 Woodhaven Drive', {
    slug: 'lions-campground-skating-trail',
    boards: 'none',
    notes: 'A skating trail, not a rink, at the Lions campground in Sheep River Park. Unsupervised. CSA-approved helmets must be worn when hockey sticks are in hand.',
  }),
  oko('Henderson Park Rink', '191 Cimarron Vista Way', { slug: 'henderson-park' }),
  oko('Sheep River Cove Rink', '196 Sheep River Cove', { slug: 'sheep-river-cove' }),
  oko('D’Arcy Ranch Rink', '161 Sandstone Drive', { slug: 'darcy-ranch' }),
  oko('JP II Outdoor Rink', '53 Cimarron Drive', {
    slug: 'jp-ii-outdoor-rink',
    notes: `At St. John Paul II Collegiate. ${OKO_NOTE}`,
  }),
  oko('Thompson Park Rink', '27 Westmount Road', { slug: 'thompson-park' }),
];

// ---------------------------------------------------------------------------
// Cochrane. Three skating places on the town's outdoor recreation page. "Parks
// staff work to build and maintain ice", lights on nightly until 10 pm; status
// on the 24-hour facility line. No price given.
const COCHRANE = src('Town of Cochrane — Outdoor recreation (Outdoor Ice Skating)', 'https://www.cochrane.ca/outdoor-recreation');
const COCHRANE_TB = src('Town of Cochrane — Tim Bannister Memorial Outdoor Rink', 'https://www.cochrane.ca/parks-recreation/parks/tim-bannister-memorial-outdoor-rink');
const COCHRANE_MITFORD = src('Town of Cochrane — Mitford Park', 'https://www.cochrane.ca/parks-recreation/parks/mitford-park');
const COCH_HOURS = 'Lights on nightly until 10 pm. Ice status on the town’s 24-hour facility status line, 403-851-2552.';
const COCHRANE_RINKS = [
  rink({
    city: 'Cochrane',
    slug: 'tim-bannister-memorial-rink',
    name: 'Tim Bannister Memorial Outdoor Rink',
    address: '324 Ross Ave',
    q: 'Tim Bannister Memorial Outdoor Rink, Cochrane, Alberta',
    sources: [COCHRANE_TB, COCHRANE],
    kind: 'flooded',
    lights: true,
    phone: '403-851-2552',
    hours_note: COCH_HOURS,
    notes: 'Built and kept by town parks staff when the weather allows.',
  }),
  rink({
    city: 'Cochrane',
    slug: 'mitford-pond',
    name: 'Mitford Pond',
    address: '201 W Rock Rd',
    q: 'Mitford Park, Cochrane, Alberta',
    sources: [COCHRANE_MITFORD, COCHRANE],
    kind: 'pond',
    boards: 'none',
    lights: true,
    phone: '403-851-2552',
    hours_note: COCH_HOURS,
    notes: 'The trout pond in Mitford Park, on the Bow River. The town takes down its thin-ice signs once the pond is safe, and an ice-surfacing machine keeps it up once the ice will carry it. Often opens in pre-season condition.',
  }),
  rink({
    city: 'Cochrane',
    slug: 'fireside-rink',
    name: 'Fireside Rink',
    q: 'Fireside Rink, Cochrane, Alberta',
    sources: [COCHRANE],
    kind: 'flooded',
    lights: true,
    phone: '403-851-2552',
    hours_note: COCH_HOURS,
    notes: 'Named on the town’s skating list; the town gives no address or page for it.',
  }),
];

// ---------------------------------------------------------------------------
// Canmore. The town's Rinks page lists seven surfaces, with size and amenities.
// Its open/closed flags were still last season's. Only the two ponds say how the
// ice comes; no price is given. Sizes are the town's, in metres, converted.
const CANMORE = src('Town of Canmore — Rinks', 'https://www.canmore.ca/your-community/recreation/outdoor-recreation/rinks');
const m2ft = (l, w) => ({ length: Math.round(l * 3.281), width: Math.round(w * 3.281) });
function can(name, place, sizeM, { slug, notes, ...rest } = {}) {
  return rink({
    city: 'Canmore',
    slug: slug ?? slugify(name),
    name,
    q: `${place}, Canmore, Alberta`,
    sources: [CANMORE],
    size_ft: m2ft(...sizeM),
    notes: `About ${sizeM[0]} × ${sizeM[1]} m.${notes ? ` ${notes}` : ''}`,
    ...rest,
  });
}
const CANMORE_RINKS = [
  can('Cougar Creek Boarded Ice Rink', 'Elk Run Boulevard & Canyon Road', [33, 23], {
    address: 'Elk Run Blvd at Canyon Rd',
    boards: 'full',
    stick_and_puck: true,
    lights: true,
    restrooms: true,
    notes: 'Sticks and pucks allowed; players’ box, portable washroom and parking. Lights until 10 pm.',
  }),
  can('Rundle Crescent Ice Surface', 'Rundle Crescent Park', [40, 12], {
    lights: false,
    restrooms: false,
    notes: 'In the open space off Rundle Crescent, beside a playground. The town says it suits toddlers and young children.',
  }),
  can('Peaks Park Ice Surface', 'Peaks Park', [20, 15], {
    lights: false,
    restrooms: false,
    notes: 'Green space at the east end of Lawrence Grassi Ridge and Wilson Way, beside a playground. The town says it suits toddlers and young children.',
  }),
  can('Larch Boarded Ice Rink', 'Larch Ice Rink', [55, 25], {
    address: '1200 17 Street',
    boards: 'full',
    stick_and_puck: true,
    lights: true,
    restrooms: true,
    notes: 'Sticks and pucks allowed. Washrooms on site without running water. Lights until 10 pm.',
  }),
  can('The Pond Natural Ice Surface', 'pond, Mallard Alley', [100, 60], {
    slug: 'the-pond',
    address: '7 Ave at Mallard Alley',
    kind: 'pond',
    boards: 'none',
    lights: true,
    restrooms: true,
    notes: 'Two blocks from Main Street; the town calls it ideal for families. Gazebo with benches and thermal heating, portable washroom, and washrooms at the Information Centre on 7 Ave. Lights until 10 pm.',
  }),
  can('Three Sisters Sports Complex Ice Surface', '3100A Stewart Creek Drive', [55, 25], {
    address: '3100A Stewart Creek Drive',
    stick_and_puck: false,
    lights: false,
    restrooms: true,
    notes: 'No sticks or pucks. No lights. Portable washroom.',
  }),
  can('Spring Creek Pond Ice Surface', '1200 Spring Creek Drive', [26, 12], {
    slug: 'spring-creek-pond',
    address: '1200 Spring Creek Drive',
    kind: 'pond',
    notes: 'The town says it suits toddlers and young children. Benches and roadside parking.',
  }),
];

// ---------------------------------------------------------------------------
// Banff. Three town rinks on the Ice Skating page; they close in warm spells or
// heavy snow. Unsupervised. Nothing says how the ice is made or what it costs.
// The town says never to skate on the Bow River, so the river is not here.
const BANFF = src('Town of Banff — Ice Skating', 'https://banff.ca/110/Outdoor-Ice-Skating');
const BANFF_SUNDANCE = src('Town of Banff — Sundance Park', 'https://banff.ca/830/Sundance-Park');
const BANFF_RINKS = [
  rink({
    city: 'Banff',
    slug: 'fenlands-meadow',
    name: 'Fenlands Meadow Outdoor Rink',
    address: '100 Norquay Road',
    q: 'The Fenlands Banff Recreation Centre, Banff, Alberta',
    sources: [BANFF],
    restrooms: true,
    skate_rental: true,
    hours_note: '8 am–8 pm. Washrooms and skate rentals inside The Fenlands during building hours.',
    notes: 'At the northeast corner of The Fenlands Banff Recreation Centre. Unsupervised.',
  }),
  rink({
    city: 'Banff',
    slug: 'sundance-park',
    name: 'Sundance Park Outdoor Rink',
    address: 'Sundance Road',
    q: 'Banff Recreation Grounds, Banff, Alberta',
    sources: [BANFF, BANFF_SUNDANCE],
    restrooms: true,
    warming_house: true,
    hours_note: '8 am–8:30 pm. The Okâch – Îyethkabi Oûgitûbi pavilion locks at 9 pm.',
    notes: 'At Banff’s recreation grounds, renamed Sundance Park, reached by Sundance Road or the trails from the Nancy Pauw Bridge. Heated shelter and washrooms in the pavilion. Unsupervised.',
  }),
  rink({
    city: 'Banff',
    slug: 'rotary-park',
    name: 'Rotary Park Outdoor Rink',
    address: '527 Banff Avenue',
    q: 'Rotary Park, Banff, Alberta',
    sources: [BANFF],
    restrooms: true,
    hours_note: '8 am–8 pm. The public washroom closes at 8 pm.',
    notes: 'Day shelter, picnic tables and playground. Unsupervised.',
  }),
];

// ---------------------------------------------------------------------------
// Lake Louise. The Chateau's own pages: the hotel's team clears the lake ice
// daily, floods it frequently and lights it; pickup hockey is constant. No
// price is read on either page. The Lake Louise Sport and Recreation Centre's
// rink has no operator page that describes it, so it is not here.
const CLL = src('Fairmont Chateau Lake Louise — Ice Skating on Lake Louise', 'https://www.chateau-lake-louise.com/activities/ice-skating-on-lake-louise/');
const CLL_BLOG = src(
  'Fairmont Chateau Lake Louise — Why Ice Skating is at its Best in Lake Louise (blog, updated Jan. 16, 2023)',
  'https://www.chateau-lake-louise.com/blog/why-ice-skating-is-at-its-best-in-lake-louise/',
);
const LAKE_LOUISE_RINKS = [
  rink({
    city: 'Lake Louise',
    slug: 'chateau-lake-louise-rink',
    name: 'Lake Louise Rink at Fairmont Chateau Lake Louise',
    q: 'Fairmont Chateau Lake Louise, Lake Louise, Alberta',
    sources: [CLL, CLL_BLOG],
    kind: 'lake',
    maintainer: 'resort',
    lights: true,
    skate_rental: true,
    pickup: true,
    stick_and_puck: true,
    hours_note: 'The lake usually freezes in mid-December. The hotel says peak times are 9 am–6 pm and the rink is lit for night skating.',
    notes: 'On the lake in front of the hotel. Cleared of snow daily and flooded often by the hotel’s team, with an ice castle most years. Skate rentals at Chateau Ski & Snow, which was closed until the 2026-27 season when read.',
  }),
];

// ---------------------------------------------------------------------------
// Jasper. The municipality names two outdoor rinks and no more about them;
// Parks Canada names the two groomed lakes. Parks Canada does not monitor the
// lake ice.
const JASPER = src('Municipality of Jasper — Free Spaces to Explore (Skating)', 'https://jasper-alberta.ca/p/free-spaces-to-explore');
const PC_JASPER = src(
  'Parks Canada — Jasper National Park, Skating on ponds, lakes, and rivers (modified 2025-12-09)',
  'https://parks.canada.ca/pn-np/ab/jasper/activ/experience/hiver-winter/patin-skate',
);
const PC_ICE = 'Parks Canada does not monitor the ice: check the thickness yourself, never skate alone, and do not skate in the dark.';
const JASPER_RINKS = [
  rink({
    city: 'Jasper',
    slug: 'robson-park',
    name: 'Robson Park Outdoor Rink',
    q: 'Robson Park, Jasper, Alberta',
    sources: [JASPER],
    notes: 'One of the municipality’s two outdoor rinks; it says nothing more about it.',
  }),
  rink({
    city: 'Jasper',
    slug: 'lions-park',
    name: 'Lions Park Outdoor Rink',
    q: 'Lions Park, Jasper, Alberta',
    sources: [JASPER],
    notes: 'One of the municipality’s two outdoor rinks; it says nothing more about it.',
  }),
  rink({
    city: 'Jasper',
    slug: 'pyramid-lake',
    name: 'Pyramid Lake Skating',
    q: 'Pyramid Lake Resort, Jasper, Alberta',
    sources: [PC_JASPER],
    kind: 'lake',
    maintainer: 'resort',
    pickup: true,
    stick_and_puck: true,
    notes: `Groomed by Pyramid Lake Resort: a cleared skating oval and a rink for shinny. ${PC_ICE}`,
  }),
  rink({
    city: 'Jasper',
    slug: 'lac-mildred',
    name: 'Lac Mildred Skating Oval',
    q: 'Mildred Lake, Jasper, Alberta',
    sources: [PC_JASPER],
    kind: 'lake',
    maintainer: 'resort',
    pickup: true,
    stick_and_puck: true,
    notes: `Groomed by Jasper Park Lodge: a skating oval, and Parks Canada says the lake also has a rink for shinny. ${PC_ICE}`,
  }),
];

// Known, sourced and not placed.
const WHOLE_STREET = 'OpenStreetMap has no house numbers on this street, so the address comes back as the whole street; no named park or rink there could be tied to it.';
// ---------------------------------------------------------------------------
// Camrose. Eleven surfaces on the city's Outdoor Rinks page; its status column
// still showed every rink closed on Feb. 23, 2026, so nothing is taken from it.
// "Rinks are free and unscheduled"; "swept and flooded as time permits". All have
// benches, some have nets (the page does not say which). St. Pat's is the one
// boarded rink. Mirror Lake is "cleared and flooded" lake ice in the city park.
const CAMROSE = src('City of Camrose — Outdoor Rinks', 'https://www.camrose.ca/recreation-culture/skating-and-shinny/outdoor-rinks/');
const MIRROR_LAKE = src('City of Camrose — Mirror Lake Park', 'https://www.camrose.ca/recreation-culture/parks/mirror-lake-park/');
const CAM_NOTE = 'Unsupervised. Swept and flooded by the city as time permits; after snow the trails come first. Benches at every rink.';
function cam(name, location, { slug, notes, sources, ...rest } = {}) {
  return rink({
    city: 'Camrose',
    slug: slug ?? slugify(name),
    name,
    address: location,
    q: `${name}, Camrose, Alberta`,
    sources: sources ?? [CAMROSE],
    url: CAMROSE.url,
    kind: 'flooded',
    cost: 'free',
    phone: '780-672-9195',
    notes: notes ?? CAM_NOTE,
    ...rest,
  });
}
const CAMROSE_RINKS = [
  cam('Castle Park Rink', '41 Avenue, between 59 Street and 60 Street', { slug: 'castle-park', q: 'Castle Park, Camrose, Alberta' }),
  cam('Century Meadows Park Rink', '6300 block and Enevold Drive', {
    slug: 'century-meadows-park',
    q: 'Century Meadows Park, Camrose, Alberta',
    lights: true,
    notes: `${CAM_NOTE} One sensor light, not on a timer.`,
  }),
  cam('Duggan Park Rink', 'By the Duggan Park ball diamonds', { slug: 'duggan-park', q: 'Duggan Park, Camrose, Alberta' }),
  cam('Elizabeth Heights Park Rink', '67 Street, between 42 Avenue and 43 Avenue', { slug: 'elizabeth-heights-park', q: 'Elizabeth Heights Park, Camrose, Alberta' }),
  cam('Mirror Lake Oval', '48 Avenue and 55 Street', {
    slug: 'mirror-lake-oval',
    q: 'Mirror Lake, Camrose, Alberta',
    kind: 'lake',
    sources: [CAMROSE, MIRROR_LAKE],
    notes: 'A skating oval on Mirror Lake in the middle of the city, which the city clears and floods each winter. Washrooms in the park. Unsupervised; benches.',
  }),
  cam('Mirror Lake Rink', '48 Avenue and 55 Street', {
    slug: 'mirror-lake-rink',
    q: 'Mirror Lake, Camrose, Alberta',
    kind: 'lake',
    sources: [CAMROSE, MIRROR_LAKE],
    notes: 'A rink on Mirror Lake beside the oval, cleared and flooded by the city. Washrooms in the park. Unsupervised; benches.',
  }),
  cam('Rotary Youth Centre Rink', '4517 54 St', { slug: 'rotary-youth-centre', q: '4517 54 Street, Camrose, Alberta', notes: `Beside the Rotary Youth Centre. ${CAM_NOTE}` }),
  cam('Shuman Park Rink', 'South of 47 Avenue, between 47 Street and 48 Street', { slug: 'shuman-park', q: 'Shuman Park, Camrose, Alberta' }),
  cam('St. Pat’s Rink', '50 Street, between 53 Avenue and 54 Avenue', {
    slug: 'st-pats',
    q: 'St. Patrick School, Camrose, Alberta',
    boards: 'full',
    lights: true,
    hours_note: 'Lights on 4:30–10:30 pm every night.',
    notes: `The city’s one boarded rink. ${CAM_NOTE}`,
  }),
  cam('Valleyview South Rink', '5607 23 Avenue', {
    slug: 'valleyview-south',
    q: '5607 23 Avenue, Camrose, Alberta',
    notes: `At Valleyview South Playground. ${CAM_NOTE}`,
  }),
  cam('Victoria Park Rink', '54 Avenue and the 6200 block', { slug: 'victoria-park', q: 'Victoria Park, Camrose, Alberta' }),
];

// ---------------------------------------------------------------------------
// Fort Saskatchewan. The city's Indoor Arenas & Outdoor Rinks page: the WRE
// skating loop, three boarded rinks (each a boarded rink and a leisure ice area,
// so two sheets) and nine snowbank rinks. It calls them "natural outdoor ice
// rinks" and says only that the ice is maintained in the mornings, so `kind` is
// 'natural'. Open 6 am–11 pm; closed when too warm or below -23°C. No price.
// Locations come from the city's rink map (rev. Jan 2024) where the page is vague.
const FORT_SASK = src('City of Fort Saskatchewan — Indoor Arenas & Outdoor Rinks', 'https://www.fortsask.ca/en/things-to-do/arenas-and-outdoor-rinks.aspx');
const FORT_MAP = src('City of Fort Saskatchewan — Ice Rink Locations map (pdf, rev. Jan 2024)', 'https://www.fortsask.ca/media/fd2cyuop/outdoor-rink-locations-map.pdf');
const FS_HOURS = 'Open 6 am–11 pm daily. Closed while staff maintain the ice in the morning, and when it is too warm or below -23°C.';
const FS_SHACK = 'Warm-up building and rink lights: weekdays 4–9 pm, weekends and holidays 1–8 pm; closed Christmas Day.';
function fsk(name, address, { slug, ...rest } = {}) {
  return rink({
    city: 'Fort Saskatchewan',
    slug: slug ?? slugify(name),
    name,
    address,
    sources: [FORT_SASK, FORT_MAP],
    url: FORT_SASK.url,
    kind: 'natural',
    hours_note: FS_HOURS,
    ...rest,
  });
}
const FS_BOARDED = 'A boarded rink and a leisure ice area. Casual use only: no organized team activities. Public change rooms.';
const FS_SNOWBANK = 'A snowbank rink for unsupervised public skating. No lights, so daylight skating only.';
const snowbank = (name, address, q, extra = {}) => fsk(name, address, { q, boards: 'none', lights: false, notes: FS_SNOWBANK, ...extra });
const FORT_SASK_RINKS = [
  fsk('West River’s Edge Skating Loop', 'River Valley Dr', {
    slug: 'west-rivers-edge-skating-loop',
    q: 'West River’s Edge, Fort Saskatchewan, Alberta',
    kind: 'pond',
    restrooms: true,
    notes: 'A skating loop on the West River’s Edge fishing pond; the city measures the ice thickness regularly. Public washrooms open during operating hours.',
  }),
  fsk('Mowat Outdoor Rink', '8244 96 Ave', {
    slug: 'mowat',
    q: '8244 96 Avenue, Fort Saskatchewan, Alberta',
    sheets: 2,
    boards: 'full',
    notes: `${FS_BOARDED} The rink building is closed for repairs and its lights do not work; no reopening date. A portable toilet is on site.`,
  }),
  fsk('RCMP Outdoor Rink', 'South of 97 Ave & 90 St', {
    slug: 'rcmp',
    q: '97 Avenue & 90 Street, Fort Saskatchewan, Alberta',
    sheets: 2,
    boards: 'full',
    lights: true,
    warming_house: true,
    notes: `${FS_BOARDED} ${FS_SHACK}`,
  }),
  fsk('Lesley Macmillan Park Outdoor Rink', '70 Greenfield Link', {
    slug: 'lesley-macmillan-park',
    q: 'Lesley Macmillan Park, Fort Saskatchewan, Alberta',
    sheets: 2,
    boards: 'full',
    lights: true,
    warming_house: true,
    notes: `${FS_BOARDED} ${FS_SHACK}`,
  }),
  snowbank('Allard Park Snowbank Rink', 'Bremner Crescent, off Allard Way', 'Allard Park, Fort Saskatchewan, Alberta', { slug: 'allard-park' }),
  snowbank('Elks Park Snowbank Rink', 'Near Lowe Ave & Langley Dr', 'Elks Park, Fort Saskatchewan, Alberta', { slug: 'elks-park' }),
  snowbank('Evans Park Snowbank Rink', 'Greenspace south of Woodsmere Close', 'Evans Park, Fort Saskatchewan, Alberta', { slug: 'evans-park' }),
  snowbank('Forest Ridge Snowbank Rink', 'Chokecherry Lane & Cypress Link', 'Chokecherry Lane & Cypress Link, Fort Saskatchewan, Alberta', { slug: 'forest-ridge' }),
  snowbank('Peter Ream Park Snowbank Rink', 'Behind Fort Heritage Precinct, near 101 St & 100 Ave', 'Peter Ream Park, Fort Saskatchewan, Alberta', {
    slug: 'peter-ream-park',
    notes: `${FS_SNOWBANK} In the historic precinct corral behind Fort Heritage Precinct, by the city’s winter ice slide.`,
  }),
  snowbank('Pryce Alderson Snowbank Rink', 'Westpark Dr & 95A Ave', 'Pryce Alderson Park, Fort Saskatchewan, Alberta', { slug: 'pryce-alderson-park' }),
  snowbank('Sienna Park Snowbank Rink', 'Sienna Blvd & Canyon Road', 'Sienna Park, Fort Saskatchewan, Alberta', {
    slug: 'sienna-park',
    notes: `${FS_SNOWBANK} The city’s 2024 map puts it at Sienna Gate and Senora Crescent.`,
  }),
  snowbank('South Ridge Park Snowbank Rink', 'Off Redding Way and Ridge Point Gate', 'South Ridge Park, Fort Saskatchewan, Alberta', { slug: 'south-ridge-park' }),
  snowbank('Windsor Point Snowbank Rink', '71 Wingate Way', 'Windsor Pointe Park, Fort Saskatchewan, Alberta', {
    slug: 'windsor-point',
    notes: `${FS_SNOWBANK} On the basketball court.`,
  }),
];

const NOT_FOUND = 'Not in OpenStreetMap under the name, and the address or intersection the city gives does not geocode.';
const CALGARY_PLACED = new Set(['meadowlark', 'richmond-knob-hill', 'sunnyside'].map((s) => `ca-ab-calgary-adopt-${s}`));
const CALGARY_NO_HIT = {
  'ca-ab-calgary-adopt-renfrew': 'The city gives Rupert Rd NW; OpenStreetMap has only Rupert Road NE, and no house numbers on it.',
  'ca-ab-calgary-adopt-sherwood': 'The address ("264-100 Sherwood Pl NW") comes back as Sherwood Plaza, a different place.',
  'ca-ab-calgary-adopt-huntington-hills-huntington-gr-nw': 'The address does not geocode; OpenStreetMap has Huntington Green only as NE, and the city says NW.',
  'ca-ab-calgary-adopt-evergreen': NOT_FOUND,
  'ca-ab-calgary-adopt-taradale': 'An unnamed green space between two streets; nothing to geocode.',
  'ca-ab-calgary-adopt-university-heights': 'An unnamed green space between two streets; nothing to geocode.',
};
const BLOCKED = {
  ...Object.fromEntries(CALGARY_ADOPTED.filter((r) => !CALGARY_PLACED.has(r.id)).map((r) => [r.id, CALGARY_NO_HIT[r.id] ?? WHOLE_STREET])),
  'ca-ab-red-deer-ironstone': WHOLE_STREET,
  'ca-ab-red-deer-johnstone-crossing': WHOLE_STREET,
  'ca-ab-red-deer-johnstone-park': NOT_FOUND,
  'ca-ab-red-deer-laredo': NOT_FOUND,
  'ca-ab-red-deer-woodlea': NOT_FOUND,
  'ca-ab-medicine-hat-kiwanis-central-park': 'Not in OpenStreetMap as Kiwanis Central Park, and "900 3 Ave SE" comes back as the whole avenue. There is a Central Park, but nothing read says it is the same one.',
  'ca-ab-medicine-hat-palliser-park': 'Not in OpenStreetMap under the name, and "47 Palliser Way NE" comes back as the whole street.',
  'ca-ab-medicine-hat-celebration-park': 'Not in OpenStreetMap under the name, and the city gives no address.',
  'ca-ab-medicine-hat-southridge-park': 'Not in OpenStreetMap under the name, and the city gives no address.',
  // 2026-11-25 additions.
  'ca-ab-grande-prairie-alexander-forbes': 'Alexander Forbes School is not in OpenStreetMap by name.',
  'ca-ab-grande-prairie-hillside': '"9410 106 Avenue" comes back as the whole avenue, and there is no Hillside park or school by name.',
  'ca-ab-grande-prairie-mcc-skating-oval': '"9839 103 Avenue" comes back as the whole avenue, and the oval is not in OpenStreetMap by name.',
  'ca-ab-grande-prairie-muskoseepi-pond': 'Muskoseepi Park is a long river-valley park; its centre is not the pond, and the city gives no closer location.',
  'ca-ab-grande-prairie-aquatera-community-skating-oval': 'Neither the oval nor the Community Knowledge Campus is in OpenStreetMap by name, and "10 Knowledge Way" was not found.',
  'ca-ab-airdrie-bayview-way-park': 'The city names a street corner; the query returns the whole of Bayview Way.',
  'ca-ab-airdrie-midtown': 'The city names a green space at a street corner; the query returns the whole of Midtown Drive.',
  'ca-ab-airdrie-northeast-regional-park': NOT_FOUND,
  'ca-ab-airdrie-ravenswood': 'The city names a green space at a street corner; the query returns the whole of Ravensmoor Way.',
  'ca-ab-airdrie-windsong': 'The city says a green space near Windstone Ave; OpenStreetMap has only the street Windstone Park SW.',
  'ca-ab-airdrie-bayside-drive': 'The city gives only a street name, and Bayside Drive comes back as the whole street.',
  'ca-ab-airdrie-big-springs-crescent': 'The city gives only a street name, and Big Springs Crescent comes back as the whole street.',
  'ca-ab-airdrie-east-lake-regional-park': 'Not in OpenStreetMap under the name. There is an East Lake Park, but nothing read says it is the same one.',
  'ca-ab-airdrie-kings-heights-drive': 'The city gives only a street name, and Kings Heights Drive comes back as the whole street.',
  'ca-ab-airdrie-monklands-regional-park': 'Not in OpenStreetMap under the name. There is a Monklands Soccer Park, but nothing read says the rink is there.',
  'ca-ab-sherwood-park-brentwood': 'The query returns the Brentwood neighbourhood, not a park, and the county gives no address.',
  'ca-ab-sherwood-park-davidson-creek': 'The query returns the Davidson Creek neighbourhood, not a park, and the county gives no address.',
  'ca-ab-sherwood-park-estates-sports-park': NOT_FOUND,
  'ca-ab-sherwood-park-fountain-creek': NOT_FOUND,
  'ca-ab-sherwood-park-helen-lavender-park': 'The query returns Helen Lavender Lane, a street, not the park.',
  'ca-ab-sherwood-park-heritage-hills-sports-park': 'Not in OpenStreetMap under the name; only the Heritage Hills neighbourhood is.',
  'ca-ab-sherwood-park-mills-haven': 'The query returns the Mills Haven neighbourhood, not a park, and the county gives no address.',
  'ca-ab-sherwood-park-sherwood-heights': 'The county gives 50 Spruce Avenue for Sherwood Heights Athletic Park; neither the park name nor the address geocodes, only the neighbourhood.',
  'ca-ab-spruce-grove-aspenglen-rink': '"180 Grove Drive" comes back as the whole street, and the rink is not in OpenStreetMap by name.',
  'ca-ab-spruce-grove-lakewood-rink': 'Lakewood Park is not in OpenStreetMap by name; the query returns a bank on Highway 16A.',
  'ca-ab-spruce-grove-fairway-park-leisure-ice': NOT_FOUND,
  'ca-ab-spruce-grove-westview-park-leisure-ice': 'Neither Westview Park nor Woodside Park, which the city gives as the location, is in OpenStreetMap by name.',
  'ca-ab-leduc-telford-skating-oval': 'The oval is not in OpenStreetMap by name, and Telford Lake is too large to stand for it.',
  'ca-ab-leduc-golf-club-skating-oval': 'The oval is not in OpenStreetMap by name, and the golf course is too large to stand for it.',
  'ca-ab-leduc-black-stone-rink': NOT_FOUND,
  // Okotoks to Jasper, 2026-11-25.
  'ca-ab-okotoks-cedar-grove-park': '"103 Lock Crescent" comes back as the whole street, and Cedar Grove Park is not in OpenStreetMap by name.',
  'ca-ab-okotoks-drake-landing-gardens-park': '"26 Drake Landing Gardens" comes back as the whole street, and the park is not in OpenStreetMap by name.',
  'ca-ab-okotoks-hunters-glen': '"100 Hunters Place" comes back as the whole street, and there is no Hunters Glen park by name.',
  'ca-ab-okotoks-darcy-ranch': '"161 Sandstone Drive" comes back as the whole street, and there is no D’Arcy Ranch park by name.',
  'ca-ab-cochrane-tim-bannister-memorial-rink': '"324 Ross Ave" comes back as the whole avenue, and the rink is not in OpenStreetMap by name.',
  'ca-ab-cochrane-fireside-rink': 'The town gives no address, and the rink is not in OpenStreetMap by name.',
  'ca-ab-canmore-cougar-creek-boarded-ice-rink': 'The intersection does not geocode; OpenStreetMap has only a bus stop named for the rink, not the rink.',
  'ca-ab-canmore-three-sisters-sports-complex-ice-surface': '"3100A Stewart Creek Drive" comes back as the whole street, and the complex is not in OpenStreetMap by name.',
  'ca-ab-canmore-spring-creek-pond': '"1200 Spring Creek Drive" comes back as the whole street, and the pond is not in OpenStreetMap by name.',
  'ca-ab-jasper-robson-park': 'Robson Park is not in OpenStreetMap by name, and the municipality gives no address.',
  'ca-ab-jasper-lions-park': 'Lions Park is not in OpenStreetMap by name, and the municipality gives no address.',
  'ca-ab-leduc-southfork-rink': 'Not in OpenStreetMap under the name; the query returns the Southfork Community Garden, a different place.',
  // Camrose and Fort Saskatchewan, 2026-11-25.
  'ca-ab-camrose-rotary-youth-centre': '"4517 54 Street" comes back as the whole street, and the Rotary Youth Centre is not in OpenStreetMap by name.',
  'ca-ab-camrose-valleyview-south': '"5607 23 Avenue" was not found, and Valleyview South Playground is not in OpenStreetMap by name; only the Valleyview neighbourhood is.',
  'ca-ab-fort-saskatchewan-west-rivers-edge-skating-loop': 'Neither West River’s Edge nor its fishing pond is in OpenStreetMap by name, and the city gives only River Valley Drive.',
  'ca-ab-fort-saskatchewan-rcmp': 'The city gives only "south of 97 Ave & 90 St"; the intersection does not geocode and the rink is not in OpenStreetMap by name.',
  'ca-ab-fort-saskatchewan-lesley-macmillan-park': 'The park is not in OpenStreetMap by name, and "70 Greenfield Link" comes back as the whole street.',
  'ca-ab-fort-saskatchewan-allard-park': 'Ethel and Allen Allard Park is not in OpenStreetMap by name, and the city gives only Bremner Crescent.',
  'ca-ab-fort-saskatchewan-elks-park': 'Elks Park is not in OpenStreetMap by name, and the city gives only a nearby intersection.',
  'ca-ab-fort-saskatchewan-evans-park': 'Evans Park is not in OpenStreetMap by name; the city places it only in the green space south of Woodsmere Close.',
  'ca-ab-fort-saskatchewan-forest-ridge': 'The intersection of Chokecherry Lane and Cypress Link does not geocode; only the streets do.',
  'ca-ab-fort-saskatchewan-south-ridge-park': 'South Ridge Park is not in OpenStreetMap by name, and the city gives only Redding Way.',
  'ca-ab-fort-saskatchewan-windsor-point': '"71 Wingate Way" comes back as the whole street, and the park’s basketball court is not in OpenStreetMap by name.',
};

const ALL = [...CALGARY_CITY, ...CALGARY_ADOPTED, ...EDMONTON_RINKS, ...RED_DEER_RINKS, ...LETHBRIDGE_ICE, ...ST_ALBERT_RINKS, ...MEDICINE_HAT_RINKS, ...GRANDE_PRAIRIE_RINKS, ...AIRDRIE_RINKS, ...SHERWOOD_PARK_RINKS, ...SPRUCE_GROVE_RINKS, ...LEDUC_RINKS, ...OKOTOKS_RINKS, ...COCHRANE_RINKS, ...CANMORE_RINKS, ...BANFF_RINKS, ...LAKE_LOUISE_RINKS, ...JASPER_RINKS, ...CAMROSE_RINKS, ...FORT_SASK_RINKS];
const PARKED = ALL.filter((r) => BLOCKED[r.id]).map(({ q, ...r }) => ({ ...r, region: 'AB', country: 'CA', blocked_on: BLOCKED[r.id] }));

export const region = {
  file: 'ca-ab',
  region: 'AB',
  country: 'CA',
  timezone: 'America/Edmonton',
  records: ALL.filter((r) => !BLOCKED[r.id]),
  pending: PARKED,
};
