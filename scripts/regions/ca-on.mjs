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

// ---------------------------------------------------------------------------
// Windsor. Two city rinks; the Charles Clark Square rink closed for good in
// 2022 and City Hall Square replaced it. Read 2026-11-26.
const WINDSOR_SKATING = {
  name: 'City of Windsor — Skating',
  url: 'https://citywindsor.ca/residents/recreation/Skating',
  retrieved: '2026-11-26',
};
const WINDSOR_LIONS = {
  name: 'City of Windsor — Lanspeary Lions Outdoor Rink',
  url: 'https://citywindsor.ca/residents/recreation/arenas/rinks/lions-outdoor-rink',
  retrieved: '2026-11-26',
};
const WINDSOR_CITY_HALL = {
  name: 'City of Windsor — City Hall Square Ice Rink',
  url: 'https://citywindsor.ca/residents/recreation/arenas/rinks/city-hall-square-ice-rink',
  retrieved: '2026-11-26',
};

const WINDSOR_RINKS = [
  rink({
    city: 'Windsor',
    slug: 'lanspeary-lions',
    name: 'Lanspeary Lions Outdoor Rink',
    address: '1250 Langlois Avenue',
    q: 'Lanspeary Park, Windsor, Ontario',
    source: WINDSOR_LIONS,
    sources: [WINDSOR_LIONS, WINDSOR_SKATING],
    cost: 'free',
    hours_note: 'Free public skating about December 1 to March 1: Mondays 5–7 pm and Sundays 12–2 pm, weather permitting. The city was targeting a Nov. 30, 2026 opening.',
    notes: 'Run by city staff; the city says ice depends heavily on the weather. Ice rentals through 519-253-2300 ext. 2714.',
  }),
  rink({
    city: 'Windsor',
    slug: 'city-hall-square',
    name: 'City Hall Square Ice Rink',
    address: '350 City Hall Square West',
    q: 'Windsor City Hall, Windsor, Ontario',
    source: WINDSOR_CITY_HALL,
    sources: [WINDSOR_CITY_HALL, WINDSOR_SKATING],
    kind: 'refrigerated',
    cost: 'free',
    hours_note: 'Free, unsupervised public skating about December 13 to March 1, daily 7:30 am–10:30 pm, weather permitting. The city was targeting a Nov. 28, 2026 opening.',
    notes: 'Set up by city staff, who switch on refrigeration once the matting is down. Replaced the Charles Clark Square rink.',
  }),
];

// Oakville. Two refrigerated rinks and twelve unrefrigerated neighbourhood
// rinks the town maintains. The page read 2026-11-26 still showed all closed
// for the season. Residents may also run rinks the town does not list.
const OAKVILLE = {
  name: 'Town of Oakville — Outdoor Ice Rinks',
  url: 'https://www.oakville.ca/parks-recreation-culture/parks-gardens-trails/parks/outdoor-ice-rinks/',
  retrieved: '2026-11-26',
};
const OAKVILLE_SKATING = {
  name: 'Town of Oakville — Skating',
  url: 'https://www.oakville.ca/parks-recreation-culture/programs-activities/skating/',
  retrieved: '2026-11-26',
};

const oak = (park, address, q) =>
  rink({
    city: 'Oakville',
    name: `${park} Rink`,
    slug: slugify(park),
    address,
    q: q ?? parkQ(park, 'Oakville'),
    source: OAKVILLE,
    hours_note: 'Mid-December to March, weather permitting. Snow clearing starts within 24 hours after a snowfall; stay off on mild days.',
    notes: 'Unrefrigerated neighbourhood rink maintained by the town. CSA hockey helmets strongly recommended.',
  });

const OAKVILLE_RINKS = [
  rink({
    city: 'Oakville',
    slug: 'trafalgar-park',
    name: 'Trafalgar Park Outdoor Rink',
    address: '133 Rebecca Street',
    q: 'Trafalgar Park, Oakville, Ontario',
    source: OAKVILLE_SKATING,
    sources: [OAKVILLE_SKATING, OAKVILLE],
    kind: 'refrigerated',
    cost: 'free',
    pickup: true,
    skate_rental: true,
    phone: '905-338-4406',
    hours_note: 'Mid-December to March, weather permitting. Schedule posted on site, with dedicated pleasure-skating and stick-and-puck hours.',
    notes: 'Refrigerated pad at Trafalgar Park Community Centre. Free, first come first served; no pre-registration. Helmet and skate rental at the centre.',
  }),
  rink({
    city: 'Oakville',
    slug: 'wallace-park',
    name: 'Wallace Park Outdoor Rink',
    address: '245 Reynolds Street',
    q: 'Wallace Park, Oakville, Ontario',
    source: OAKVILLE_SKATING,
    sources: [OAKVILLE_SKATING, OAKVILLE],
    kind: 'refrigerated',
    pickup: true,
    hours_note: 'Mid-December to March, weather permitting.',
    notes: 'Refrigerated and unsupervised. Pickup hockey only, no organized games; CSA hockey helmet mandatory for pickup hockey.',
  }),
  oak('Bloomfield Park', '2531 Westoak Trails Boulevard', '2531 Westoak Trails Boulevard, Oakville, Ontario'),
  oak('Clearview Park', '1260 Sir David Drive'),
  oak('Coronation Park', '1426 Lakeshore Road West'),
  oak('George Savage Park', '3200 George Savage Avenue'),
  oak('Glenashton Park', '1051 Glenashton Drive', '1051 Glenashton Drive, Oakville, Ontario'),
  oak('Langtry Park', '2186 Brays Lane', '2186 Brays Lane, Oakville, Ontario'),
  oak('Millbank Park', '166 Glenashton Drive'),
  oak('Nautical Park', '355 Nautical Boulevard'),
  oak('Old Abbey Lane Park', '1110 Old Abbey Lane'),
  oak('Sixteen Hollow Park', '2140 Westoak Trails Boulevard'),
  oak('William Rose Park', '455 Wheat Boom Drive'),
  oak('Windrush Park', '1225 Windrush Drive'),
];

// Burlington. One city skating surface, the Rotary Centennial Pond, a water
// feature that is skated in winter. The Cogeco Neighbourhood Rink Program has
// volunteer rinks in city parks but the city publishes no list of them.
const BURLINGTON_SKATING = {
  name: 'City of Burlington — Skating',
  url: 'https://www.burlington.ca/en/recreation/skating.aspx',
  retrieved: '2026-11-26',
};
const BURLINGTON_POND = {
  name: 'City of Burlington — Burlington Rotary Centennial Pond (facility details)',
  url: 'https://www.burlington.ca/parks-and-facilities/details/?facilityId=TNT-COB-00000420-3C95AFE3-3B32-4937-8740-00E33B7159A4',
  retrieved: '2026-11-26',
};

const BURLINGTON_RINKS = [
  rink({
    city: 'Burlington',
    slug: 'rotary-centennial-pond',
    name: 'Burlington Rotary Centennial Pond',
    address: '1340 Lakeshore Road',
    q: '1340 Lakeshore Road, Burlington, Ontario',
    source: BURLINGTON_POND,
    sources: [BURLINGTON_POND, BURLINGTON_SKATING],
    cost: 'free',
    pickup: false,
    skate_rental: true,
    phone: '905-335-7738 ext. 8587',
    hours_note: 'Winter, daily 10 am–10 pm, weather permitting. Resurfaced 12:30, 2:30, 5:30 and 8:30 pm for half an hour.',
    notes: 'A 10,000 sq ft water feature next to Discovery Landing, skated in winter. Free, no reservation. No hockey nets, sticks or pucks; no figure moves or backwards skating. Free skate lending (first come, first served). The phone line gives ice conditions.',
  }),
];

// Richmond Hill. The Outdoor Skating page read 2026-11-26 was still the
// 2025-26 season, every site closed. Hockey and shinny are not permitted on
// the trail or the Bayview Hill rink; both are free and resurfaced by Zamboni.
const RICHMOND_HILL = {
  name: 'City of Richmond Hill — Outdoor Skating',
  url: 'https://www.richmondhill.ca/en/things-to-do/Outdoor-Skating.aspx',
  retrieved: '2026-11-26',
};

