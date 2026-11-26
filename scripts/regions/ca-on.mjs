// Ontario. Started 2026-11-24 with the six largest cities on the list.
//
// Toronto's Drop-in Skating page lists every rink the city runs, and every
// outdoor one carries a notice headed "Outdoor Artificial Ice Rink" — which is
// 'refrigerated' (docs/BUILDING.md). It names shinny by rink, but never says
// what has boards, so `boards` is 'unknown' there. Brampton and Hamilton do not
// say how their ice is made, so `kind` is 'unknown' for both.
const READ = '2026-11-24';

const TORONTO = {
  name: 'City of Toronto — Drop-in Skating (rink list)',
  url: 'https://www.toronto.ca/explore-enjoy/parks-recreation/program-activities/ice-snow-activities/public-leisure-skating/',
  retrieved: READ,
};
const OTTAWA = {
  name: 'City of Ottawa — Refrigerated ice surfaces',
  url: 'https://ottawa.ca/en/recreation-and-parks/register-courses-and-camps/skating/outdoor-rinks/refrigerated-ice-surfaces',
  retrieved: READ,
};
const OTTAWA_RULES = {
  name: 'City of Ottawa — Outdoor skating rink rules',
  url: 'https://ottawa.ca/en/recreation-and-parks/register-courses-and-camps/skating/outdoor-rinks/outdoor-skating-rink-rules',
  retrieved: READ,
};
const MISSISSAUGA = {
  name: 'City of Mississauga — Outdoor ice rinks',
  url: 'https://www.mississauga.ca/events-and-attractions/parks/outdoor-ice-rinks/',
  retrieved: READ,
};
const BRAMPTON = {
  name: 'City of Brampton — Outdoor Skating',
  url: 'https://www.brampton.ca/EN/residents/Recreation/Programs-Activities/Pages/Outdoor-Skating.aspx',
  retrieved: READ,
};
const HAMILTON = {
  name: 'City of Hamilton — Outdoor Ice',
  url: 'https://www.hamilton.ca/things-do/recreation/programs/outdoor-programs/outdoor-ice',
  retrieved: READ,
};
const HAMILTON_NEWS = {
  name: 'City of Hamilton — Hamilton kicks off winter with outdoor rinks (Nov. 19, 2025)',
  url: 'https://www.hamilton.ca/city-council/news-notices/news-releases/hamilton-kicks-winter-outdoor-rinks-and-recreation',
  retrieved: READ,
};
const LONDON = {
  name: 'City of London — Outdoor skating rinks',
  url: 'https://london.ca/living-london/recreation/skating/outdoor-skating-rinks',
  retrieved: READ,
};
const LONDON_NEWS = {
  name: 'City of London — Lace up! Outdoor skating season is here! (Dec. 11, 2025)',
  url: 'https://london.ca/newsroom/lace-outdoor-skating-season-here',
  retrieved: READ,
};
const LONDON_HOODS = {
  name: 'City of London — Neighbourhood-Managed Ice Rinks, 2026/2027',
  url: 'https://london.ca/living-london/community-services/neighbourgood-london/neighbourhood-managed-ice-rinks',
  retrieved: READ,
};