const RICHMOND_HILL_RINKS = [
  rink({
    city: 'Richmond Hill',
    slug: 'richmond-green-skate-trail',
    name: 'Richmond Green Skate Trail',
    address: '1300 Elgin Mills Road East',
    q: 'Richmond Green Sports Centre, Richmond Hill, Ontario',
    source: RICHMOND_HILL,
    cost: 'free',
    boards: 'none',
    pickup: false,
    lights: true,
    skate_rental: false,
    hours_note: '10 am–10 pm daily, weather permitting.',
    notes: 'A 250 m (820 ft) looped skate trail next to Tom Graham Arena, lit for evening skating. Free, no registration, unsupervised. No hockey or shinny. Helmets mandatory for children 5 and under.',
  }),
  rink({
    city: 'Richmond Hill',
    slug: 'bayview-hill',
    name: 'Bayview Hill Skating Rink',
    address: '114 Spadina Road',
    q: 'Bayview Hill Community Centre, Richmond Hill, Ontario',
    source: RICHMOND_HILL,
    cost: 'free',
    pickup: false,
    skate_rental: false,
    hours_note: '10 am–10 pm daily, weather permitting.',
    notes: 'Outside Bayview Hill Community Centre. Free, no registration, unsupervised. No hockey or shinny.',
  }),
  rink({
    city: 'Richmond Hill',
    slug: 'mill-pond',
    name: 'Mill Pond',
    address: 'Mill Street and Trench Street',
    q: 'Mill Pond Park, Richmond Hill, Ontario',
    source: RICHMOND_HILL,
    kind: 'pond',
    hours_note: 'Winter, weather permitting.',
    notes: 'Natural pond ice monitored by the city, one of only two natural waters it monitors. Free parking on Mill Street across from the pond.',
  }),
  rink({
    city: 'Richmond Hill',
    slug: 'lake-wilcox',
    name: 'Lake Wilcox Rink',
    q: 'Lake Wilcox Park, Richmond Hill, Ontario',
    source: RICHMOND_HILL,
    kind: 'lake',
    hours_note: 'Winter, weather permitting.',
    notes: 'A city-run natural ice rink in front of the Richmond Hill Canoe Club at the north end of Lake Wilcox Park. The city does not monitor the rest of the lake. Nearest parking is the north lot off Olde Bayview Avenue.',
  }),
];

// Barrie. Eight city rinks on barrie.ca/rinks, each with its own page: two
// artificial (chiller) rinks, six natural ones. Plus twelve volunteer rinks
// with signed agreements for 2025/26, the newest list posted on 2026-11-26;
// they "may open, weather permitting" and are not guaranteed.
const BARRIE = {
  name: 'City of Barrie — Outdoor Rinks',
  url: 'https://www.barrie.ca/rinks',
  retrieved: '2026-11-26',
};
const BARRIE_PAGE = 'https://www.barrie.ca/community-recreation-environment/sports-fields-courts-rinks/';
const barrieSrc = (slug, title) => ({ name: `City of Barrie — ${title}`, url: `${BARRIE_PAGE}${slug}`, retrieved: '2026-11-26' });

const bnat = (title, slug, park, address, extra = {}) =>
  rink({
    city: 'Barrie',
    name: title,
    slug: slugify(park),
    address,
    q: parkQ(park, 'Barrie'),
    source: barrieSrc(slug, title),
    sources: [barrieSrc(slug, title), BARRIE],
    kind: 'flooded',
    hours_note: 'Weather dependent. City staff plow and flood Monday–Friday, 7:30 am–4 pm.',
    notes: 'Natural outdoor rink, no refrigeration; relies on steady cold. Maintained by city staff.',
    ...extra,
  });

const bvol = (park, address, q) =>
  rink({
    city: 'Barrie',
    name: `${park} Rink`,
    slug: slugify(park),
    address,
    q: q ?? parkQ(park, 'Barrie'),
    source: BARRIE,
    maintainer: 'volunteer',
    hours_note: 'May open, weather permitting. Not guaranteed to operate.',
    notes: 'Volunteer-maintained rink under a signed agreement with the city (2025/26 list). Condition varies with weather, terrain and volunteers.',
  });

const BARRIE_RINKS = [
  rink({
    city: 'Barrie',
    slug: 'circle-at-the-centre',
    name: 'Circle at the Centre Ice Rink',
    address: '70 Collier Street',
    q: 'Barrie City Hall, Barrie, Ontario',
    source: barrieSrc('circle-centre-ice-rink', 'Circle at the Centre Ice Rink'),
    sources: [barrieSrc('circle-centre-ice-rink', 'Circle at the Centre Ice Rink'), BARRIE],
    kind: 'refrigerated',
    pickup: false,
    restrooms: true,
    skate_rental: true,
    hours_note: '10 am–10 pm daily, weather permitting; cleared by staff each morning.',
    notes: 'Artificial (chiller) rink at City Hall, maintained by city staff. Pleasure skating only, no hockey. Parking and washrooms; no change rooms. Skate rental CA$15 adult / CA$10 child for two hours; sharpening CA$10.',
  }),
  rink({
    city: 'Barrie',
    slug: 'will-dwyer-park',
    name: 'Will Dwyer Park Community Ice Rink',
    address: '95 Lakeshore Drive',
    q: '95 Lakeshore Drive, Barrie, Ontario',
    source: barrieSrc('will-dwyer-park-community-ice-rink', 'Will Dwyer Park Community Ice Rink'),
    sources: [barrieSrc('will-dwyer-park-community-ice-rink', 'Will Dwyer Park Community Ice Rink'), BARRIE],
    kind: 'refrigerated',
    pickup: true,
    restrooms: true,
    hours_note: 'Open for hockey 10 am–10 pm daily, weather permitting; cleared by staff each morning.',
    notes: 'Artificial (chiller) rink for shinny hockey only; a basketball court in summer. No staff on site, so shovels are left for users. Heated washrooms in the Centennial Park building.',
  }),
  bnat('Ferndale Park Ice Rink', 'ferndale-park-ice-rink', 'Ferndale Park', '150 Ferndale Drive South'),
  rink({
    city: 'Barrie',
    slug: 'heritage-park-pond',
    name: 'Heritage Park Pond Rink',
    address: '5 Simcoe Street',
    q: 'Heritage Park, Barrie, Ontario',
    source: barrieSrc('heritage-park-pond-rink', 'Heritage Park Pond Rink'),
    sources: [barrieSrc('heritage-park-pond-rink', 'Heritage Park Pond Rink'), BARRIE],
    kind: 'natural',
    pickup: false,
    hours_note: 'Hours depend on the weather and change without notice.',
    notes: 'Natural rink at Heritage Park, maintained by Parks and Forestry Operations. Pleasure skating only, no hockey. Parking on site.',
  }),
  bnat('Holly Community Park Ice Rink', 'holly-community-park-ice-rink', 'Holly Community Park', '207 Emms Drive', { q: '207 Emms Drive, Barrie, Ontario' }),
  bnat('Lampman Lane Park Ice Rink', 'lampman-lane-park-ice-rink', 'Lampman Lane Park', '59 Lampman Lane', { q: '59 Lampman Lane, Barrie, Ontario' }),
  bnat('Redpath Park Ice Rink', 'redpath-park-ice-rink', 'Redpath Park', '70 Carlton Road', {
    size_ft: { length: 164, width: 49 },
    notes: 'Natural outdoor rink, 50 m by 15 m, no refrigeration; relies on steady cold. Maintained by city Parks staff.',
  }),
  bnat('Shear Park Ice Rink', 'shear-park-ice-rink', 'Shear Park', '21 Holgate Street', { q: '21 Holgate Street, Barrie, Ontario' }),
  bvol('Bayshore Park', '296 Pine Drive', "296 Pine Drive, Barrie, Ontario"),
  bvol('Bear Creek Park', '25 Bear Creek Drive'),
  bvol('Coronation Park', '38 Coronation Parkway'),
  bvol('Dunsmore Park', '165 Dunsmore Lane'),
  bvol('Greenfield Park', '11 Greenfield Avenue'),
  bvol('Loyalist Park', '40 Loyalist Court', "40 Loyalist Court, Barrie, Ontario"),
  bvol('Queen’s Park', '55 Ross Street', "55 Ross Street, Barrie, Ontario"),
  bvol('Sandringham Park', '101 Sandringham Drive'),
  bvol('Shalom Park', '50 Shalom Way'),
  bvol('Stollar Park', '245 Livingstone Street East'),
  bvol('Tollendale Woods Park', '40 Royal Oak Drive', "40 Royal Oak Drive, Barrie, Ontario"),
  bvol('Veteran’s Woods Park', '411 Veteran’s Drive', 'Veterans Woods Park, Barrie, Ontario'),
];

// Kingston. The Outdoor Rinks Map and Status page carries its list in an
// embedded city map (layer "City of Kingston Outdoor Rinks", last edited
// 2026-03-21); names, addresses, hours and facilities come from it. The
// Arenas and Rinks page says the ice is built up over cold days and flooded,
// except at Springer Market Square, which is refrigerated. Community rinks are
// run by volunteers on city land, and the city puts up their boards.
const KINGSTON_MAP = {
  name: 'City of Kingston — Outdoor Rinks Map and Status',
  url: 'https://www.cityofkingston.ca/activities-and-recreation/facilities/arenas-and-rinks/outdoor-rinks-map-and-status/',
  retrieved: '2026-11-26',
};
const KINGSTON_ARENAS = {
  name: 'City of Kingston — Arenas and Rinks',
  url: 'https://www.cityofkingston.ca/activities-and-recreation/facilities/arenas-and-rinks/',
  retrieved: '2026-11-26',
};
const KINGSTON_SQUARE = {
  name: 'City of Kingston — Skating in the Square',
  url: 'https://www.cityofkingston.ca/activities-and-recreation/skating/skating-in-the-square/',
  retrieved: '2026-11-26',
};

const kgBase = (name) => name.replace(/ (Community )?Outdoor Rink$/, '');
const kg = (name, address, { staffed, community, park } = {}) =>
  rink({
    city: 'Kingston',
    name,
    slug: slugify(kgBase(name)),
    address,
    q: parkQ(park ?? kgBase(name), 'Kingston'),
    source: KINGSTON_MAP,
    sources: [KINGSTON_MAP, KINGSTON_ARENAS],
    ...(community ? { maintainer: 'volunteer' } : { kind: 'flooded' }),
    restrooms: Boolean(staffed),
    hours_note: '7 am–9 pm in season. No set opening date; depends on a run of very cold days.',
    notes: community
      ? 'A community rink on city land run by volunteers, who prepare and keep the ice; the city puts up the boards. No change room or washroom.'
      : staffed
        ? 'City-operated and staffed, with a change room and washroom.'
        : 'City-operated, unstaffed; no change room or washroom.',
  });

const KINGSTON_RINKS = [
  rink({
    city: 'Kingston',
    slug: 'springer-market-square',
    name: 'Springer Market Square Rink',
    address: 'King St East (City Hall)',
    q: 'Springer Market Square, Kingston, Ontario',
    source: KINGSTON_SQUARE,
    sources: [KINGSTON_SQUARE, KINGSTON_ARENAS, KINGSTON_MAP],
    kind: 'refrigerated',
    cost: 'free',
    restrooms: true,
    hours_note: 'Daily 8 am–10 pm in season; opens earlier than the other rinks because it is refrigerated.',
    notes: 'Free skating at City Hall, monitored by arena operators. Accessible washrooms in the lower Market Wing of City Hall; the rink page says there are no changing rooms.',
  }),
  kg('Polson Park Outdoor Rink', '153 Robert Wallace Dr', { staffed: true }),
  kg('Woodbine Park Outdoor Rink', '1180 Woodbine Rd', { staffed: true }),
  kg('McBurney Park Outdoor Rink', '151 Ordnance St', { staffed: true }),
  kg('Victoria Park Outdoor Rink', '487 Brock St', { staffed: true }),
  kg('City Park Outdoor Rink', '33 Bagot St', { staffed: true }),
  kg('Cataraqui Woods Park Outdoor Rink', '805 Cataraqui Woods Dr'),
  kg('O’Connor Park Outdoor Rink', '268 Old Quarry Rd'),
  kg('Shannon’s Corners Park Outdoor Rink', '2400 Perth Rd', { park: '2400 Perth Road' }),
  kg('Henderson Park Outdoor Rink', '800 Henderson Dr'),
  kg('Third Avenue Park Outdoor Rink', '131 Third Ave'),
  kg('Markers Acres Park Outdoor Rink', '201 Conacher Dr'),
  kg('Kingston East Community Centre Outdoor Rink', '779 Grenadier Dr.', { park: 'Kingston East Community Centre' }),
  kg('Hemlock Downs Park Outdoor Rink', '550 Aragon Rd', { community: true, park: '550 Aragon Road' }),
  kg('Molly McGlynn Park Outdoor Rink', '300 Rose Abbey Dr', { community: true }),
  kg('Pierson Community Outdoor Rink', '1630 Joyceville Rd', { community: true, park: '1630 Joyceville Road' }),
  kg('John Brewer Community Outdoor Rink', '3513 Brewers Mills Rd', { community: true, park: '3513 Brewers Mills Road' }),
];

// ---------------------------------------------------------------------------
// Greater Sudbury. The Neighbourhood Rinks page lists every volunteer rink by
// community with its fieldhouse hours, and says the city's outdoor rinks are
// natural surfaces with no refrigeration, flooded by volunteers from mid to
// late December: 'flooded'. Most entries give a street, not a house number, so
// the queries ask for the park by name. The page gives no price and does not
// say which rinks have boards. Plus the city's skating oval and the Ramsey Lake
// path, each with a page of its own. Every page read 2026-11-26 still showed
// last season closed.
const SUDBURY_READ = '2026-11-26';
const SUDBURY_HOODS = {
  name: 'City of Greater Sudbury — Neighbourhood Rinks',
  url: 'https://www.greatersudbury.ca/play/recreational-facilities/outdoor-rinks/neighbourhood-rinks/',
  retrieved: SUDBURY_READ,
};
const SUDBURY_OVAL = {
  name: 'City of Greater Sudbury — Queen’s Athletic Skating Oval',
  url: 'https://www.greatersudbury.ca/play/recreational-facilities/outdoor-rinks/queens-athletic-skating-oval/',
  retrieved: SUDBURY_READ,
};
const SUDBURY_PATH = {
  name: 'City of Greater Sudbury — Ramsey Lake Skating Path',
  url: 'https://www.greatersudbury.ca/play/recreational-facilities/outdoor-rinks/ramsey-lake-skating-path/',
  retrieved: SUDBURY_READ,
};
const MWF = 'Ice open any time once ready. Fieldhouse or warming trailer Mon, Wed, Fri 5–9 pm and Sat–Sun noon–6 pm.';
const TTF = 'Ice open any time once ready. Fieldhouse or warming trailer Tue, Thu, Fri 5–9 pm and Sat–Sun noon–6 pm.';

/** One neighbourhood rink. `where` is what the city wrote, for the notes. */
const sud = (name, community, q, hours, { where, slug, address, rawQ, park } = {}) =>
  rink({
    city: 'Greater Sudbury',
    slug: slug ?? slugify(name),
    name: `${name} Outdoor Rink`,
    ...(address ? { address } : {}),
    q: rawQ ?? `${q}, Greater Sudbury, Ontario`,
    source: SUDBURY_HOODS,
    kind: 'flooded',
    maintainer: 'volunteer',
    hours_note: hours,
    ...(park ? { _park: park } : {}),
    notes: `A neighbourhood rink in ${community}${where ? `, ${where}` : ''}, flooded and kept by volunteers on a natural (unrefrigerated) base. Opens once there is about 2 in (5 cm) of ice, usually late December, and lasts to early or mid March.`,
  });