const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/[’'.]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** Everything not passed is unknown or absent. */
function rink({ city, slug, name, address, q, source, sources, url, sheets = 1, boards = 'unknown', kind = 'unknown', cost = 'unknown', maintainer = 'city', ...rest }) {
  return {
    id: `ca-on-${slugify(city)}-${slug ?? slugify(name)}`,
    name,
    ...(address ? { address } : {}),
    city,
    q: q ?? `${address}, ${city}, Ontario`,
    kind,
    sheets,
    boards,
    cost,
    maintainer,
    url: url ?? source.url,
    sources: sources ?? [source],
    status: 'seasonal',
    ...rest,
  };
}

// ---------------------------------------------------------------------------
// Toronto. The first argument is the city's own location number; the location
// page gives the count of outdoor rinks. `shinny` is set only where the list
// names shinny for that rink. Where a location page counts no rink, or counts
// it twice, the sheet count is one and the note says so.
const TO_LOCATION = 'https://www.toronto.ca/explore-enjoy/parks-recreation/places-spaces/parks-and-recreation-facilities/location/?id=';
const TO_HOURS =
  'Outdoor artificial ice rinks typically open in late November and close in March. Hours and programs vary by rink; the city posts schedules and closures on its drop-in skating map.';

function to(id, name, address, { shinny, trail, trailOnly, sheets = 1, uncounted, extra, ...rest } = {}) {
  const page = { name: `City of Toronto — ${name} (location page)`, url: `${TO_LOCATION}${id}`, retrieved: READ };
  const notes = [
    trailOnly ? 'A skating trail rather than a rink. Leisure skating only; no shinny listed.' : '',
    !trailOnly && shinny ? 'Leisure skating and shinny at separate times. Shinny rules: no goalies, no slap shots, helmet required.' : '',
    !trailOnly && !shinny ? 'The city lists leisure skating here and no shinny.' : '',
    trail && !trailOnly ? 'There is also a skating trail.' : '',
    uncounted ?? '',
    extra ?? '',
  ]
    .filter(Boolean)
    .join(' ');
  return rink({
    city: 'Toronto',
    name,
    address,
    sources: [TORONTO, page],
    url: page.url,
    kind: 'refrigerated',
    boards: trailOnly ? 'none' : 'unknown',
    sheets,
    // The list gives a washroom at every one of its outdoor rinks.
    restrooms: true,
    ...(shinny ? { pickup: true } : {}),
    cost: 'free',
    hours_note: TO_HOURS,
    notes,
    ...rest,
  });
}

const NO_COUNT = 'The city’s location page does not count sheets, so one is assumed.';
const TWICE = 'The city’s location page lists the rink twice; recorded as one sheet.';

// `q` is the venue where the street address geocodes to the whole street. Giovanni
// Caboto (1367 St Clair W) has no feature of its own; the community centre next
// door at 1369 does. OSM calls the College Park trail by its own name.
const TORONTO_RINKS = [
  to(7, 'Broadlands Community Centre Rink', '19 Castlegrove Blvd', { shinny: true }),
  to(31, 'Harry Gairey Rink (Alexandra Park)', '275 Bathurst St', { shinny: true, uncounted: TWICE }),
  to(70, 'Greenwood Park Rink', '150 Greenwood Ave', { shinny: true, trail: true, q: 'Greenwood Park, Toronto, Ontario' }),
  to(77, 'High Park Rink', '1873 Bloor St W', { shinny: true, sheets: 2, q: 'High Park, Toronto, Ontario' }),
  to(87, 'Dufferin Grove Rink', '875 Dufferin St', { shinny: true, sheets: 2, q: 'Dufferin Grove Park, Toronto, Ontario' }),
  to(107, 'Kew Gardens Rink', '2075 Queen St E', { shinny: true }),
  to(145, 'Monarch Park Rink', '115 Felstead Ave', { shinny: true, q: 'Monarch Park Rink, Toronto' }),
  to(155, 'Jimmie Simpson Park Rink', '870 Queen St E', { shinny: true }),
  to(167, 'Ramsden Park Rink', '1020 Yonge St', { shinny: true, sheets: 2, q: 'Ramsden Park, Toronto' }),
  to(181, 'Rennie Park Rink', '1 Rennie Ter', { shinny: true, trail: true }),
  to(189, 'North Toronto Memorial / Eglinton Park Rink', '200 Eglinton Ave W', { shinny: true, sheets: 2, slug: 'eglinton-park' }),
  to(196, 'Christie Pits Rink', '750 Bloor St W', { shinny: true }),
  to(210, 'Rosedale Park Rink', '20 Scholfield Ave', { shinny: true }),
  to(223, 'College Park Skating Trail', '420 Yonge St', { trailOnly: true, q: 'Barbara Ann Scott Ice Trail, Toronto' }),
  to(240, 'Toronto Metropolitan University Square Rink', '50 Gould St', { slug: 'tmu-square', q: 'Toronto Metropolitan University Square, Toronto' }),
  to(241, 'Trinity Bellwoods Park Rink', '790 Queen St W', { shinny: true, q: 'Trinity Bellwoods Park, Toronto, Ontario' }),
  to(251, 'Otter Creek Centre Rink', '140 Cheritan Ave', { shinny: true, sheets: 2 }),
  to(260, 'Wallace Emerson Park Rink', '1260 Dufferin St', { shinny: true, trail: true, uncounted: TWICE }),
  to(306, 'Withrow Park Rink', '725 Logan Ave', { shinny: true }),
  to(327, 'Dieppe Park Rink', '455 Cosburn Ave', { shinny: true, trail: true }),
  to(343, 'Riverdale Park East Rink', '550 Broadview Ave', { shinny: true, trail: true, q: 'Riverdale Park East, Toronto, Ontario' }),
  to(355, 'Rivercrest Rink', '30 Harefield Dr', { shinny: true }),
  to(419, 'Regent Park Athletic Grounds Rink', '480 Shuter St', { shinny: true }),
  to(466, 'Colonel Samuel Smith Park Skating Trail', '3145 Lake Shore Blvd W', { trailOnly: true }),
  to(514, 'Giovanni Caboto Rink', '1367 St Clair Ave W', { shinny: true, sheets: 2, extra: 'In Earlscourt Park.', q: 'Joseph J. Piccininni Community Centre, Toronto' }),
  to(629, 'Cedarvale Park Rink', '443 Arlington Ave', { shinny: true, q: 'Phil White Arena, Arlington Avenue' }),
  to(638, 'Glen Long Community Centre Rink', '35 Glen Long Ave', { shinny: true }),
  to(664, 'Irving W. Chapley Community Centre Rink', '205 Wilmington Ave', { shinny: true }),
  to(678, 'Ledbury Park Rink', '160 Ledbury St', { extra: 'The city says the bridge over the rink is being improved.', q: 'park Ledbury Park, Toronto' }),
  to(770, 'Van Horne Park / Pleasantview Rink', '561 Van Horne Ave', { slug: 'van-horne-park' }),
  to(773, 'Wedgewood Park Rink', '15 Swan Ave', { q: 'Wedgewood Park, Etobicoke' }),
  to(812, 'Valleyfield Park Rink', '35 The Westway', { shinny: true }),
  to(813, 'Buttonwood Park Rink', '30 Mulham Pl', { shinny: true }),
  to(847, 'Lambton-Kingsway Rink', '37 Marquis Ave', { uncounted: NO_COUNT }),
  to(861, 'Queensway Rink', '8 Avon Park Dr', { shinny: true, trail: true }),
  to(870, 'Summerlea Rink', '2 Arcot Blvd', { shinny: true, uncounted: NO_COUNT }),
  to(871, 'Sunnydale Acres Rink', '50 Amoro Dr', { shinny: true, uncounted: NO_COUNT, q: 'Sunnydale Acres Rink, Toronto' }),
  to(873, 'West Deane Park Rink', '400 Martin Grove Road', { shinny: true }),
  to(874, 'Westway Outdoor Rink', '175 The Westway', { shinny: true, uncounted: NO_COUNT }),
  to(876, 'Westgrove Rink', '15 Redgrave Dr', { shinny: true }),
  to(878, 'Royalcrest Rink', '50 Cabernet Cir', { shinny: true, uncounted: NO_COUNT }),
  to(924, 'Prince of Wales Rink', '1 Third St', { shinny: true, uncounted: NO_COUNT }),
  to(956, 'Mel Lastman Square Rink', '5100 Yonge St', {}),
  to(1012, 'Humber Valley Rink', '50 Anglesey Blvd', { shinny: true, uncounted: NO_COUNT }),
  to(1053, 'Campbell Avenue Park Rink', '225 Campbell Ave', { shinny: true, q: 'Campbell Avenue Park, Toronto' }),
  to(1089, 'Nathan Phillips Square Rink', '100 Queen St W', { skate_rental: true }),
  to(1220, 'Hodgson Rink', '276 Davisville Ave', { shinny: true, sheets: 2, extra: 'Listed as Hodgson Leisure School Grounds.' }),
  to(1500, 'McCowan District Park Rink', '150 McCowan Rd', { shinny: true, trail: true }),
  to(1860, 'Sherbourne Common Rink', '5 Lower Sherbourne St', {}),
  to(2065, 'Sir Adam Beck Rink', '55 Eltham Dr', { shinny: true, uncounted: NO_COUNT, q: 'Sir Adam Beck Park, Toronto' }),
  to(2155, 'Albert Campbell Square Rink', '150 Borough Dr', {}),
  to(2597, 'Ethennonnhawahstihnen Park Skate Trail', '80 McMahon Dr E', { trailOnly: true, q: "Ethennonnhawahstihnen' Park, Toronto" }),
  to(2642, 'West Mall Rink (Dennis Flynn Park)', '370 The West Mall', { shinny: true, sheets: 2 }),
  to(2715, 'Joseph Bannon Park Rink', '65 Mary Chapman Blvd', { extra: 'Closed early in 2025-26 for mechanical problems.' }),
];

// ---------------------------------------------------------------------------
// Ottawa. The four refrigerated rinks. Sticks and pucks are banned on every one
// of them except Jim Tubman (OTTAWA_RULES), so `pickup` is a real false here.
const ottawaPage = (name, url) => ({ name: `City of Ottawa — ${name}`, url, retrieved: READ });
const TUBMAN = ottawaPage('Jim Tubman Chevrolet Rink', 'https://ottawa.ca/en/recreation-and-parks/facilities/place-listing/jim-tubman-chevrolet-rink');
const LANSDOWNE = ottawaPage('Lansdowne Park', 'https://ottawa.ca/en/recreation-and-parks/facilities/place-listing/lansdowne-park');
const DREAMS = ottawaPage('Rink of Dreams', 'https://ottawa.ca/en/city-hall/programs-and-public-spaces-ottawa-city-hall/rink-dreams');
const FRANKLIN = ottawaPage('Ben Franklin Place rink', 'https://ottawa.ca/en/recreation-and-parks/facilities/place-listing/ben-franklin-place-rink');

const OTTAWA_RINKS = [
  rink({
    city: 'Ottawa',
    slug: 'jim-tubman',
    name: 'Jim Tubman Chevrolet Rink',
    address: '2185 Arch Street',
    sources: [TUBMAN, OTTAWA, OTTAWA_RULES],
    url: TUBMAN.url,
    kind: 'refrigerated',
    restrooms: true,
    pickup: true,
    phone: '613-580-3600',
    hours_note:
      'Daily 8 am–10 pm, weather permitting. Scheduled Dec 1, 2026–Mar 31, 2027: public skating, hockey by age group and ringette in separate sessions; reserve a spot on ottawa.ca.',
    notes:
      'A covered outdoor rink at Canterbury Recreation Complex. The only Ottawa refrigerated rink where hockey sticks and pucks are allowed. CSA helmet required at 10 and under.',
  }),
  rink({
    city: 'Ottawa',
    slug: 'lansdowne-park',
    name: 'Lansdowne Park Skating Court',
    address: '1525 Princess Patricia',
    q: 'Skating Court, Lansdowne Park, Ottawa',
    sources: [LANSDOWNE, OTTAWA, OTTAWA_RULES],
    url: LANSDOWNE.url,
    kind: 'refrigerated',
    skate_rental: true,
    restrooms: true,
    pickup: false,
    phone: '613-580-2429',
    hours_note: 'Daily 7 am–11 pm, weather permitting. Skate shop (rentals and sharpening) Fri 4–9 pm, Sat 10 am–9 pm, Sun 10 am–8 pm.',
    notes: 'Skating only: no hockey sticks, pucks or balls. Washrooms are in the Horticulture Building, 8:30 am–8 pm, when there is no event.',
  }),
  rink({
    city: 'Ottawa',
    slug: 'rink-of-dreams',
    name: 'Rink of Dreams (City Hall)',
    q: 'Rink of Dreams, Ottawa, Ontario',
    sources: [DREAMS, OTTAWA, OTTAWA_RULES],
    url: DREAMS.url,
    kind: 'refrigerated',
    pickup: false,
    season: { opens: '12-01', closes: '03-31' },
    notes: 'A 12,500 sq ft rink at Ottawa City Hall, run from December to the end of March. Skating only: no hockey sticks, pucks or balls.',
  }),
  rink({
    city: 'Ottawa',
    slug: 'ben-franklin-place',
    name: 'Ben Franklin Place Rink',
    address: '101 Centrepointe Drive',
    sources: [FRANKLIN, OTTAWA, OTTAWA_RULES],
    url: FRANKLIN.url,
    kind: 'refrigerated',
    restrooms: true,
    pickup: false,
    notes: 'Skating only: no hockey sticks, pucks or balls. Skate-changing huts on site; washrooms in Ben Franklin Place 8 am–8 pm daily.',
  }),
];

// ---------------------------------------------------------------------------
// Mississauga. "All City-operated rinks are refrigerated", and skating is free.
const CELEBRATION = {
  name: 'City of Mississauga — Celebration Square venue info',
  url: 'https://www.mississauga.ca/arts-and-culture/locations/celebration-square/venue-info/',
  retrieved: READ,
};
const TERNOPIL = {
  name: 'City of Mississauga — Ternopil Park',
  url: 'https://www.mississauga.ca/events-and-attractions/parks/ternopil-park/',
  retrieved: READ,
};
const miss = (r) => rink({ city: 'Mississauga', source: MISSISSAUGA, kind: 'refrigerated', cost: 'free', ...r });

const MISSISSAUGA_RINKS = [
  miss({
    slug: 'celebration-square', q: 'Celebration Square, Mississauga, Ontario',
    name: 'Celebration Square Ice Rink',
    address: '300 City Centre Drive',
    sources: [MISSISSAUGA, CELEBRATION],
    url: CELEBRATION.url,
    skate_rental: true,
    restrooms: true,
    phone: '905-615-3200 ext. 7465',
    cost_note: 'Skating is free. Two-hour skate rental CA$15, CA$10 for 12 and under; helmet CA$5; sharpening CA$10.',
    notes: 'The city’s largest outdoor rink. Skate rentals weekdays 4–10 pm, weekends 10 am–10 pm. The city posts a live webcam.',
  }),
  miss({
    slug: 'port-credit-memorial-park', q: 'Port Credit Memorial Park, Mississauga, Ontario',
    name: 'Port Credit Memorial Park Skating Trail',
    address: '40 Stavebank Road',
    boards: 'none',
    notes: 'A 200-metre (about 656 ft) skating loop rather than a rink.',
  }),
  miss({
    slug: 'woodhurst-heights',
    name: 'Woodhurst Heights Outdoor Rink',
    address: '3475 Ash Row Crescent',
    pickup: true,
    notes: 'Drop-in skating and hockey programs run through the day.',
  }),
  miss({
    slug: 'ternopil-park',
    name: 'Ternopil Park Outdoor Rink',
    address: '1500 Gulleden Drive',
    sources: [MISSISSAUGA, TERNOPIL],
    notes: 'An oval rink near Burnhamthorpe Community Centre. The city’s park page gives 1450 Gulleden Dr; its rinks page gives 1500.',
  }),
];

// ---------------------------------------------------------------------------
// Brampton. Sixteen locations on one table (one is parked). The page gives hours and shinny
// times, says washrooms are at every location, and never says how the ice is
// made. Only Gore Meadows and Sandalwood have pages that say more.
const GORE = {
  name: 'City of Brampton — Gore Meadows Covered Outdoor Skating Rink Schedule',
  url: 'https://www.brampton.ca/EN/residents/Recreation/Programs-Activities/Pages/outdoor-skating-Gore-Meadows-Covered-Outdoor-Skating-Rink.aspx',
  retrieved: READ,
};
const SANDALWOOD = {
  name: 'City of Brampton — Sandalwood Park Outdoor Ice Rinks and Courts',
  url: 'https://www.brampton.ca/EN/residents/Recreation/Community-Centres/Pages/Sandalwood-Park-Outdoor-Ice-Rinks.aspx',
  retrieved: READ,
};
const SPLIT = 'Shinny 9 am–12 pm and 3–7 pm; public skating 12–3 pm and 7–10 pm, weather permitting.';
const OPEN_ALL_DAY = '10 am–10 pm in season, weather permitting.';
const bram = (r) => rink({ city: 'Brampton', source: BRAMPTON, restrooms: true, ...r });
const bramSplit = (name, address, rest = {}) => bram({ name, address, pickup: true, hours_note: SPLIT, ...rest });

const BRAMPTON_RINKS = [
  bram({ name: 'Boreham Park Rink', slug: 'boreham-park', q: 'Boreham Park, Brampton, Ontario', address: '350 Conservation Dr.', hours_note: '9 am–10 pm in season, weather permitting.' }),
  bram({ name: 'Bovaird House Rink', slug: 'bovaird-house', address: '563 Bovaird Dr E', notes: 'The city lists the rink with hours and schedule still to be announced.' }),
  bramSplit('Carabram Park Rink', '79 Eagleridge Dr', { slug: 'carabram-park', q: 'Carabram Park, Brampton, Ontario' }),
  bram({
    name: 'Chinguacousy Park Skating Trail',
    slug: 'chinguacousy-park',
    address: '9050 Bramalea Rd.',
    boards: 'none',
    skate_rental: true,
    hours_note: `${OPEN_ALL_DAY} Skate and helmet rental Thu–Fri 5–9:45 pm, Sat–Sun 10 am–9:45 pm.`,
    notes: 'A recreational skating trail rather than a rink. Skate aids are free.',
  }),
  bramSplit('Duggan Park Outdoor Rink', '75 Vodden St E.', { slug: 'duggan-park', q: 'Duggan Park, Brampton, Ontario' }),
  bram({
    name: 'Flower City Community Campus Rink',
    slug: 'flower-city-community-campus', q: 'Flower City Community Campus, Brampton, Ontario',
    address: '8850 McLaughlin Rd',
    pickup: true,
    hours_note: 'Shinny 10 am–2 pm and 6–10 pm; public skating 2–6 pm, weather permitting.',
  }),
  bram({
    name: 'Gage Park Skating Trail',
    slug: 'gage-park',
    address: 'Main St. South and Wellington St. West',
    q: 'Gage Park, Brampton, Ontario',
    boards: 'none',
    skate_rental: true,
    hours_note: `${OPEN_ALL_DAY} Rentals and sharpening Thu–Fri 5–9:45 pm, Sat–Sun 10 am–9:45 pm.`,
    notes: 'A recreational skating trail rather than a rink. Skate aids are free.',
  }),
  bram({
    name: 'Gore Meadows Covered Outdoor Rink',
    slug: 'gore-meadows',
    address: '10150 The Gore Road',
    sources: [BRAMPTON, GORE],
    url: GORE.url,
    pickup: true,
    stick_and_puck: true,
    cost: 'free',
    cost_note: 'Drop-in public skate, shinny and shoot-around are free, with no registration.',
    hours_note:
      'Within 8 am–10 pm, on a weekly schedule of public skate, shinny by age group and weekend parent-and-child shoot-around (Nov 16–Dec 20, 2026).',
    notes: 'A covered outdoor rink. The city’s page of Nov 18, 2026 already had it open for the season.',
  }),
  bramSplit('Peel Village Park Rink', '47 Watson Cres.', {
    slug: 'peel-village-park', q: 'Peel Village Park, Brampton, Ontario',
    hours_note: 'Shinny 9 am–12 pm and 3–7 pm; public skating 12–3 pm and 7–9 pm, weather permitting.',
  }),
  bramSplit('Major William Sharpe Park Rink', '0 Phelps Dr', {
    slug: 'major-william-sharpe-park',
    q: 'Major William Sharpe Park, Brampton, Ontario',
  }),
  bramSplit('Monkton Circle Park Outdoor Rink', '16 Beechmont Dr', { slug: 'monkton-circle-park' }),
  bram({ name: 'Mount Pleasant Outdoor Rink', slug: 'mount-pleasant', address: '100 Commuter Dr.', hours_note: OPEN_ALL_DAY }),
  bram({
    name: 'Sandalwood Park Outdoor Rinks',
    slug: 'sandalwood-park', q: 'Sandalwood Park, Brampton, Ontario',
    address: '130 Conestoga Dr.',
    sources: [BRAMPTON, SANDALWOOD],
    url: SANDALWOOD.url,
    sheets: 2,
    boards: 'full',
    nets: true,
    lights: true,
    phone: '905-846-2370',
    hours_note: OPEN_ALL_DAY,
    notes: 'Two full-size NHL rinks with boards and acrylic glass, NHL-standard goals, LED floodlights, player benches and a scoreboard.',
  }),
  bramSplit('Sesquicentennial Park Outdoor Rink', '11475 Bramalea Rd.', { slug: 'sesquicentennial-park' }),
  bramSplit('Treleaven Park Rink', '58 Harold St', { slug: 'treleaven-park', q: 'Treleaven Park, Brampton, Ontario' }),
];

// ---------------------------------------------------------------------------
// Hamilton. The four rinks city staff run (Freelton is parked). The volunteer community rinks are in
// scripts/places.mjs under PARTIAL.
const DUNDAS = {
  name: 'City of Hamilton — Event locations: Dundas Driving Park',
  url: 'https://www.hamilton.ca/things-do/venues-facilities-bookings/event-planning-information/event-locations',
  retrieved: READ,
};
const ham = (r) =>
  rink({
    city: 'Hamilton',
    source: HAMILTON,
    sources: [HAMILTON, HAMILTON_NEWS],
    lights: true,
    cost: 'free',
    hours_note: 'Daily, weather permitting. Staff maintain the ice until 10 pm and the lights go off at 11 pm. In 2025-26: scheduled to open Dec 15, closed Mar 6.',
    notes: 'One of four outdoor rinks run by city staff. Free drop-in skating.',
    ...r,
  });

const HAMILTON_RINKS = [
  ham({ slug: 'bernie-morelli', name: 'Serafini Family Outdoor Ice Pad (Bernie Morelli)', q: 'Bernie Morelli Recreation Centre, Hamilton, Ontario' }),
  ham({
    slug: 'dundas-driving-park',
    name: 'Dundas Driving Park Rink',
    address: '71 Cross Street, Dundas',
    q: 'Dundas Driving Park, Hamilton, Ontario',
    sources: [HAMILTON, HAMILTON_NEWS, DUNDAS],
    restrooms: true,
    notes: 'One of four outdoor rinks run by city staff. Free drop-in skating. Public washrooms are in the building beside the rink, 7 am–10 pm.',
  }),
  ham({ slug: 'waterdown-memorial-park', name: 'Waterdown Memorial Park Rink', q: 'Waterdown Memorial Park, Hamilton, Ontario' }),
];

// ---------------------------------------------------------------------------
// London. Three city rinks, then the nine neighbourhood rinks approved for
// 2026/27, which the city says are natural ice that volunteers flood.
const hood = (name, address, q) =>
  rink({
    city: 'London',
    name: `${name} Neighbourhood Rink`,
    slug: slugify(name),
    address,
    ...(q ? { q } : {}),
    source: LONDON_HOODS,
    kind: 'flooded',
    maintainer: 'volunteer',
    hours_note: 'Generally January to March, as weather permits.',
    notes: 'On the city’s 2026/27 list. Natural ice, built, flooded and looked after by neighbourhood volunteers.',
  });

const LONDON_RINKS = [
  rink({
    city: 'London',
    slug: 'victoria-park',
    name: 'Victoria Park Rink',
    q: 'Victoria Park, London, Ontario',
    source: LONDON,
    sources: [LONDON, LONDON_NEWS],
    skate_rental: true,
    cost: 'free',
    cost_note: 'Skating is free. Skate rental CA$8 at the Kiwanis Memorial Bandshell concession.',
    phone: '519-661-5768',
    hours_note: 'Daily 10 am–10 pm, weather permitting. In 2025-26 it opened Dec 12 and ran into March. The phone line gives rink status.',
  }),
  rink({
    city: 'London',
    slug: 'covent-garden-market',
    name: 'Rotary Rink at Covent Garden Market',
    q: 'Covent Garden Market, London, Ontario',
    source: LONDON,
    sources: [LONDON, LONDON_NEWS],
    hours_note: 'In 2025-26: Tue–Sat 11 am–7 pm, Sun 10 am–5 pm, closing Mar 4.',
    notes: 'In 2025-26 the city expected it in January rather than December.',
  }),
  rink({
    city: 'London',
    slug: 'storybook-gardens',
    name: 'Storybook Gardens Skate Trail',
    q: 'Storybook Gardens, London, Ontario',
    source: LONDON,
    sources: [LONDON, LONDON_NEWS],
    boards: 'none',
    skate_rental: true,
    cost: 'fee',
    cost_note: 'CA$5 adults, CA$4 for 17 and under, free under 24 months. Skate rental CA$7. The city’s December 2025 notice put it at CA$5.25 and CA$4.25 from January 2026.',
    hours_note: 'Daily, weather permitting; sessions can be booked ahead, with drop-in as space allows. Closed for 2025-26 on Mar 4.',
    notes: 'A 250-metre (about 820 ft) skating trail round the gardens rather than a rink. Helmets required for 5 and under.',
  }),
  hood('A.L. Furanna Park', '100 Wychwood Pk'),
  hood('Belvedere Park', '65 Victor St'),
  hood('Boyle Park', '530 Charlotte St'),
  hood('Carroll Park', '270 Ellerslie Rd'),
  hood('East Lions Park', '1731 Churchill Ave', 'East Lions Park, London, Ontario'),
  hood('Ebury Park', '112 Ebury Cres'),
  hood('Meredith Park', '450 Nelson St', 'Meredith Park, London, Ontario'),
  hood('Odessa Park', '149 Odessa Ave'),
  hood('Westmount Lions Park', '784 Viscount Rd', 'Westmount Lions Park, London, Ontario'),
];

// ---------------------------------------------------------------------------
// Markham, Vaughan, Kitchener, Waterloo, Cambridge, Guelph — read 2026-11-25.
// Only Markham's Civic Centre rink says it is refrigerated. Cambridge and
// Waterloo say their park rinks are natural ice flooded by volunteers. The
// others never say how the ice is made, so `kind` is 'unknown'. No page here
// says which rinks have boards.
const READ_2 = '2026-11-25';

const MARKHAM = {
  name: 'City of Markham — Public Skating, Lessons & Hockey',
  url: 'https://www.markham.ca/sports-recreation-fitness/sports-recreation-programs/public-skating-lessons-hockey',
  retrieved: READ_2,
};
const VAUGHAN = {
  name: 'City of Vaughan — Outdoor Rinks',
  url: 'https://www.vaughan.ca/about-city-vaughan/departments/recreation-services/outdoor-rinks',
  retrieved: READ_2,
};
const KITCHENER = {
  name: 'City of Kitchener — Outdoor skating rinks',
  url: 'https://www.kitchener.ca/outdoorrinks',
  retrieved: READ_2,
};
const KITCHENER_SKATING = {
  name: 'City of Kitchener — Skating',
  url: 'https://www.kitchener.ca/skating',
  retrieved: READ_2,
};
const WATERLOO = {
  name: 'City of Waterloo — Find an outdoor skating rink',
  url: 'https://www.waterloo.ca/parks-and-trails/explore-our-parks/find-an-outdoor-skating-rink/',
  retrieved: READ_2,
};
const CAMBRIDGE = {
  name: 'City of Cambridge — Facilities and Sports Fields (Outdoor Rinks)',
  url: 'https://www.cambridge.ca/recreation-culture-sport/sports/facilities-and-sports-fields/',
  retrieved: READ_2,
};
const GUELPH = {
  name: 'City of Guelph — Outdoor Community Ice Rinks',
  url: 'https://guelph.ca/living/recreation/outdoor-community-ice-rinks/',
  retrieved: READ_2,
};

const parkQ = (park, city) => `${park}, ${city}, Ontario`;

// Markham. The Civic Centre rink is staffed and chilled; the five park rinks
// post alternating pick-up hockey and recreational skating hours.
const mkPark = (park, { dusk } = {}) =>
  rink({
    city: 'Markham',
    name: `${park} Outdoor Rink`,
    slug: slugify(park),
    q: parkQ(park, 'Markham'),
    source: MARKHAM,
    pickup: true,
    hours_note: dusk
      ? 'Pick-up hockey sunrise–10 am and noon–2 pm; recreational skating 10 am–noon and 2 pm to dusk, when the rink closes.'
      : 'Pick-up hockey sunrise–10 am, 1–3 pm and 7–10 pm; recreational skating 10 am–1 pm and 3–7 pm.',
    notes: 'One of five city outdoor rinks in parks.',
  });

const MARKHAM_RINKS = [
  rink({
    city: 'Markham',
    slug: 'civic-centre',
    name: 'Markham Civic Centre Outdoor Ice Rink',
    address: '101 Town Centre Boulevard',
    q: 'Markham Civic Centre, Markham, Ontario',
    source: MARKHAM,
    kind: 'refrigerated',
    cost: 'free',
    restrooms: true,
    skate_rental: true,
    pickup: false,
    hours_note: '2026-27 season Nov 30, 2026 to Mar 14, 2027, weather permitting. Daily 10 am–10 pm, Wednesdays from noon. Skate rental Thu–Fri 5–10 pm, weekends 10 am–10 pm, from Dec 4.',
    notes: 'Artificial refrigeration under a concrete pad, resurfaced through the day. No hockey sticks, pucks or figure skating. Enter round the north-east side of the building, not through it. Changerooms and washrooms.',
  }),
  mkPark('Victoria Square Park'),
  mkPark('Markham Museum', { dusk: true }),
  mkPark('Milne Dam', { dusk: true }),
  mkPark('Milliken Mills Park'),
  mkPark('Huntington Park'),
];

// Vaughan. Free; unsupervised ice allows sticks and pucks (no raised pucks, no
// slap shots); supervised hours do not.
const VA_HOURS = 'December to March, weather permitting. Open daily until 11 pm, with a weekly two-hour maintenance closure.';
const va = (name, { q, address, trail, hours, notes, ...rest }) =>
  rink({
    city: 'Vaughan',
    name,
    address,
    q: q ?? parkQ(name.replace(/ (Outdoor Rink|Skating Trail)$/, ''), 'Vaughan'),
    source: VAUGHAN,
    cost: 'free',
    ...(trail ? { boards: 'none' } : { pickup: true }),
    hours_note: hours ?? VA_HOURS,
    notes: [
      trail
        ? 'A skating trail rather than a rink.'
        : 'Shinny allowed on unsupervised ice; no sticks, pucks or nets during supervised skating or lessons. Staff check the ice through the day and close it when unsafe.',
      notes,
    ].filter(Boolean).join(' '),
    ...rest,
  });

const VAUGHAN_RINKS = [
  va('Carrville Community Centre Skating Trail', { address: '655 Thomas Cook Ave.', q: 'Carrville Community Centre, Vaughan, Ontario', trail: true }),
  va('Chancellor Community Centre Outdoor Rink', {}),
  va('Dufferin Clark Community Centre Outdoor Rink', {}),
  va('Father E. Bulfon Community Centre Outdoor Rink', { hours: 'December to March, weather permitting. Open daily until 10:30 pm, with a weekly two-hour maintenance closure.' }),
  va('Garnet A. Williams Community Centre Outdoor Rink', {}),
  va('Vellore Village Community Centre Outdoor Rink', {}),
  va('The Sports Village Skating Trail', { q: 'The Sports Village, Vaughan, Ontario', trail: true }),
  va('Cortellucci Square Skating Trail', { address: '300 Maplecrete Rd.', q: 'Cortellucci Vaughan City Square, Vaughan, Ontario', trail: true }),
  va('Secord Park Outdoor Rink', { address: '65 Secord Ave.', q: 'Secord Park, Vaughan, Ontario', notes: 'Near Highway 27 and Major Mackenzie Drive. The city lists it with its rinks and trails without saying which it is.' }),
];

// Kitchener. Neighbourhood rinks are run by volunteers with city staff,
// open 9 am–10 pm from December to March as weather allows. Three new
// locations for 2026-27 (Eden Oak, Greengable, Tremaine) were still looking
// for volunteers and are not added.
const ki = (name, address, q) =>
  rink({
    city: 'Kitchener',
    name: `${name} Rink`,
    slug: slugify(name),
    address,
    q: q ?? parkQ(name.replace(/ \(.*\)$/, ''), 'Kitchener'),
    source: KITCHENER,
    maintainer: 'volunteer',
    hours_note: '9 am–10 pm, December to March, weather permitting.',
    notes: 'A neighbourhood rink built and run by volunteers with city staff.',
  });

const KITCHENER_RINKS = [
  rink({
    city: 'Kitchener',
    slug: 'city-hall',
    name: 'Kitchener City Hall Skating Rink',
    address: '200 King Street West',
    q: 'Carl Zehr Square, Kitchener, Ontario',
    source: KITCHENER_SKATING,
    hours_note: 'Daily 9 am–10 pm, weather dependent.',
    notes: 'In Carl Zehr Square, which has changerooms 9 am–10 pm. Kitchener Public Library lends hockey skates from Central Library, 85 Queen St N.',
  }),
  rink({
    city: 'Kitchener',
    slug: 'victoria-park',
    name: 'Victoria Park Skating Rink',
    q: 'Victoria Park, Kitchener, Ontario',
    source: KITCHENER_SKATING,
    restrooms: true,
    hours_note: 'Daily 8 am–11 pm, weather dependent.',
    notes: 'Public washroom next to the rink at 40 Jubilee Drive.',
  }),
  ki('Admiral Park', '93 Roxborough Avenue'),
  ki('Alpine Park', '175 Kingswood Drive'),
  ki('Belmont Park', '285 Belmont Avenue West'),
  ki('Bridgeport Community Centre', '20 Tyson Drive'),
  ki('Centreville Chicopee Community Centre', '141 Morgan Ave.'),
  ki('Chandler Mowat Community Centre', '222 Chandler Drive'),
  ki('Cherry Park', 'Strange Street and Waverly Road'),
  ki('Conway Park', 'Conway Drive between Wayne Drive and Gay Crescent'),
  ki('Country Hills Community Centre', '100 Rittenhouse Road'),
  ki('Country Clair Park', '34 Country Clair St.', '34 Country Clair Street, Kitchener, Ontario'),
  ki('Crosby Park (Stanley Park Public School)', '191 Hickson Drive'),
  ki('Forest Heights Community Centre', '1700 Queens Boulevard'),
  ki('George Lippert Park', 'Weber and Louisa streets'),
  ki('Glendale Park', 'Rex Drive and Glen Road'),
  ki('Guelph Park', 'Guelph Street and Clifton Road'),
  ki('Gzowski Park (Victoria Hills Community Centre)', '10 Chopin Dr.'),
  ki('Kiwanis Park', '1000 Kiwanis Park Drive'),
  ki('Lakeside Park', 'Lakeside Drive and Gatewood Road'),
  ki('Ludolph Park', 'Ludolph St and Seabrook Drive'),
  ki('Morrison Park', 'Morrison Road'),
  ki('Max Becker Commons', 'Commonwealth St. and Max Becker Dr.'),
  ki('Pioneer Park West', '40 Green Valley Drive'),
  ki('Southridge Public School', '1425 Queens Boulevard'),
  ki('Stanley Park Community Centre (Midland)', '505 Franklin Street North'),
  ki('Timberlane Park', 'Timberlane Crescent'),
  ki('Weber Park', 'Weber and Edna'),
  ki('Westmount Public School', '329 Glasgow Street'),
];

// Waterloo. Each park rink is run by at least six volunteers who flood it and
// clear snow; the page posts a schedule that alternates skating and hockey.
// Hockey only in posted hours, no slap shots; parks close at 11 pm.
const wa = (park, { sheets, note } = {}) =>
  rink({
    city: 'Waterloo',
    name: `${park} Rink`,
    slug: slugify(park),
    q: parkQ(park, 'Waterloo'),
    source: WATERLOO,
    kind: 'flooded',
    maintainer: 'volunteer',
    pickup: true,
    ...(sheets ? { sheets } : {}),
    hours_note: 'Posted schedule alternates skating and hockey times; closed 10 pm–8 am for maintenance. Weather dependent.',
    notes: ['Flooded and cleared by volunteers. Hockey only in posted hours; no slap shots.', note].filter(Boolean).join(' '),
  });

const WATERLOO_RINKS = [
  rink({
    city: 'Waterloo',
    slug: 'public-square',
    name: 'Waterloo Public Square Rink',
    address: '75 King Street South',
    q: 'Waterloo Public Square, Waterloo, Ontario',
    source: WATERLOO,
    pickup: false,
    skate_rental: false,
    phone: '519-886-1177',
    hours_note: 'Daily 9 am–10 pm in winter, weather permitting. The phone line says whether it is open.',
    notes: 'Uptown rink, not designed for hockey: no sticks or pucks. Skates can be borrowed from the Waterloo Public Library Eastside Branch at RIM Park.',
  }),
  ...[
    'Bluestream Park', 'Bolingbrooke Park', 'Carriage Way Park', 'Clair Lake Park', 'Conservation Meadows Park',
    'Cornerbrook Park', 'Culpepper Park', 'Eastbridge Green Park', 'Forwell Park', 'Haida Park',
    'Laurelwood Park', 'Mary Allen Park', 'McCrae Park', 'Regency Park', 'Roselea Park', 'St. Moritz Park',
    'Stillmeadow Park', 'Sundew Park', 'Thorndale Park', 'University Downs Park', 'Vermont Park', 'Westwind Park',
  ].map((p) => wa(p)),
  wa('Dunvegan Park', { sheets: 2, note: 'The city posts two rink schedules here, so two sheets.' }),
  wa('Joseph J Voisin Park', { note: 'Some weekday hours are for school use only.' }),
];

// Cambridge. Volunteer-run natural ice, no refrigeration; the rules mention
// flooding. Off the ice by 10 pm. A few sites have a stick-and-puck sheet and a
// skating sheet, but the page does not say which.
const cam = (park, address, q) =>
  rink({
    city: 'Cambridge',
    name: `${park} Rink`,
    slug: slugify(park.replace(/[()]/g, '')),
    address,
    q: q ?? parkQ(park, 'Cambridge'),
    source: CAMBRIDGE,
    kind: 'flooded',
    maintainer: 'volunteer',
    hours_note: 'Opens each winter as weather and volunteers allow. Off the ice by 10 pm.',
    notes: 'Volunteer-run natural ice rink, no refrigeration. Some city rinks have separate stick-and-puck and skating sheets; the page does not say which.',
  });

const CAMBRIDGE_RINKS = [
  cam('Angewood Park', '120 Angela Cr.', '120 Angela Crescent, Cambridge, Ontario'),
  cam('Domm Park', '55 Princess St.'),
  cam('Lincoln Park', '65 Center St.'),
  cam('Lions Can Amera Park', '355 Saginaw Pkwy.', '355 Saginaw Parkway, Cambridge, Ontario'),
  cam('Victoria Park (Hespeler)', '66 Fisher Mills Rd.', 'Victoria Park, Hespeler, Cambridge, Ontario'),
];

// Guelph. Community rinks built and kept by neighbourhood volunteers. The
// status list read on 2026-11-25 was last updated Mar 6, 2026 (all closed),
// and not every rink runs each winter. Only city-issued low pond-hockey nets
// are allowed.
const gu = (park, address, { trail, q } = {}) =>
  rink({
    city: 'Guelph',
    name: trail ? park : `${park} Rink`,
    slug: slugify(park),
    address,
    q: q ?? parkQ(park.replace(/ skate trail$/, ''), 'Guelph'),
    source: GUELPH,
    maintainer: 'volunteer',
    ...(trail ? { boards: 'none' } : { pickup: true }),
    hours_note: 'Depends on weather and volunteers. The city updates rink status on Fridays by 4 pm.',
    notes: trail
      ? 'A skating trail kept by neighbourhood volunteers.'
      : 'Unsupervised community rink kept by neighbourhood volunteers. Hockey with city-issued low pond-style nets only.',
  });

const GUELPH_RINKS = [
  gu('Burns Drive Park', '19 Burns Drive'),
  gu('Carter Park', '1 Fletcher Court'),
  gu('Dovercliffe Park', '38 Dovercliffe Road'),
  gu('Exhibition Park', '81 London Road'),
  gu('Goldie Park', 'Memorial Crescent'),
  gu('Gosling Gardens Park', '75 Gosling Gardens', { q: '75 Gosling Gardens, Guelph, Ontario' }),
  gu('Grange Road Park', '598 Grange Road'),
  gu('Herb Markle Park', '175 Cardigan Street'),
  gu('Jubilee Park', '11 Sweeney Drive'),
  gu('Kortright Hills Park', '165 Milson Crescent'),
  gu('Lyon Park', 'York Road'),
  gu('MacAlister Park', '35 Hands Drive'),
  gu('Mollison Park', '85 Downey Road'),
  gu('Northview Park', 'Mullin Drive'),
  gu('Oak Street Park', '35 Oak Street'),
  gu('Peter Misersky Park', 'Hadati Road'),
  gu('Riverside Park East', '55 Riverview Drive', { q: '55 Riverview Drive, Guelph, Ontario' }),
  gu('Riverside Park skate trail', 'Marilyn Drive', { trail: true }),
  gu('Stephanie Drive Park', '275 Stephanie Drive', { q: '275 Stephanie Drive, Guelph, Ontario' }),
  gu('St. George’s Park', '40 Metcalfe Street'),
  gu('Sunny Acres Park', '45 Edinburgh Road North', { q: '45 Edinburgh Road North, Guelph, Ontario' }),
  gu('Waverley Drive Park', '70 Balmoral Drive'),
  gu('Westwood Public School', '495 Willow Road'),
  gu('Wilson Farm Park', '80 Simmonds Drive'),
  gu('Wolfond Park', '230 Arthur Street North'),
];

// Known, sourced and not placed.
const PARKED = [
  {
    id: 'ca-on-brampton-amore-italian-park',
    name: 'Amore Italian Park Rink',
    address: '70 Halliford Pl.',
    city: 'Brampton',
    region: 'ON',
    country: 'CA',
    kind: 'unknown',
    blocked_on: 'The park is not in OpenStreetMap, and "70 Halliford Pl." comes back as the whole street.',
    notes: `${SPLIT} Washrooms.`,
    sources: [BRAMPTON],
  },
  {
    id: 'ca-on-hamilton-freelton',
    name: 'Freelton Community Park Rink',
    city: 'Hamilton',
    region: 'ON',
    country: 'CA',
    kind: 'unknown',
    blocked_on: 'Not in OpenStreetMap under "Freelton Community Park", "Freelton Park", "Freelton Community Centre" or "Freelton Lions Park". The city’s outdoor ice page gives no address.',
    notes: 'One of four outdoor rinks run by city staff. Free drop-in skating; lights off at 11 pm.',
    sources: [HAMILTON, HAMILTON_NEWS],
  },
];

export const region = {
  file: 'ca-on',
  region: 'ON',
  country: 'CA',
  timezone: 'America/Toronto',
  records: [...TORONTO_RINKS, ...OTTAWA_RINKS, ...MISSISSAUGA_RINKS, ...BRAMPTON_RINKS, ...HAMILTON_RINKS, ...LONDON_RINKS,
    ...MARKHAM_RINKS, ...VAUGHAN_RINKS, ...KITCHENER_RINKS, ...WATERLOO_RINKS, ...CAMBRIDGE_RINKS, ...GUELPH_RINKS],
  pending: PARKED,
};