const SUDBURY_RINKS = [
  rink({
    city: 'Greater Sudbury',
    slug: 'queens-athletic-skating-oval',
    name: 'Queen’s Athletic Skating Oval',
    address: '30 Cypress Street',
    q: "Queen's Athletic Field, Greater Sudbury, Ontario",
    source: SUDBURY_OVAL,
    kind: 'flooded',
    pickup: false,
    stick_and_puck: false,
    hours_note: 'Mon–Fri 4–10 pm, Sat–Sun noon–10 pm; hours change with the temperature.',
    season: { opens: '12-15', closes: '03-15' },
    notes: 'A skating oval built on the granular track with a Zamboni once it stays below −5 °C; historically opens mid-December to early January and closes in March. No hockey, ringette or shinny. Parking is limited; GOVA routes 25 and 104 stop nearby.',
  }),
  rink({
    city: 'Greater Sudbury',
    slug: 'ramsey-lake-skating-path',
    name: 'Ramsey Lake Skating Path',
    address: 'Elizabeth Street and McNaughton Terrace',
    q: 'Ramsey Lake Skating Path, Sudbury',
    source: SUDBURY_PATH,
    kind: 'lake',
    boards: 'none',
    pickup: false,
    stick_and_puck: false,
    hours_note: 'Mon–Fri 4–8 pm, Sat noon–8 pm, Sun noon–6 pm, with the Ramsey Lake Skate Patrol on duty.',
    notes: 'About 1.5 km (4,900 ft) of plowed and flooded lake ice from the Sudbury Canoe Club to Science North, with an extension to the Northern Water Sports Centre. Opens only once the ice is 18–24 in thick, historically mid-January to early February. Skating only: no hockey, ringette or shinny.',
  }),
  sud('Lionel E. Lalonde Centre', 'Azilda', 'Lionel E. Lalonde Centre, Azilda', MWF, { park: 'The Lionel E. Lalonde Centre is not in OpenStreetMap by name, and the city gives no address.' }),
  sud('Club Road', 'Beaver Lake', 'Club Road, Beaver Lake', MWF, { park: 'The city gives only Club Road; no park by that name is in OpenStreetMap, and a road midpoint is not a rink.', where: 'on Club Road' }),
  sud('Valley East Kin Park', 'Blezard Valley', 'Valley East Kin Park, Blezard Valley', MWF, { park: 'Valley East Kin Park is not in OpenStreetMap by name; the city gives only Langdon Street.', where: 'on Langdon Street' }),
  sud('Capreol', 'Capreol', 'Capreol Arena, Capreol', MWF, { park: 'The rink is by the ball field off Meehan Street, which is not in OpenStreetMap by name; the Capreol Arena is a different spot on Coulson Street.', where: 'by the ball field off Meehan Street' }),
  sud('Coté Park', 'Chelmsford', '215 Edward Street, Chelmsford', TTF, { rawQ: 'Coté Park, Chelmsford', slug: 'cote-park', address: '215 Edward St.', where: 'behind the arena' }),
  sud('Coniston', 'Coniston', 'Coniston Arena, Coniston', MWF, { rawQ: 'Coniston Arena', where: 'by the arena on Government Road' }),
  sud('Diorite', 'Copper Cliff', 'Diorite Street, Copper Cliff', TTF, { rawQ: 'Diorite Playground, Copper Cliff', where: 'on Diorite Street' }),
  sud('Antwerp', 'Donovan', 'Antwerp Street, Sudbury', MWF, { rawQ: 'Antwerp Playground, Sudbury', where: 'on Antwerp Street' }),
  sud('Elm West', 'Donovan', 'Elm West Playground, Sudbury', TTF, { rawQ: 'Elm West Park, Sudbury', where: 'on White Avenue' }),
  sud('Dowling Leisure Centre', 'Dowling', 'Dowling Leisure Centre, Dowling', MWF),
  sud('Falconbridge', 'Falconbridge', 'Falconbridge Community Centre, Falconbridge', MWF, { park: 'The Falconbridge community centre is not in OpenStreetMap by name, and the city gives only Edison Street.', where: 'behind the community centre off Edison Street' }),
  rink({
    city: 'Greater Sudbury',
    slug: 'oconnor',
    name: 'O’Connor Outdoor Rink',
    q: "O'Connor Park, Sudbury, Greater Sudbury, Ontario",
    source: SUDBURY_HOODS,
    kind: 'flooded',
    maintainer: 'volunteer',
    notes: 'A neighbourhood rink in the Flour Mill, on Dell Street, flooded and kept by volunteers on a natural (unrefrigerated) base. The city lists no hours; ask parks.recreation@greatersudbury.ca.',
  }),
  sud('Claude Charbonneau', 'the Flour Mill', '600 Percy Street, Sudbury', MWF, { park: '600 Percy Street does not geocode, and the playground is not in OpenStreetMap by name.', address: '600 Percy St.' }),
  sud('Ryan Heights', 'the Flour Mill', 'Ryan Heights, Sudbury', 'Ice open any time once ready. Fieldhouse or warming trailer Tue, Thu, Fri 6–9 pm and Sat–Sun noon–6 pm.', { park: 'The city gives only the street Ryan Heights; no park is mapped there, and a street midpoint is not a rink.', where: 'on Ryan Heights' }),
  sud('Central Lane', 'Garson', 'Central Lane, Garson', MWF, { park: 'The city gives only Central Lane; no park by that name is in OpenStreetMap, and a street midpoint is not a rink.', where: 'on Central Lane' }),
  sud('Old Skead Road Community Centre', 'Garson', 'Gordon Street, Garson', TTF, { park: 'The Old Skead Road community centre is not in OpenStreetMap by name and the city gives only Gordon Street. A Gordon Street Playground is mapped in Garson, but nothing ties it to this rink.', slug: 'old-skead-road-cc', where: 'on Gordon Street' }),
  sud('Matson', 'Garson', 'Matson Road, Garson', TTF, { rawQ: 'Matson Playground, Garson', where: 'on Matson Road' }),
  sud('Penman', 'Garson', 'Penman Avenue, Garson', TTF, { rawQ: 'Penman Park, Garson', where: 'on Penman Avenue' }),
  sud('Delki Dozzi', 'Gatchell', 'Delki Dozzi Playground, Sudbury', MWF, { rawQ: 'Delki Dozzi Park, Sudbury', where: 'at the end of Mary Street' }),
  sud('Elmview', 'Hanmer', 'Elmview Playground, Hanmer', MWF),
  sud('Farmdale', 'Hanmer', 'Farmdale Playground, Hanmer', MWF),
  sud('Theresa', 'Hanmer', 'Theresa Playground, Hanmer', TTF, { park: 'No Theresa playground or park is in OpenStreetMap, and the city gives no street.' }),
  sud('Valley Acres', 'Hanmer', 'Valley Acres Playground, Hanmer', TTF, { rawQ: 'Valley Acres Playground, Ontario' }),
  sud('Levack', 'Levack', 'First Avenue South, Levack', MWF, { park: 'The city gives only First Avenue S.; no Levack rink or playground is in OpenStreetMap, and a street midpoint is not a rink.', where: 'on First Avenue S.' }),
  sud('Black Lake Playground', 'Lively', 'Black Lake Playground, Lively', MWF, { park: 'Black Lake Playground is not in OpenStreetMap by name; the city gives only Glen Avenue.', where: 'on Glen Avenue' }),
  sud('Sixth Avenue', 'Lively', 'Sixth Avenue, Lively', TTF, { park: 'The city gives only Sixth Avenue; no rink or playground there is in OpenStreetMap, and a street midpoint is not a rink.' }),
  sud('Kinsmen Sports Complex', 'Lively', 'Kinsmen Sports Complex, Lively', MWF, { park: 'The Kinsmen Sports Complex is not in OpenStreetMap by name; the only hit is the whole of Mikkola Road.', where: 'on Mikkola Road' }),
  sud('Carmichael', 'Minnow Lake', 'Carmichael Arena, Sudbury', MWF, { rawQ: 'Carmichael Community Centre, Sudbury', where: 'on Bellevue Avenue' }),
  sud('East End', 'Minnow Lake', 'Rheal Street, Sudbury', MWF, { rawQ: 'East End Playground, Sudbury', where: 'on Rheal Street' }),
  sud('Eyre', 'Minnow Lake', 'Eyre Playground, Sudbury', TTF, { where: 'on Ferndale Avenue' }),
  sud('Lonsdale', 'Minnow Lake', 'Lonsdale Avenue, Sudbury', MWF, { rawQ: 'Lonsdale Playground, Sudbury', where: 'on Lonsdale Avenue' }),
  sud('Morel Playground', 'Minnow Lake', 'Morel Playground, Sudbury', TTF, { rawQ: 'Adamsdale Playground, Sudbury', where: 'on Second Avenue (formerly Adamsdale)' }),
  sud('Cedar Park', 'New Sudbury', 'Cedar Park, Sudbury', MWF, { where: 'on Normandy Court' }),
  sud('Don Lita', 'New Sudbury', 'Don Lita Playground, Sudbury', MWF, { where: 'on Brookfield Avenue' }),
  sud('Downe', 'New Sudbury', 'Leon XIII, Gemmell Street, Sudbury', TTF, { rawQ: 'Downe Playground, Sudbury', where: 'at Leon XIII School on Gemmell Street' }),
  sud('Lebel Tot Lot', 'New Sudbury', 'San Francisco Street, Sudbury', TTF, { rawQ: 'Lebel Playground, Sudbury', where: 'on San Francisco Street' }),
  sud('McLean', 'New Sudbury', 'McLean Playground, Sudbury', TTF, { where: 'on McLean Street' }),
  sud('Ridgecrest', 'New Sudbury', 'Ridgecrest Playground, Sudbury', TTF, { where: 'on Roy Avenue' }),
  sud('Rosemarie', 'New Sudbury', 'Rosemarie Playground, Sudbury', MWF, { where: 'on Montfort Street' }),
  sud('Westmount', 'New Sudbury', 'Kipling Court, Sudbury', TTF, { rawQ: 'Westmount Park, Sudbury', where: 'off Kipling Court' }),
  sud('Oja Sports Complex', 'Naughton', 'Phil Street, Naughton', MWF, { park: 'The Oja Sports Complex is not in OpenStreetMap by name; the city gives only Phil Street.', where: 'on Phil Street' }),
  sud('V.L.A. Playground', 'Naughton', "O'Neil Street, Naughton", TTF, { park: 'The V.L.A. Playground is not in OpenStreetMap by name, and O’Neil Street does not geocode.', slug: 'vla-playground', where: 'on O’Neil Street' }),
  sud('Russel Beaudry', 'Onaping', 'Juniper Avenue, Onaping', TTF, { park: 'The Russel Beaudry park is not in OpenStreetMap by name, and Juniper Avenue does not geocode.', where: 'on Juniper Avenue' }),
  sud('Poupore East', 'Skead and area', 'Poupore Road, Greater Sudbury', MWF, { park: 'The city gives no street. Poupore East is not in OpenStreetMap; the nearest name match is Old Poupore Mine Road, which is not the rink.' }),
  sud('Algonquin', 'the South End', 'Algonquin Road, Sudbury', MWF, { park: 'The city gives only Algonquin Road, a long road; no Algonquin playground is in OpenStreetMap.', where: 'on Algonquin Road' }),
  sud('Lo-Ellen', 'the South End', 'Lo-Ellen Park Secondary School, Sudbury', MWF, { where: 'at Lo-Ellen Park Secondary School on Loach’s Road' }),
  sud('Long Lake', 'the South End', 'Long Lake Public School, Sudbury', TTF, { park: 'No Long Lake playground or school is in OpenStreetMap by name; the city gives only Long Lake Road.', where: 'on Long Lake Road' }),
  sud('McFarlane Lake', 'the South End', 'McFarlane Lake Playground, Sudbury', TTF, { park: 'The McFarlane Lake playground is not in OpenStreetMap by name; the city gives only Pioneer Road, a long road.', where: 'on Pioneer Road' }),
  sud('Riverdale', 'the South End', 'Riverdale Playground, Sudbury', TTF, { park: 'The Riverdale playground is not in OpenStreetMap by name; the city gives only York Street.', where: 'on York Street' }),
  sud('Robinson', 'the South End', 'Cranbrook Crescent, Sudbury', MWF, { rawQ: 'Robinson Playground, Sudbury', where: 'on Cranbrook Crescent' }),
  sud('Carol Richard', 'Val Caron', 'Carol Richard Park, Val Caron', TTF, { where: 'on George Street' }),
  sud('Sunnyside', 'Val Caron', 'Sunnyside Playground, Val Caron', TTF, { where: 'on Maple Street' }),
  sud('Wahnapitae Community Centre', 'Wahnapitae', 'Wahnapitae Community Centre, Wahnapitae', TTF),
  sud('Den-Lou Playground', 'Whitefish', 'Den-Lou Road, Whitefish', MWF, { park: 'Den-Lou Playground is not in OpenStreetMap by name, and Den-Lou Road does not geocode.', where: 'on Den-Lou Road' }),
  sud('Penage Road Community Centre', 'Whitefish', 'Penage Road Community Centre, Whitefish', TTF, { park: 'The Penage Road community centre is not in OpenStreetMap by name, and the city gives no address.' }),
  sud('Whitefish Playground', 'Whitefish', 'Paul Street, Whitefish', TTF, { park: 'Whitefish Playground is not in OpenStreetMap by name; the city gives only Paul Street.', where: 'on Paul Street' }),
];

// ---------------------------------------------------------------------------
// Thunder Bay. The Arenas and Outdoor Skating page lists every site in four
// panels: boarded and parks-supervised, boarded and community-supervised,
// boarded and unsupervised, unboarded. It counts each site's "boarded" rinks
// and "pond", the unboarded sheet beside them; a site with both is two records.
// The page never says how the ice is made, so kind is 'unknown'. Rinks are
// "typically open from mid-December through mid-March".
const THUNDER_BAY = {
  name: 'City of Thunder Bay — Arenas and Outdoor Skating',
  url: 'https://www.thunderbay.ca/recreation/arenas-and-outdoor-skating/',
  retrieved: '2026-11-26',
};
const TB_SEASON = 'Weather dependent; typically mid-December to mid-March, and rinks may close without notice.';
const TB_SUPERVISION = {
  parks: 'Supervised by city parks staff.',
  community: 'Supervised by the community centre.',
  none: 'Unsupervised.',
};

/** A site's boarded sheets, and its unboarded "pond" if it has one. */
function tb(name, address, boarded, { pond, supervision = 'none', q, park } = {}) {
  const base = {
    city: 'Thunder Bay',
    address,
    q: q ?? `${address}, Thunder Bay, Ontario`,
    source: THUNDER_BAY,
    hours_note: TB_SEASON,
    ...(park ? { _park: park } : {}),
  };
  const out = [];
  if (boarded) {
    out.push(
      rink({
        ...base,
        slug: slugify(name),
        name: `${name} Rink`,
        sheets: boarded,
        boards: 'full',
        notes: `${boarded === 1 ? 'A boarded rink' : `${boarded} boarded rinks`}. ${TB_SUPERVISION[supervision]}${pond ? ' There is also an unboarded skating pond on the site.' : ''}`,
      }),
    );
  }
  if (pond) {
    out.push(
      rink({
        ...base,
        slug: `${slugify(name)}-pond`,
        name: `${name} Skating Pond`,
        boards: 'none',
        notes: `The unboarded sheet the city calls a pond${boarded ? ', beside the boarded rink' : ''}. ${TB_SUPERVISION[supervision]}`,
      }),
    );
  }
  return out;
}

const THUNDER_BAY_RINKS = [
  rink({
    city: 'Thunder Bay',
    slug: 'prince-arthurs-landing',
    name: 'Prince Arthur’s Landing Ice Rink',
    address: '2201 Sleeping Giant Parkway',
    q: 'Marina Park, Thunder Bay',
    source: THUNDER_BAY,
    boards: 'none',
    pickup: false,
    stick_and_puck: false,
    skate_rental: false,
    phone: '807-684-2080',
    season: { opens: '12-01', closes: '03-31' },
    hours_note: 'Daily noon–9 pm, Dec. 1 to Mar. 31 pending seasonal temperatures.',
    notes: 'Waterfront rink next to the Water Garden Pavilion. Free skating aids for beginners, first come first served; no skate rental or sharpening. No hockey sticks, pucks, toboggans or strollers on the ice; sledges welcome.',
  }),
  rink({
    city: 'Thunder Bay',
    slug: 'vickers-park-skating-trail',
    name: 'Vickers Park Skating Trail',
    q: 'Vickers Park, Thunder Bay, Ontario',
    source: THUNDER_BAY,
    boards: 'none',
    _park: 'Vickers Park is not in OpenStreetMap by name, and the city gives no address.',
    hours_note: TB_SEASON,
    notes: 'An unsupervised 500 m (1,640 ft) skating loop near the front of the park.',
  }),
  ...tb('Brent Park', '173 Balsam St', 1, { pond: true, supervision: 'parks' }),
  ...tb('Carrick Park', '88 Marlborough Rd', 2, { park: 'Carrick Park is not in OpenStreetMap by name, and 88 Marlborough Rd does not geocode.', supervision: 'parks' }),
  ...tb('James Street Playfield', '609 James St', 2, { park: 'Not in OpenStreetMap by name, and 609 James St comes back as the whole street.', pond: true, supervision: 'parks' }),
  ...tb('North End Community Centre', '954 Huron Ave', 2, { park: 'Not in OpenStreetMap by name, and 954 Huron Ave comes back as the whole street.', pond: true, supervision: 'parks' }),
  ...tb('Tarbutt Park', '1115 Tarbutt St', 1, { park: 'Not in OpenStreetMap by name, and 1115 Tarbutt St comes back as the whole street.', pond: true, supervision: 'parks' }),
  ...tb('Wayland Park', '117 Euclid Ave', 1, { park: 'Not in OpenStreetMap by name, and 117 Euclid Ave comes back as the whole street.', pond: true, supervision: 'parks' }),
  ...tb('West End Park', '120 Clarkson Ave', 2, { park: 'West End Park is not in OpenStreetMap by name, and 120 Clarkson Ave does not geocode.', supervision: 'parks' }),
  ...tb('West Thunder Community Centre', '915 Edward St', 2, { pond: true, supervision: 'parks' }),
  ...tb('Castlegreen Community Centre', '213 Castlegreen Dr', 1, { park: 'Not in OpenStreetMap by name, and 213 Castlegreen Dr comes back as the whole street.', supervision: 'community' }),
  ...tb('Oliver Road Community Centre', '563 Oliver Rd', 1, { supervision: 'community' }),
  ...tb('North McIntyre Community Centre', '2051 Government Rd', 1, { pond: true, supervision: 'community' }),
  ...tb('South Neebing Community Centre', '1841 Mountain Rd', 1, { supervision: 'community' }),
  ...tb('Vickers Heights Community Centre', '1695 Broadway Ave', 1, { pond: true, supervision: 'community' }),
  ...tb('West Arthur Community Centre', '1941 Arthur St W', 1, { supervision: 'community' }),
  ...tb('County Park', '198 County Boulevard', 1),
  ...tb('Dease Park', 'Vickers St N and Dease St', 1, { park: 'Dease Park is not in OpenStreetMap by name; the city gives only a corner.', q: 'Dease Park, Thunder Bay, Ontario' }),
  ...tb('Frank Charry Park', '901 Pacific Ave', 1, { pond: true }),
  ...tb('John Jumbo Community Centre', '330 Toivo St', 1, { park: 'Not in OpenStreetMap by name, and 330 Toivo St comes back as the whole street.' }),
  ...tb('John Kusznier Park', '225 Fitzgerald Street', 1),
  ...tb('Minnesota Park', '320 Minnesota Street', 1, { q: 'Minnesota Park, Thunder Bay', pond: true }),
  ...tb('North Neebing Park', '2145 Rosslyn Rd', 1),
  ...tb('Parkdale Park', 'Porcupine Blvd east of Caribou Cres', 1, { park: 'Parkdale Park is not in OpenStreetMap by name; the city gives only a stretch of Porcupine Blvd.', q: 'Parkdale Park, Thunder Bay, Ontario' }),
  ...tb('River Terrace Park', '374 Riviera Dr', 1, { q: 'River Terrace Park, Thunder Bay' }),
  ...tb('Stanley Park', '3255 Wilroy Ave', 1),
  ...tb('Volunteer Pool', '180 Martha St', 1),
  ...tb('Waddington Park', '425 Grenville Ave', 1, { q: 'Waddington Park, Thunder Bay', pond: true }),
  ...tb('Friendship Gardens West Pond', 'Legion Track Drive', 0, { pond: true, q: 'Friendship Gardens, Thunder Bay, Ontario' }),
  ...tb('Green Acres Park', '415 Leland Ave', 0, { pond: true }),
  ...tb('Thornloe Park', 'Thornloe Drive at Laurentian Drive', 0, { pond: true, q: 'Thornloe Park, Thunder Bay, Ontario' }),
];

// ---------------------------------------------------------------------------
// Sault Ste. Marie. The Outdoor Skating Rinks page (read 2026-11-26, still
// "closed for the season") lists six city sites; the city's January 2025
// opening notice adds the speed-skating club's times. Neither says how the
// ice is made, what it costs, or which of the sites are the "boarded" ones.
const SAULT = {
  name: 'City of Sault Ste. Marie — Outdoor Skating Rinks',
  url: 'https://saultstemarie.ca/play/arenas-rinks/outdoor-skating-rinks/',
  retrieved: '2026-11-26',
};
const SAULT_NEWS = {
  name: 'City of Sault Ste. Marie — City-operated rinks, skating oval, and trail are open for the season (Jan. 10, 2025)',
  url: 'https://saultstemarie.ca/city-operated-rinks-skating-oval-and-trail-are-open-for-the-season/',
  retrieved: '2026-11-26',
};
const SSM_COMMUNITY = 'Mon–Fri 3–10 pm, Sat–Sun 10 am–10 pm, weather permitting.';
const ssm = (name, address) =>
  rink({
    city: 'Sault Ste. Marie',
    name,
    address,
    source: SAULT,
    sources: [SAULT, SAULT_NEWS],
    hours_note: SSM_COMMUNITY,
    notes: 'One of the city’s three community outdoor rinks.',
  });

const SAULT_RINKS = [
  rink({
    city: 'Sault Ste. Marie',
    slug: 'downtown-plaza',
    name: 'Downtown Plaza Rink',
    address: '526 Bay Street',
    source: SAULT,
    sources: [SAULT, SAULT_NEWS],
    restrooms: true,
    hours_note: 'Mon–Fri noon–9 pm, Sat–Sun 10 am–9 pm.',
    notes: 'Public washrooms open during skating hours. A cantina runs Saturday mornings and during Hounds viewing parties.',
  }),
  rink({
    city: 'Sault Ste. Marie',
    slug: 'art-jennings-oval',
    name: 'Art Jennings Speed Skating Oval',
    address: '260 Elizabeth Street',
    source: SAULT,
    _park: 'The oval is not in OpenStreetMap by name, and 260 Elizabeth Street comes back as the whole street.',
    sources: [SAULT, SAULT_NEWS],
    hours_note: 'Mon–Fri noon–10 pm, Sat–Sun 10 am–10 pm. In 2025 it was closed Tue and Thu 6–7 pm for the speed skating club.',
    notes: 'An outdoor speed skating oval open to the public.',
  }),
  rink({
    city: 'Sault Ste. Marie',
    slug: 'clergue-park-skating-trail',
    name: 'Clergue Park Skating Trail',
    address: '10 East Street',
    q: 'Clergue Park, Sault Ste. Marie',
    source: SAULT,
    sources: [SAULT, SAULT_NEWS],
    hours_note: 'Mon–Fri noon–10 pm, Sat–Sun 10 am–10 pm.',
    notes: 'A skating trail in Clergue Park on the waterfront.',
  }),
  ssm('Esposito Rink', '36 Queen Street West'),
  ssm('Merrifield Rink', '331 Patrick Street'),
  ssm('Anna McCrea Rink', '250 Mark Street'),
];

// ---------------------------------------------------------------------------
// North Bay. The Outdoor Rinks page lists 11 rinks and the Lee Park trail with
// a lights column for each. Staff begin flooding once there is a snow base and
// about −10 °C, with volunteers helping: 'flooded'. Skating is free; the rinks
// are unsupervised and have no change rooms or washrooms. No addresses, so the
// queries ask for the park.
const NORTH_BAY = {
  name: 'City of North Bay — Outdoor Rinks',
  url: 'https://northbay.ca/our-community/sports-recreation-facilities/outdoor-rinks/',
  retrieved: '2026-11-26',
};
const nb = (name, park, extra = {}, why) =>
  rink({
    city: 'North Bay',
    name,
    q: `${park}, North Bay, Ontario`,
    source: NORTH_BAY,
    kind: 'flooded',
    cost: 'free',
    lights: true,
    restrooms: false,
    hours_note: 'Weather permitting; lights turn off automatically at 11 pm.',
    notes: 'Unsupervised. Flooded by city staff with neighbourhood volunteers; skaters are asked to help shovel. No change rooms or washrooms.',
    ...extra,
    ...(why ? { _park: why } : {}),
  });

const NORTH_BAY_RINKS = [
  nb('Circle Lake Playground Rink', 'Circle Lake Playground'),
  nb('Graniteville Playground Rink', 'Graniteville Park'),
  nb('Greenhill Playground Rink', 'Greenhill Park', {}, 'The park is not in OpenStreetMap by name, and the city page gives no address.'),
  nb('Kinette Playground Rink', 'Kinette Playground', {}, 'The park is not in OpenStreetMap by name, and the city page gives no address.'),
  nb('Caldwell-Ellam Park Rink', 'Caldwell-Ellam Park', {
    slug: 'caldwell-ellam-park',
    notes: 'Unsupervised. Flooded by city staff with neighbourhood volunteers. Teams can book ice here for CA$28.83 an hour plus HST through a facility permit request. No change rooms or washrooms.',
  }, 'The park is not in OpenStreetMap by name, and the city page gives no address.'),
  nb('West Ferris Lions Park Massey Rink', 'West Ferris Lions Park', { slug: 'west-ferris-lions-park-massey' }, 'The park is not in OpenStreetMap by name, and the city page gives no address.'),
  nb('Police Playground Rink', 'Police Playground', {}, 'The park is not in OpenStreetMap by name, and the city page gives no address.'),
  nb('Riverbend Kerr Park Rink', 'Kerr Park', {
    slug: 'riverbend-kerr-park',
    notes: 'Unsupervised. Flooded by city staff with neighbourhood volunteers. Teams can book ice here for CA$28.83 an hour plus HST through a facility permit request. No change rooms or washrooms.',
  }, 'The park is not in OpenStreetMap by name, and the city page gives no address.'),
  nb('Birchaven (Sage) Park Rink', 'Sage Park', { slug: 'birchaven-sage-park' }, 'The park is not in OpenStreetMap by name, and the city page gives no address.'),
  nb('Veronica Park Rink', 'Veronica Park', {}, 'The park is not in OpenStreetMap by name, and the city page gives no address.'),
  nb('Lee Park Pond Area', 'Lee Park', { slug: 'lee-park-pond-area', kind: 'unknown', notes: 'An unsupervised skating area at Lee Park, beside the skating trail. No change rooms or washrooms.' }),
  nb('Lee Park Skating Trail', 'Lee Park', { slug: 'lee-park-skating-trail', kind: 'unknown', boards: 'none', notes: 'An unsupervised skating trail in Lee Park. No change rooms or washrooms.' }),
];

// ---------------------------------------------------------------------------
// Timmins. The Outdoor Ice Rinks page names four rinks and the Hollinger Skate
// Path and says little else: unsupervised unless marked, open dates set by the
// weather. Nothing on how the ice is made, boards or price.
const TIMMINS = {
  name: 'City of Timmins — Outdoor Ice Rinks',
  url: 'https://www.timmins.ca/our_services/recreation_services/outdoor_facilities/outdoor_ice_rinks',
  retrieved: '2026-11-26',
};
const tim = (name, q, extra = {}) =>
  rink({
    city: 'Timmins',
    name,
    q: `${q}, Timmins, Ontario`,
    source: TIMMINS,
    hours_note: 'Open dates are set by the weather.',
    notes: 'An unsupervised city outdoor rink.',
    ...extra,
  });

const TIMMINS_RINKS = [
  tim('Leo DelVillano Park Rink', 'DelVillano Park'),
  tim('Mountjoy Arena Outdoor Rink', 'Mountjoy Arena'),
  tim('Roy Nicholson Park Rink', 'Roy Nicholson Park', { _park: 'Roy Nicholson Park is not in OpenStreetMap by name, and the city gives no address.' }),
  tim('Whitney Arena Outdoor Rink', 'Whitney Arena'),
  tim('Hollinger Skate Path', 'Hollinger Park', {
    boards: 'none',
    lights: true,
    notes: 'A lit, maintained skating loop through Hollinger Park.',
  }),
];

// ---------------------------------------------------------------------------
// Peterborough. The Outdoor Skating page (read 2026-11-26, still last season)
// covers the Quaker Foods City Square rink and the 2025-26 neighbourhood rinks,
// which volunteers "prepare, flood and maintain": 'flooded'. The City Square
// rink is free per the city's Dec. 10, 2025 release; the page says nothing of
// how its ice is made. The city does not maintain ice on the Lift Lock Canal.
const PETERBOROUGH = {
  name: 'City of Peterborough — Outdoor Skating',
  url: 'https://www.peterborough.ca/recreation-culture-social-services/arenas-and-skating/outdoor-skating/',
  retrieved: '2026-11-26',
};
const PETERBOROUGH_NEWS = {
  name: 'City of Peterborough — Free Public Skating Returns to Quaker Foods City Square (Dec. 10, 2025)',
  url: 'https://www.peterborough.ca/news/posts/free-public-skating-returns-to-quaker-foods-city-square/',
  retrieved: '2026-11-26',
};
const ptbo = (park, address, q) =>
  rink({
    city: 'Peterborough',
    name: `${park} Rink`,
    address,
    q: q ?? `${address.replace(/\.$/, '')}, Peterborough, Ontario`,
    source: PETERBOROUGH,
    kind: 'flooded',
    maintainer: 'volunteer',
    hours_note: '7 am to dusk (10 pm where lighting is approved), weather and ice permitting; start dates vary by volunteer.',
    notes: 'A neighbourhood rink prepared, flooded and kept by volunteers under the city’s program, which has run since 1965. On the 2025-26 list.',
  });

const PETERBOROUGH_RINKS = [
  rink({
    city: 'Peterborough',
    slug: 'quaker-foods-city-square',
    name: 'Quaker Foods City Square Rink',
    address: '215 Charlotte St.',
    q: 'Quaker Foods City Square, Peterborough, Ontario',
    source: PETERBOROUGH,
    sources: [PETERBOROUGH, PETERBOROUGH_NEWS],
    cost: 'free',
    restrooms: true,
    pickup: false,
    stick_and_puck: false,
    hours_note: 'Posted skating hours 10 am–10 pm daily on the rink rules; the Dec. 2025 release gave Mon–Fri 10 am–10 pm, Sat–Sun 10 am–7 pm. Weather dependent.',
    notes: 'Downtown rink east of Aylmer Street between King and Charlotte. Portable washroom on site; heated washrooms at the Peterborough Public Library. No organized hockey, sticks or pucks. Opened Dec. 13, 2025 and closed Mar. 7, 2026 last season.',
  }),
  ptbo('Centennial Park', '14 Cartier Ct.'),
  ptbo('Dixon Park', '120 Benson Ave.', 'Dixon Park, Peterborough, Ontario'),
  ptbo('Fairbairn and Poplar Park', '890 Fairbairn St.'),
  ptbo('Farmcrest Park', '2669 Farmcrest Ave.'),
  ptbo('Golfview Heights Park', '921 Whitefield Dr.'),
  ptbo('Mapleridge Park', '1929 Mapleridge Dr.'),
  { ...ptbo('Nicholls Place', '799 Nicholls St.'), _park: 'Nicholls Place is not in OpenStreetMap as a park, and 799 Nicholls St. comes back as the whole street.' },
  ptbo('Northland Park (Bathurst)', '1255 Bathurst St.'),
  ptbo('Heritage Park', '560 Settlers Ridge'),
  ptbo('Turner Park', '673 Chamberlain St.', 'Turner Park, Peterborough, Ontario'),
  ptbo('Wedgewood Park', '1535 Fairmount Blvd.'),
];

// ---------------------------------------------------------------------------
// Ajax, Niagara Falls and Brantford (read 2026-11-26). Oshawa, Whitby and
// St. Catharines have no current rink list on the operator's site; see PARTIAL
// in scripts/places.mjs.
//
// Ajax's skating page names one outdoor rink, Pat Bayly Square, and never says
// how the ice is made or what it costs: 'unknown' for both. (An older town news
// release calling it refrigerated answered 403 and was not read.)
const AJAX = {
  name: 'Town of Ajax — Public Skating & Ice Schedules',
  url: 'https://ajax.ca/explore/parks-recreation/sports-recreation/skating/',
  retrieved: '2026-11-26',
};
const AJAX_RINKS = [
  rink({
    city: 'Ajax',
    slug: 'pat-bayly-square',
    name: 'Pat Bayly Square Outdoor Rink',
    address: '55 Bayly St. W.',
    q: 'Pat Bayly Square, Ajax, Ontario',
    source: AJAX,
    pickup: false,
    restrooms: true,
    phone: '365-885-3848',
    hours_note: '9 am to 9 pm during the season; skating only in scheduled hours. Weather may cancel or delay sessions. The page read on 2026-11-26 still said the rink was closed for the 2025-26 season.',
    notes: 'Next to the Ajax Community Centre; the town asks skaters to park in its north lot (75 Centennial Rd.). Indoor washrooms and change rooms. No hockey or ringette; children 10 and under need an adult (16+) with them.',
  }),
];

// Niagara Falls. The Outdoor Rinks page lists seven "natural outdoor rinks",
// free, dawn to dusk, unsupervised and kept by volunteers who flood them with
// city water: 'flooded'. It offers "skate or play pick-up hockey" at every one.
const NIAGARA_FALLS = {
  name: 'City of Niagara Falls — Outdoor Rinks',
  url: 'https://niagarafalls.ca/recreation-culture-and-community/recreation-programs-and-facilities/arenas-and-skating/outdoor-rinks/',
  retrieved: '2026-11-26',
};
const nf = (park, address, q) =>
  rink({
    city: 'Niagara Falls',
    name: `${park} Rink`,
    address,
    q: q ?? `${address}, Niagara Falls, Ontario`,
    source: NIAGARA_FALLS,
    kind: 'flooded',
    cost: 'free',
    maintainer: 'volunteer',
    pickup: true,
    phone: '905-356-7521 ext. 3341',
    hours_note: 'Dawn to dusk daily in winter, once several days of -10°C (14°F) or colder have frozen it. Closes in bad weather or when the ice is poor.',
    notes: 'A natural rink flooded and shovelled by neighbourhood volunteers with city-supplied water and hoses. Unsupervised; the city does not maintain the ice.',
  });
const NIAGARA_FALLS_RINKS = [
  nf('John N Allan Park', '6980 Kalar Rd.'),
  nf('Maple Street Park', '5100 Maple St.'),
  nf('Mount Carmel Park', '7806 Mount Carmel Blvd.'),
  nf('Preakness Park', '7857 Preakness St.'),
  nf('Fernwood Park', '9260 Hendershot Blvd.'),
  { ...nf('Robert F. Keighan Park', '8030 Beaverton Blvd.'), _park: 'The park is not in OpenStreetMap by name, and 8030 Beaverton Blvd. comes back as the whole street.' },
  nf('Chippawa West Park', '9327 Emerald Ave.', 'Chippawa West Park, Niagara Falls, Ontario'),
];

// Brantford. The Neighbourhood Ice Rinks page lists 23 natural rinks kept by
// volunteer "Flood Heroes" (flooding is one of their jobs): 'flooded'. Some
// parks have a second sheet for hockey, but the page does not say which, so each
// is one sheet with a note. No price is given. Harmony Square downtown has its
// own facility page; it does not say how that ice is made or what it costs.
const BRANTFORD = {
  name: 'City of Brantford — Neighbourhood Ice Rinks',
  url: 'https://www.brantford.ca/things-to-do/recreation/neighbourhood-associations/neighbourhood-ice-rinks/',
  retrieved: '2026-11-26',
};
const BRANTFORD_HARMONY = {
  name: 'City of Brantford — Harmony Square Downtown, Outdoor Ice Rink (facility page)',
  url: 'https://www.brantford.ca/parks-and-facilities/details/?facilityId=TNT-COB-0000069-F1C799A6-7ECD-44EA-AA6A-FBDA9ADFB771',
  retrieved: '2026-11-26',
};
const SCHOOL_HOURS = new Set(['Brier Park', 'Cedarland Park', 'Greenbrier Park', 'James Hillier/Hillier Heights']);
const brant = (park, address, q) =>
  rink({
    city: 'Brantford',
    slug: slugify(park.replace('/', ' ')),
    name: `${park} Rink`,
    address,
    q: q ?? `${park.split('/')[0]}, Brantford, Ontario`,
    source: BRANTFORD,
    kind: 'flooded',
    maintainer: 'volunteer',
    phone: '519-759-4150',
    hours_note:
      'Dawn to 11 pm daily, weather permitting; may close without notice on rainy or warm days. The city posts open/closed status on weekdays.' +
      (SCHOOL_HOURS.has(park) ? ' Closed during school hours.' : ''),
    notes:
      'A natural neighbourhood rink flooded and kept by volunteer Flood Heroes, inspected by city staff. Some Brantford sites have a second sheet for hockey, but the city does not say which. Hockey only on designated rinks; no sticks or pucks on pleasure rinks.',
  });
const BRANTFORD_RINKS = [
  rink({
    city: 'Brantford',
    slug: 'harmony-square',
    name: 'Harmony Square Outdoor Ice Rink',
    address: '89 Dalhousie St.',
    q: 'Harmony Square, Brantford, Ontario',
    source: BRANTFORD_HARMONY,
    sources: [BRANTFORD_HARMONY, BRANTFORD],
    pickup: false,
    stick_and_puck: false,
    phone: '519-759-4150',
    hours_note: 'Winter months, weather permitting.',
    notes: 'Downtown square rink. Skating only: no hockey, sticks, pucks, figure skating or skating backwards. Bleachers on site.',
  }),
  brant('Anne Good Park', '50 Allensgate Dr.', '50 Allensgate Dr, Brantford, Ontario'),
  brant('Charlie Ward Park', '220 Darling St.'),
  { ...brant('Devon Down Park', '70 Abigail Ave.', '70 Abigail Ave, Brantford, Ontario'), _park: 'The park is not in OpenStreetMap by name, and 70 Abigail Ave. comes back as the whole street.' },
  brant('Donegal Park', '70 Donegal Dr.', '70 Donegal Dr, Brantford, Ontario'),
  brant('Grandwoodlands Park', '20 Baxter St.'),
  brant('Brier Park', '45 Winding Way'),
  { ...brant('Lincoln Square', '47 Lincoln Ave.', '47 Lincoln Ave, Brantford, Ontario'), _park: 'Lincoln Square is not in OpenStreetMap by name, and 47 Lincoln Ave. comes back as the whole street.' },
  brant('Lynden Hills Park', '363 Brantwood Park Rd.'),
  brant('Mohawk Park', '51 Lynnwood Dr.'),
  brant('Moose Park', '40 Webling St.'),
  brant('Pleasant Ridge Park', '20 Elderwood Ave.'),
  brant('Prince Charles Park', '77 Herbert St.', '77 Herbert St, Brantford, Ontario'),
  brant('Seneca Park', '2A Seneca Cres.', '2A Seneca Cres, Brantford, Ontario'),
  brant('Spring Gardens Park', '17 Dogwood Dr.'),
  brant('Tutela Park', '160 Erie Ave.'),
  brant('Westdale Park', '24 Alexander Dr.', '24 Alexander Dr, Brantford, Ontario'),
  brant('Iroquois Park', '19 Iroquois St.'),
  brant('Cedarland Park', '160 Ashgrove Ave.'),
  brant('James Hillier/Hillier Heights', '62 Queensway Dr.', '62 Queensway Dr, Brantford, Ontario'),
  brant('Greenbrier Park', '3 Scotia Ave.'),
  brant('Centennial Park', '39 Ellenson Dr.', '39 Ellenson Dr, Brantford, Ontario'),
  brant('Cityview Park', '184 Terrace Hill St.'),
  brant('Andrew Pate Park', '85 Viscount Rd.'),
];

// Cornwall. The Outdoor Rinks page lists seven park rinks, made possible by
// "community volunteers", and calls them free. It gives cross streets, not
// addresses, so each is placed by park name. It does not say how the ice is
// made or which rinks have boards.
const CORNWALL = {
  name: 'City of Cornwall — Outdoor Rinks',
  url: 'https://www.cornwall.ca/en/recreation-community-supports/recreation-and-sports/arenas-and-skating/outdoor-rinks/',
  retrieved: '2026-11-26',
};
const LIT = new Set(['Optimist Park', 'King George Park']);
const cw = (park, at) =>
  rink({
    city: 'Cornwall',
    slug: slugify(park),
    name: `${park} Rink`,
    address: at,
    q: `${park}, Cornwall, Ontario`,
    source: CORNWALL,
    cost: 'free',
    maintainer: 'volunteer',
    phone: '613-930-2787',
    ...(LIT.has(park) ? { lights: true } : {}),
    ...(park === 'Optimist Park' ? { restrooms: true } : {}),
    hours_note:
      '7 am to 10 pm during the season, weather permitting.' +
      (LIT.has(park) ? ' Lights on 5 to 10 pm.' : '') +
      (park === 'Optimist Park' ? ' Washrooms open 7 am to 11 pm.' : ''),
    notes: `A free neighbourhood rink kept by community volunteers. The city gives its location as ${at}.`,
  });
const CORNWALL_RINKS = [
  cw('Bell Centennial Park', 'Dundas Cres.'),
  cw('Grant Park', 'Kennedy and Grant'),
  cw('King George Park', 'Seventh and York'),
  cw('Mattice Park', 'Edward St.'),
  cw('Menard Park', 'Concorde Ave.'),
  cw('Optimist Park', 'Sunnyside and St. Michel'),
  cw('Reg Campbell Park', 'Leitch and Fraser'),
];

// Belleville. Outdoor Winter Activities names two city-maintained skating areas,
// available "when ice conditions allow", once the ice is about 10 inches thick:
// weather-dependent, so 'natural' (docs/BUILDING.md). Community-run natural rinks
// "may operate" at parks such as Brimley Park; none is confirmed, so none is added.
const BELLEVILLE = {
  name: 'City of Belleville — Outdoor Winter Activities',
  url: 'https://www.belleville.ca/learn-and-play/outdoor-winter-activities/',
  retrieved: '2026-11-26',
};
const bv = (park) =>
  rink({
    city: 'Belleville',
    slug: slugify(park),
    name: `${park} Skating Area`,
    q: `${park}, Belleville, Ontario`,
    source: BELLEVILLE,
    kind: 'natural',
    phone: '613-967-3275',
    hours_note: 'Seasonal, when ice conditions allow. The ice must reach about 10 inches (25 cm) before city equipment can prepare it.',
    notes: 'A city-maintained outdoor skating area. Unsupervised; skate at your own risk.',
  });
const BELLEVILLE_RINKS = [
  bv('Victoria Park'),
  { ...bv("West Zwick's Park"), _park: 'Not in OpenStreetMap as West Zwick’s Park; OSM has only Zwick’s Island Park, and the city page does not say which side that is. No address given.' },
];

// Collingwood. One town rink, on the concrete pad at Central Park that is
// pickleball courts in summer. The Skating page says skating is free; the
// facility booking page warns that a roof over the rink is to be built starting
// in 2026, closing it for the duration. Neither page says how the ice is made.
const COLLINGWOOD = {
  name: 'Town of Collingwood — Skating',
  url: 'https://www.collingwood.ca/recreation/skating',
  retrieved: '2026-11-26',
};
const COLLINGWOOD_BOOKING = {
  name: 'Town of Collingwood — Parks & Facility Booking (Central Park Outdoor Rink)',
  url: 'https://www.collingwood.ca/health-well-being/parks-facility-booking',
  retrieved: '2026-11-26',
};
const COLLINGWOOD_RINKS = [
  rink({
    city: 'Collingwood',
    slug: 'central-park',
    name: 'Central Park Outdoor Rink',
    q: 'Central Park, Collingwood, Ontario',
    source: COLLINGWOOD,
    sources: [COLLINGWOOD, COLLINGWOOD_BOOKING],
    cost: 'free',
    phone: '705-445-1030',
    hours_note: 'Weather permitting, usually late December or early January to the end of February. Free drop-in skating; rentable time is booked and paid online.',
    notes: 'A town rink on the Central Park concrete pad (summer pickleball courts), capacity 175 on the ice. The town says construction of a roof over the rink is scheduled to begin in 2026 and the rink will be unavailable while it is built.',
  }),
];

// Kenora (Central time). The city says there are "many outdoor skating rinks"
// but its Parks page names only one: Central Park, with an outdoor ice rink in
// winter, beside the Central Community Club.
const KENORA_PARKS = {
  name: 'City of Kenora — Parks',
  url: 'https://www.kenora.ca/visit-and-play/beaches-trails-and-parks/parks/',
  retrieved: '2026-11-26',
};
const KENORA_RINKS = [
  { ...rink({
    city: 'Kenora',
    slug: 'central-park',
    name: 'Central Park Outdoor Rink',
    address: 'Eighth Ave. S. and Park St.',
    q: 'Central Park, Kenora, Ontario',
    source: KENORA_PARKS,
    timezone: 'America/Winnipeg',
    phone: '807-467-2000',
    notes: 'An outdoor ice rink in Central Park, by the Central Community Club (746 First St. S.). The park has pathway lighting; the city does not say whether the rink is lit.',
  }), _park: 'Central Park is not in OpenStreetMap by name, and neither 746 First St. S. (the community club) nor Eighth Ave. S. and Park St. geocodes.' },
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

const SOUTH = [...AJAX_RINKS, ...NIAGARA_FALLS_RINKS, ...BRANTFORD_RINKS, ...CORNWALL_RINKS, ...BELLEVILLE_RINKS, ...COLLINGWOOD_RINKS];
const NORTH = [...SUDBURY_RINKS, ...THUNDER_BAY_RINKS, ...SAULT_RINKS, ...NORTH_BAY_RINKS, ...TIMMINS_RINKS, ...PETERBOROUGH_RINKS, ...KENORA_RINKS];
const toPending = ({ _park, id, name, address, city, kind, notes, sources }) => ({
  id, name, ...(address ? { address } : {}), city, region: 'ON', country: 'CA', kind, blocked_on: _park, notes, sources,
});

export const region = {
  file: 'ca-on',
  region: 'ON',
  country: 'CA',
  timezone: 'America/Toronto',
  records: [...TORONTO_RINKS, ...OTTAWA_RINKS, ...MISSISSAUGA_RINKS, ...BRAMPTON_RINKS, ...HAMILTON_RINKS, ...LONDON_RINKS,
    ...MARKHAM_RINKS, ...VAUGHAN_RINKS, ...KITCHENER_RINKS, ...WATERLOO_RINKS, ...CAMBRIDGE_RINKS, ...GUELPH_RINKS,
    ...WINDSOR_RINKS, ...OAKVILLE_RINKS, ...BURLINGTON_RINKS, ...RICHMOND_HILL_RINKS, ...BARRIE_RINKS, ...KINGSTON_RINKS,
    ...NORTH.filter((r) => !r._park), ...SOUTH.filter((r) => !r._park)],
  pending: [...PARKED, ...[...NORTH, ...SOUTH].filter((r) => r._park).map(toPending)],
};
