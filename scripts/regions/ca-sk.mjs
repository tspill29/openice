// Saskatchewan. Started 2026-11-25 with five of the six largest places on the list;
// Swift Current’s site refused the read, so it is in PARTIAL and has no records here.
//
// The city pages still showed last season’s "closed", so nothing is taken from a
// status column. Regina’s shelter hours and Saskatoon’s skating-only times are the
// ones on the page that day.
const READ = '2026-11-25';

const src = (name, url) => ({ name, url, retrieved: READ });

const SASKATOON = src(
  'City of Saskatoon — Outdoor Rinks',
  'https://www.saskatoon.ca/parks-recreation-attractions/recreational-facilities-sport-fields/skating-rinks/outdoor-rinks',
);
const SASKATOON_OVAL = src(
  'City of Saskatoon — Skating Oval',
  'https://www.saskatoon.ca/parks-recreation-attractions/recreational-facilities-sport-fields/skating-rinks/skating-oval',
);
const MEEWASIN = src('Meewasin — Cameco Meewasin Skating Rink @Nutrien Plaza', 'https://meewasin.com/skatingrink/');

const REGINA = src(
  'City of Regina — Arenas & Outdoor Skating Rinks',
  'https://www.regina.ca/parks-recreation-culture/recreation-facilities/skating-rinks/',
);
const REGINA_SUPERVISION = src(
  'City of Regina — Outdoor Ice Supervision Schedule, December 2025–March 2026 (pdf)',
  'https://www.regina.ca/export/sites/Regina.ca/parks-recreation-culture/recreation-facilities/.galleries/pdfs/Outdoor-Ice-Supervision-Schedule.pdf',
);

const PA_CLUBS = src('City of Prince Albert — Community Clubs', 'https://www.citypa.ca/parks-recreation-and-culture/community-clubs/');
const PA_SKATING = src('City of Prince Albert — Skating', 'https://www.citypa.ca/parks-recreation-and-culture/skating/');
const PA_FREE = src(
  'City of Prince Albert — Free Winter/Spring Activities, January–April 2026 (pdf)',
  'https://www.citypa.ca/media/gbbn2id1/2026-winterspring-free-programs-brochure.pdf',
);

const MOOSE_JAW = src('City of Moose Jaw — Outdoor Rinks & Crokicurl', 'https://moosejaw.ca/parks-recreation-culture/outdoor-rinks-crokicurl/');
const MOOSE_JAW_PLAN = src(
  'City of Moose Jaw — Outdoor Rink Renewal Plan 2026 (pdf)',
  'https://moosejaw.ca/wp-content/uploads/2026/01/2026-Outdoor-Rink-Renewal-Program.pdf',
);

const YORKTON = src('City of Yorkton — Outdoor Rinks (Shape your City)', 'https://shapeyourcity.yorkton.ca/outdoor-rinks');
const YORKTON_HOW = src('City of Yorkton — Outdoor Rinks: How?', 'https://shapeyourcity.yorkton.ca/outdoor-rinks/forum_topics/how-2');
const YORKTON_BREAK = src('City of Yorkton — February Break Activity Guide (2026)', 'https://shapeyourcity.yorkton.ca/february-break');
const yorktonPark = (name, id) =>
  src(`City of Yorkton — ${name}`, `https://www.yorkton.ca/parks-and-facilities/parks-facilities-details-page/?facilityId=TNT-COY-00000273-${id}`);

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
    id: `ca-sk-${slugify(city)}-${slug ?? slugify(name)}`,
    name,
    ...(address ? { address } : {}),
    city,
    q: q ?? `${address}, ${city}, Saskatchewan`,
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
// Saskatoon. The city’s page covers every community rink at once: owned and run by
// community association volunteers, free, and open to hockey and shinny outside the
// skating-only times. It says nothing about boards, lights or how the ice is made.
const AT_SCHOOL = 'Placed at the school; the city does not say where on the grounds the ice is.';
const AT_ADDRESS = 'Placed at the address the city gives, which is the school beside the park.';
const MIDDLE = 'The map pin is the middle of the park; the city does not say where in it the ice is.';

function sktn(place, address, times, { assoc, at = place, notes = AT_SCHOOL, q, ...rest }) {
  return rink({
    city: 'Saskatoon',
    slug: slugify(place),
    name: `${place} Outdoor Rink`,
    address,
    q: q ?? `${at}, Saskatoon, Saskatchewan`,
    sources: [SASKATOON],
    cost: 'free',
    maintainer: 'volunteer',
    pickup: true,
    hours_note: times
      ? `Skating only, no sticks or pucks (2025-26 times): ${times}. Closing time is posted at the rink.`
      : 'Skating-only times are posted by the community association. Closing time is posted at the rink.',
    notes: `Run by ${assoc} community association volunteers. Open to hockey and shinny outside the skating-only times.${notes ? ` ${notes}` : ''}`,
    ...rest,
  });
}

const SASKATOON_RINKS = [
  sktn('Hugh Cairns School', '2621 Cairns Ave', 'Thu 7–9 pm, Fri 3:30–5 pm', { assoc: 'Adelaide Park / Churchill' }),
  sktn('St. Philip School', '1901 Haultain Ave', 'Wed & Fri 7–9 pm, Sun 2–4 pm', { assoc: 'Adelaide Park / Churchill' }),
  sktn('John Lake School', '2606 Broadway Ave', 'Mon, Wed & Fri 6–8 pm, Sun 1–3 pm', { assoc: 'Avalon' }),
  sktn('Brevoort Park School', '2809 Early Dr', 'Fri 6–8 pm, Sat & Sun 1–3 pm', { assoc: 'Brevoort Park' }),
  sktn('Briarwood Park', '602 Briarwood Rd', 'Tue 6:30–9:30 pm, Sun 4–7 pm', { assoc: 'Briarwood', notes: MIDDLE }),
  sktn('Buena Vista School', '1306 Lorne Ave', 'Mon 6–8 pm, Fri 8–10 pm, Sat & Sun 1–3 pm', { assoc: 'Buena Vista' }),
  sktn('Caswell Community School', '204 30th St W', 'Tue & Thu 7–9 pm, Sun 2–4 pm', { assoc: 'Caswell Hill' }),
  sktn('City Park', '710 Duke St', 'Tue & Thu 6–8 pm, Sun 12–2 pm', { assoc: 'City Park', q: '710 Duke Street, Saskatoon, Saskatchewan', notes: '' }),
  sktn('Cardinal Leger School', '141 Campion Cres', 'Mon 6–8 pm, Wed 4–6 pm, Sat 12–2 pm', { assoc: 'College Park' }),
  sktn('Bishop Roborecki School', '24 Pearson Pl', 'Thu 6–8 pm, Sat & Sun 1–3 pm', { assoc: 'Confederation Park' }),
  sktn('Dundonald Park', '162 Wedge Rd', 'Wed & Fri 7–9 pm, Sun 2–4 pm', { assoc: 'Dundonald', at: '162 Wedge Road', notes: AT_ADDRESS }),
  sktn('St. Augustine School', '602 Boychuk Dr', 'Mon, Wed & Fri 6:30–8:30 pm, Sat & Sun 1–3 pm', { assoc: 'East College Park' }),
  sktn('Alvin Buckwold School', '701 East Dr', undefined, { assoc: 'Eastview' }),
  sktn('Dr. John G. Egnatoff School', '225 Kenderdine Rd', 'Mon & Wed 4–6 pm, Sat 10 am–12 pm', { assoc: 'Erindale / Arbor Creek' }),
  sktn('Funk Park', '835 Evergreen Blvd', 'Thu 6–8 pm, Sat & Sun 10 am–12 pm', { assoc: 'Evergreen / Aspen Ridge', notes: MIDDLE }),
  sktn('Achs Park', '110 Elm St', 'Sat 1–3 pm', { assoc: 'Queen Elizabeth / Exhibition', notes: MIDDLE }),
  sktn('Queen Elizabeth School', '1905 Eastlake Ave', 'Sat 1–3 pm', { assoc: 'Queen Elizabeth / Exhibition' }),
  sktn('Fairhaven School', '495 Forrester Rd', 'Thu 6–8 pm, Sat 1–3 pm, Sun 3–5 pm', { assoc: 'Fairhaven' }),
  sktn('Greystone Heights School', '2721 Main St', 'Tue & Thu 6–8 pm, Sun 1–3 pm', { assoc: 'Greystone Heights' }),
  sktn('Hampton Village', '203 Hampton Cl', 'Thu 6–8 pm, Sat & Sun 2–4 pm', { assoc: 'Hampton Village', q: '203 Hampton Circle, Saskatoon, Saskatchewan', notes: '' }),
  sktn('St. John School', '1205 Ave N S', 'Mon 6–8 pm, Thu 5:30–7:30 pm, Sun 12:30–2:30 pm', { assoc: 'Holiday Park' }),
  sktn('Holliston School', '3rd St E', 'Tue & Thu 6–8 pm, Sat 12–2 pm', { assoc: 'Holliston' }),
  sktn('Henry Kelsey School', '16 Valens Dr', 'Wed 7–9 pm, Sat & Sun 1–3 pm', { assoc: 'Hudson Bay Park / Mayfair' }),
  sktn('King George School', '721 Ave K S', 'Tue 6–8 pm, Sat 11 am–1 pm, Sun 2–4 pm', { assoc: 'King George' }),
  sktn('St. Luke School', '275 Emmeline Rd', 'Wed 7–9 pm, Sat & Sun 1–3 pm', { assoc: 'Lakeridge' }),
  sktn('Lakeview Park', '203 Whiteshore Cres', 'Sat 11:30 am–2:30 pm, Sun 12–3 pm', { assoc: 'Lakeview', at: '203 Whiteshore Crescent', notes: AT_ADDRESS }),
  sktn('St. George School', '748 Redberry Rd', 'Wed 4–6 pm, Sat 2–4 pm, Sun 4–6 pm', { assoc: 'Lawson Heights', at: '748 Redberry Road' }),
  sktn('Archibald McDonald Park', '1001 Northumberland Ave', 'Thu 6–8 pm, Sat & Sun 1–3 pm', { assoc: 'Massey Place', at: '1001 Northumberland Avenue', notes: AT_ADDRESS }),
  sktn('Meadowgreen Park', '2420 18th St W', 'Tue & Thu 6–8 pm, Sun 1–4 pm', { assoc: 'Meadowgreen', notes: MIDDLE }),
  sktn('Montgomery Park', '3302 Ortona St', 'Fri 6–9 pm, Sat & Sun 1–4 pm', { assoc: 'Montgomery Place', notes: MIDDLE }),
  sktn('Howard Coad School', '431 Ave T N', undefined, { assoc: 'Mount Royal' }),
  sktn('North Park Wilson School', '1505 9th Ave N', 'Tue & Thu 6–8 pm, Sat 1–3 pm', { assoc: 'North Park / Richmond Heights' }),
  sktn('Victoria School', '639 Broadway Ave', 'Wed 6–8 pm, Sat & Sun 2–4 pm', { assoc: 'Nutana' }),
  sktn('Idylwyld Park', '223 Poplar Cres', 'Tue 7–9 pm, Sat & Sun 2–4 pm', { assoc: 'Nutana', q: '223 Poplar Crescent, Saskatoon, Saskatchewan', notes: '' }),
  sktn('Lester B. Pearson School', '3620 Centennial Dr', 'Tue & Thu 7–9 pm, Sun 2–4 pm', { assoc: 'Pacific Heights' }),
  sktn('St. Marguerite School', '1235 McCormack Rd', 'Mon & Wed 7–9 pm, Sun 2–4 pm', { assoc: 'Parkridge' }),
  sktn('École River Heights School', '60 Ravine Dr', 'Mon & Wed 6:30–8:30 pm, Sat 12–3 pm', { assoc: 'River Heights', at: 'River Heights School' }),
  sktn('St. Thérèse of Lisieux School', '123 Olson Lane', undefined, { assoc: 'Rosewood' }),
  sktn('Silverspring School', '610 Konihowski Rd', 'Wed 7–9 pm, Sat & Sun 2–4 pm', { assoc: 'Silverspring' }),
  sktn('St. Angela School', '302 Russell Rd', undefined, { assoc: 'Silverwood Heights' }),
  sktn('Sister O’Brien School', '451 Silverwood Rd', undefined, { assoc: 'Silverwood Heights', at: '451 Silverwood Road' }),
  sktn('Silverwood Heights School', '403 Silverwood Rd', undefined, { assoc: 'Silverwood Heights' }),
  sktn('École Canadienne Française', '2320 Louise Ave', 'Wed 4–6 pm, Sat & Sun 10 am–12 pm', { assoc: 'South Nutana Park', at: '2320 Louise Avenue', notes: 'Placed at the address.' }),
  sktn('Alexander MacGillivray Young Park', '155 Stonebridge Common', 'Tue 6–8 pm, Sat & Sun 12–2 pm', { assoc: 'Stonebridge', q: '155 Stonebridge Common, Saskatoon, Saskatchewan', notes: '' }),
  sktn('Bishop Filevich School', '125 105th St W', undefined, { assoc: 'Sutherland / Forest Grove', notes: `${AT_SCHOOL} The city prints 105 St W; OpenStreetMap has the school on 105th Street East.` }),
  sktn('Sutherland School', '1008 Egbert Ave', undefined, { assoc: 'Sutherland / Forest Grove' }),
  sktn('Forest Grove School', '501 115th St E', undefined, { assoc: 'Sutherland / Forest Grove' }),
  sktn('Brunskill School', '101 Wiggins Ave', 'Tue & Thu 6–8 pm, Sat 12–2 pm', { assoc: 'Varsity View' }),
  sktn('Westmount School', '411 Ave J N', 'Tue & Thu 4–6 pm, Sat 2–4 pm', { assoc: 'Westmount' }),
  sktn('Seager Wheeler Park', '1410 Byers Cres', 'Thu 6–8 pm, Sat & Sun 1–3 pm', { assoc: 'Westview Heights', at: '1410 Byers Crescent', notes: AT_ADDRESS }),
  sktn('Bishop Pocock School', '227 Avondale Rd', 'Tue & Thu 6–8 pm, Sun 2–4 pm', { assoc: 'Wildwood' }),
  sktn('Wallace Park', '805 Stensrud Rd', 'Thu 4–6 pm, Sat 9–11 am, Sun 2–4 pm', { assoc: 'Willowgrove / University Heights', at: '805 Stensrud Road', notes: AT_ADDRESS }),

  rink({
    city: 'Saskatoon',
    slug: 'meewasin-nutrien-plaza',
    name: 'Cameco Meewasin Skating Rink @Nutrien Plaza',
    address: 'Kiwanis Memorial Park, Spadina Crescent',
    q: 'Delta Bessborough, Saskatoon, Saskatchewan',
    sources: [MEEWASIN, SASKATOON],
    maintainer: 'district',
    warming_house: true,
    restrooms: true,
    skate_rental: true,
    cost_note: 'Limited skate rentals by donation. Neither page gives a price for skating.',
    hours_note: 'Mid-December to mid-March, depending on weather.',
    phone: '306-665-6887',
    notes: 'In Kiwanis Memorial Park beside the Delta Bessborough hotel, with a warm-up lodge, fire pit and washrooms. Run by Meewasin. Placed at the hotel.',
  }),
  rink({
    city: 'Saskatoon',
    slug: 'clarence-downey-oval',
    name: 'Clarence Downey Speed Skating Oval',
    address: 'Dudley St and Avenue R S',
    q: 'Clarence Downey Speed Skating Oval, Saskatoon, Saskatchewan',
    sources: [SASKATOON_OVAL],
    cost: 'free',
    hours_note: 'Public skating (2025-26 hours): Mon–Thu 11 am–5 pm and 7:30–8:30 pm, Sat & Sun 11 am–6 pm, closed Fri. Closed Dec 24–26, Dec 31 and Jan 1.',
    phone: '306-668-4693',
    notes: 'A speed skating oval in the Gordie Howe Sports Complex, not a hockey rink.',
  }),
];

// ---------------------------------------------------------------------------
// Regina. B = Boarded, N = Non-Boarded, BN = both, BL = Boarded and a skating loop.
// `shelter` is the city’s Shelter Schedule column, where it has one. Lights and
// shelters come from the notes under the tables. "Free" is the page’s own "free
// outdoor skating at rinks across the city". The page never says how the ice is made.
const REGINA_TYPES = {
  B: { sheets: 1, boards: 'full', say: 'Boarded.' },
  N: { sheets: 1, boards: 'none', say: 'Non-boarded.' },
  BN: { sheets: 2, boards: 'full', say: 'A boarded and a non-boarded rink.' },
  BL: { sheets: 1, boards: 'full', say: 'A boarded rink and a skating loop.' },
};
const WEEK = 'Mon–Fri 6–9 pm, Sat & Sun 1–5 pm';

function reg(place, address, type, shelter, { at = place, ohl, notes, ...rest } = {}) {
  const { say, ...t } = REGINA_TYPES[type];
  const pucks = t.boards === 'full' ? ' Hard pucks on the boarded ice only.' : ' No hard pucks: the city allows them on boarded ice only.';
  return rink({
    city: 'Regina',
    slug: slugify(place),
    name: `${place} Outdoor Rink${t.sheets > 1 ? 's' : ''}`,
    address,
    q: `${at}, Regina, Saskatchewan`,
    sources: [REGINA, REGINA_SUPERVISION],
    cost: 'free',
    ...t,
    lights: true,
    ...(shelter ? { warming_house: true } : {}),
    hours_note: `${shelter ? `Shelter: ${shelter}, closed in extreme cold. ` : ''}Typically mid-December to mid-February${ohl ? ', and usually kept into March for the Outdoor Hockey League' : ''}.`,
    notes: `${say}${pucks} Button-activated lights.${notes ? ` ${notes}` : ''}`,
    ...rest,
  });
}

const NO_LIGHTS = (say) => `${say} The city lists no lights and no shelter here.`;

const REGINA_RINKS = [
  // Central
  reg('Victoria Park', '2190 Victoria Ave', 'N', 'Mon–Fri 11 am–3 pm and 5–9 pm, Sat & Sun 11 am–9 pm', {
    slug: 'victoria-park',
    name: 'Pat Fiacco Plaza / Victoria Park Outdoor Rink',
    notes: MIDDLE,
  }),
  reg('Crescent Park', '1109 14th Ave E', 'N'),
  reg('Eastview Park', '945 Broder St', 'BN', WEEK),
  reg('Gocki Park', '2201 Edgar St', 'B', WEEK, {
    ohl: true,
    pickup: true,
    notes: 'The city also lists a shinny site at this address, under Al Ritchie Arena; it does not say whether that is the same sheet.',
  }),
  reg('Grassick Playground', '901 Garnet St', 'BN', 'Wed & Fri 6–9 pm, Sat 1–5 pm', { ohl: true }),
  reg('Leslie Park', '3820 Victoria Ave', 'BN', 'Tue–Fri 6–9 pm, Sat & Sun 1–5 pm', { ohl: true }),

  // North
  reg('Coronation Park School', '3105 4th Ave N', 'B', 'Mon–Fri 4–8 pm, Sat & Sun 1–5 pm'),
  reg('Imperial School', '302 Broad St N', 'B', 'Tue–Fri 6–9 pm, Sat & Sun 12–5 pm', { ohl: true }),
  reg('M.J. Coldwell', '115 Fairview Rd', 'B', undefined, { at: 'Coldwell Park' }),
  reg('McDermid Park', '125 Toronto St', 'N', 'Mon, Wed & Fri 6–9 pm, Sat 2–5 pm, Sun 11 am–2 pm'),
  reg('McMurchy Park', '250 N Garnet St', 'B', 'Mon–Wed & Fri 6–8 pm, Sat & Sun 1–5 pm and 6–8 pm', { ohl: true }),
  reg('Speed Skating Oval', '750 Winnipeg St', 'N', undefined, {
    name: 'Regina Speed Skating Oval',
    hours_note: 'Open to the public Wed, Fri, Sat & Sun 4–11 pm. Typically mid-December to mid-February.',
    notes: 'At Mount Pleasant Sport Park. A speed skating oval, not a hockey rink.',
  }),
  reg('Stan Oxelgren Memorial Park', '849 Argyle St N', 'BN', 'Fri 6–9 pm, Sat & Sun 1–5 pm', { at: 'Stan Oxelgren Park' }),

  // East
  reg('Glen Elm Park', '1601 Bond St', 'BN', undefined, { ohl: true }),
  reg('Glencairn Park', '1418 Brown St', 'BN', undefined, { notes: 'The city also calls it the Judge Bryant Rink.' }),
  reg('Horizon Station Park', '4701 Buckingham Dr', 'BL', WEEK),
  reg('University Park', '177 Windfield Rd', 'B', WEEK, { at: 'University Park, Windfield Road' }),
  reg('Varsity Park', '2635 Phillip Rd', 'N', undefined, {
    at: 'park Varsity Park',
    pickup: true,
    notes: 'The city also lists a shinny site here (2600 Philip Road), kept up by whoever uses it.',
  }),
  reg('W.F. Ready Park', '2710 Helmsing St', 'BN', WEEK, { at: 'Ready Park' }),
  reg('Wilfred Walker Park', '1901 Laurier Cres', 'N', WEEK),

  // South
  reg('Assiniboine Park', '3355 Robinson St', 'N', WEEK),
  reg('Dr. A.E. Perry', '40 Cowie Rd', 'B', undefined, { slug: 'dr-a-e-perry', at: 'A. E. Perry School', notes: AT_SCHOOL }),
  reg('Elsie Dorsey School', '4199 Castle Rd', 'N', 'Mon & Thu 6–8 pm, Sat & Sun 1–5 pm', { at: 'Elsie Dorsey Park', notes: MIDDLE }),
  reg('Fairchild Park', '5350 Aerodrome Rd', 'B', 'Mon–Fri 6–8 pm, Sat 1–5 pm'),
  reg('Lakeview Park', '2910 Athol St', 'BN', 'Mon–Fri 5–9 pm, Sat & Sun 9:30 am–9:30 pm'),
  reg('McVeety Park', '1851 Jubilee Ave', 'BN', 'Mon–Fri 6–8:30 pm, Sat & Sun 1–5 pm'),
  reg('Mike Badham Park', '2606 Grant Rd', 'BN', 'Mon & Thu 6–8 pm, Sat & Sun 1–5 pm'),

  // West
  reg('Dieppe Park', '145 Dorothy St', 'N', undefined, { at: '145 Dorothy Street' }),
  reg('Fuhrmann Park', '170 Fuhrmann Cres', 'N', WEEK),
  reg('Hind Park', '20 Hind St', 'N', undefined, { warming_house: false, notes: 'No shelter.' }),
  reg('Westhill Park', '120 Dorion Rd', 'BN', undefined, { at: 'park Westhill Park', notes: 'By Joanne Goulet Golf Course.' }),
  reg('Litzenberger Park', '100 Rink Ave', 'BN', WEEK),
  reg('Maat Park', '1701 N Elks Rd', 'N', undefined, {
    lights: false,
    warming_house: false,
    notes: undefined,
  }),
  reg('Mable Brown Park', '255 Mikkelson Dr', 'N', 'Mon–Fri 5–9 pm, Sat & Sun 1–9 pm'),
  reg('McLurg School Park', '201 Fulton Dr', 'N', undefined, { at: 'McLurg School', notes: AT_SCHOOL }),
  reg('McNab Park', '4802 11th Ave', 'N', 'Mon–Fri 4–7:30 pm, Sat & Sun 1–5:30 pm'),
  reg('Rochdale Park', '1127 Arnason St', 'BN', WEEK, { at: '1127 Arnason Street', notes: 'At the North West Leisure Centre.' }),
  reg('Rosemont School Park', '5240 4th Ave', 'BN', 'Mon, Tue, Thu & Fri 5–9 pm, Sat & Sun 1–9 pm', { ohl: true }),
  reg('Ruth M. Buck Park', '6310 7th Ave N', 'BN', 'Tue & Thu 6–9 pm, Sat 1–5 pm', { at: 'Ruth M. Buck School', notes: 'Placed at Ruth M. Buck School.' }),
  reg('Sherwood Park', '20 Wakefield Cres', 'B', WEEK, { at: '20 Wakefield Crescent', notes: `At Elsie Mironuck School. ${AT_SCHOOL}` }),
  reg('Williston Park', '30 Williston Dr', 'N', undefined, {
    lights: false,
    warming_house: false,
    notes: undefined,
  }),
].map((r) =>
  // The shared note claims lights; these two are the city’s named exceptions.
  r.lights === false ? { ...r, notes: NO_LIGHTS('Non-boarded. No hard pucks: the city allows them on boarded ice only.') } : r,
);

function shinny(place, address, { at = address, ...rest } = {}) {
  return rink({
    city: 'Regina',
    slug: `${slugify(place)}-shinny`,
    name: `${place} Shinny Site`,
    address,
    q: `${at}, Regina, Saskatchewan`,
    sources: [REGINA],
    maintainer: 'volunteer',
    lights: true,
    pickup: true,
    hours_note: 'First come, first served.',
    notes: 'One of the city’s six shinny sites. Push-button lights; the people who use it look after the ice.',
    ...rest,
  });
}

const REGINA_SHINNY = [
  shinny('Sheldon Williams', '2601 Coronation St', { at: '2601 Coronation Street' }),
  shinny('LeBoldus High School', '2330 25th Ave', { at: '2330 25th Avenue' }),
  shinny('Mahon Arena', '130 Brotherton Ave', { at: 'Clarence Mahon Arena' }),
  shinny('Mount Pleasant Park', 'Winnipeg St N and 9th Ave', { at: 'Mount Pleasant Park' }),
];

// ---------------------------------------------------------------------------
// Prince Albert. City-owned community clubs run by volunteers. "Natural ice" is the
// clubs page’s own description; "free" is the January–April 2026 free activities
// brochure, which leaves out East End and West Hill.
function pa(club, slug, address, { free = true, ...rest } = {}) {
  return rink({
    city: 'Prince Albert',
    slug,
    name: `${club} Outdoor Rink${(rest.sheets ?? 1) > 1 ? 's' : ''}`,
    address,
    q: `${club} Community Club, Prince Albert, Saskatchewan`,
    sources: free ? [PA_CLUBS, PA_FREE, PA_SKATING] : [PA_CLUBS, PA_SKATING],
    kind: 'natural',
    cost: free ? 'free' : 'unknown',
    maintainer: 'volunteer',
    ...rest,
  });
}

const PRINCE_ALBERT_RINKS = [
  pa('Carlton Park', 'carlton-park', '3100 Dunn Dr', {
    sheets: 3,
    lights: true,
    warming_house: true,
    pickup: true,
    hours_note: 'Shinny Mon–Fri 4–9 pm, Sat & Sun 1–8 pm. First week of December to first week of March, weather permitting.',
    notes: 'A lit rink with shinny hours, a pleasure rink with a warm-up area, and a mini rink for learners.',
  }),
  pa('Crescent Acres', 'crescent-acres', '1691 Olive Diefenbaker Dr', {
    hours_note: 'Weekdays 4–9 pm, weekends 10 am–9 pm.',
    notes: 'The club’s membership mentions unlimited use of the rink at scheduled times; the city lists the rink as free.',
  }),
  pa('Crescent Heights', 'crescent-heights', '998 Branion Dr', {
    boards: 'full',
    size_ft: { length: 200, width: 85 },
    lights: true,
    warming_house: true,
    pickup: true,
    phone: '306-764-1716',
    hours_note: 'Weekdays 4–9 pm, weekends 1–9 pm.',
    notes: 'A lit hockey rink just west of the club, next to John Diefenbaker School, with a dressing room. The city says many games of pick-up shinny happen here.',
  }),
  pa('East End', 'east-end', '300 12th Ave E', { free: false, notes: 'On the city’s list of outdoor rinks; the club’s own entry describes only its arena.' }),
  pa('East Hill', 'east-hill', '290 23rd St E', { lights: true, phone: '306-764-1299', hours_note: 'Daily 8 am–9 pm.' }),
  pa('Hazeldell', 'hazeldell', '309 3rd Ave NW', {
    q: 'Hazeldell Community Hall, Prince Albert, Saskatchewan',
    warming_house: true,
    hours_note: 'Warm-up room weekdays 3–9 pm, weekends noon–8 pm.',
  }),
  pa('Midtown', 'midtown', '540 9th St E', {
    sheets: 3,
    pickup: true,
    hours_note: 'Weekdays 4–9 pm, weekends 1–8 pm.',
    notes: 'A large rink for shinny and skating, a pleasure ice surface and a beginner surface.',
  }),
  pa('Nordale', 'nordale', '1306 6th Ave NW', {
    lights: true,
    warming_house: true,
    phone: '306-764-5900',
    hours_note: 'Daily 9 am–10 pm, lit 5–10 pm. Warm-up room Tue & Thu 6–9 pm, Sat & Sun 1–5 pm.',
  }),
  pa('West Hill', 'west-hill', '2320 6th Ave W', { free: false, hours_note: 'Mon–Fri 4–9 pm, Sat & Sun noon–9 pm.' }),
];

// ---------------------------------------------------------------------------
// Moose Jaw. Boards, sizes, nets and lights are from the 2026 renewal plan; the
// flooding and the heated shacks are from the rinks page. Neither gives a price.
// Left out: the Elgin and Henleaze pads (the plan decommissions them and the page no
// longer lists them) and the Westheath rink, which is still being built.
const MJ_LIT = 'Lights 5–10 pm daily once the ice is ready. The city aims to open for Christmas.';

function mj(place, address, size, { at = place, first = false, notes, ...rest } = {}) {
  return rink({
    city: 'Moose Jaw',
    slug: slugify(place),
    name: `${place} Outdoor Rink`,
    address,
    q: `${at}, Moose Jaw, Saskatchewan`,
    sources: [MOOSE_JAW, MOOSE_JAW_PLAN],
    kind: 'flooded',
    boards: 'full',
    ...(size ? { size_ft: { length: size[0], width: size[1] } } : {}),
    nets: true,
    lights: true,
    ...(first ? { warming_house: true } : {}),
    hours_note: first ? `${MJ_LIT} Heated shack hours are weather permitting.` : MJ_LIT,
    notes: `A boarded rink.${first ? ' A Priority 1 rink: the city floods and scrapes it twice a week.' : ''}${notes ? ` ${notes}` : ''}`,
    ...rest,
  });
}

const COMMUNITY = { maintainer: 'volunteer', warming_house: false, hours_note: 'Posted as open or closed on the city’s outdoor rinks page.' };
const SECOND = 'A Priority 2 rink: flooded and scraped once a week. There is a shack; the city gives no hours for it.';

const MOOSE_JAW_RINKS = [
  mj('Kinsmen East End Park', '9th Ave and Ominica St E', [132, 60], { at: 'East End Park', first: true }),
  mj('Sunningdale Park', '10 Daffodil Dr', [118, 65], { first: true }),
  mj('Moose Square', '600 block Stadacona St W', [185, 85], { first: true }),
  mj('West End Park', '1020 Athabasca St W', [190, 72], { first: true }),
  mj('Smith Park', '1200 block Hastings St', [190, 80], {
    first: true,
    notes: 'The 2026 plan would hand it to the community once the new South Hill rink is built.',
  }),
  mj('Kinsmen Regal Heights Park', '1400 block 13th Ave NW', [150, 66], { at: 'Regal Heights Park', first: true }),
  mj('Kinfield Park', '120 Grandview St W', [132, 60], { notes: SECOND }),
  mj('Clark Gillies', 'Ross Cres and Oxford St E', [178, 77], { at: 'Clark Gillies Recreation Area', notes: SECOND }),
  mj('Kinsmen West Park', '1100 block Westpark Dr and 11th Ave NW', [120, 60], { ...COMMUNITY, notes: 'Flooded by the Sunningdale/VLA/West Park Community Association. On a concrete pad.' }),
  mj('Veterans Peace Park', '1600 block Admiral Cres', [142, 70], { ...COMMUNITY, notes: 'Flooded by the Sunningdale/VLA Community Association.' }),
  mj('Wood Lily', '466 Wood Lily Dr', [154, 62], { ...COMMUNITY, at: '466 Wood Lily Drive', notes: 'Flooded by the Sunningdale/VLA/West Park Community Association.' }),
  rink({
    city: 'Moose Jaw',
    slug: 'wakamow-valley-oval',
    name: 'Wakamow Valley Skating Oval',
    address: 'Kiwanis River Park, 305 River Dr',
    q: 'Kiwanis River Park, Moose Jaw, Saskatchewan',
    sources: [MOOSE_JAW, MOOSE_JAW_PLAN],
    kind: 'flooded',
    boards: 'none',
    nets: false,
    lights: true,
    warming_house: true,
    hours_note: 'Open to the public at any time in season.',
    notes: `A 400 m skating oval in Kiwanis River Park, not a hockey rink, with a pavilion shelter. ${MIDDLE}`,
  }),
];

// ---------------------------------------------------------------------------
// Yorkton. The How page speaks of rink boards and of hockey nets being put out at the
// rinks in general, and of none by name, so `boards` stays unknown.
function yk(park, street, id, { q, ...rest } = {}) {
  return rink({
    city: 'Yorkton',
    slug: slugify(park),
    name: `${park} Outdoor Rink`,
    address: street,
    q: q ?? `${park}, Yorkton, Saskatchewan`,
    sources: [YORKTON, YORKTON_HOW, YORKTON_BREAK, yorktonPark(park, id)],
    kind: 'flooded',
    nets: true,
    lights: true,
    phone: '306-786-1750',
    hours_note: 'Motion-activated lights dusk to 10:30 pm nightly. Not supervised.',
    notes: `Flooded by city crews on a multi-use asphalt pad. ${MIDDLE}`,
    ...rest,
  });
}

const YORKTON_RINKS = [
  yk('Heritage Heights Park', undefined, '81BF51D4-72B0-4293-8918-89DE15436E62'),
  yk('Knights of Columbus Park', 'Circlebrooke Dr', '21A5F937-EFCF-42E3-BF3A-92208D64B74F'),
  yk('Silver Heights Park', 'Sunset Dr N', '5D2B87F2-034A-429E-A691-D90A52607C4B'),
  yk('Ukrainian Pioneer Park', '1st Ave N', '7089706F-B2A0-4BA7-955A-12578E8923B5'),
  yk('Weinmaster Park', 'Morrison Dr', 'BA81B0FC-BF94-4C40-8210-559856161A09'),
  rink({
    city: 'Yorkton',
    slug: 'patrick-park-pathway',
    name: 'Patrick Park Skating Pathway',
    address: 'King St W',
    q: 'Patrick Park, Yorkton, Saskatchewan',
    sources: [YORKTON_BREAK, YORKTON, yorktonPark('Patrick Park', 'C7B64900-DD02-4A1C-BCA7-199FF2A29A46')],
    kind: 'flooded',
    boards: 'none',
    lights: true,
    phone: '306-786-1750',
    hours_note: 'Lights dusk to dawn.',
    notes: `A skating loop of about 0.5 km, flooded weekly with a Zamboni; not a hockey rink. ${MIDDLE}`,
  }),
];

// ---------------------------------------------------------------------------
// Second batch, 2026-11-25: North Battleford, Warman, Martensville, Estevan, Weyburn
// and Humboldt, each from the city's own page read that day.
const NB = src('City of North Battleford — Outdoor Rinks', 'https://www.cityofnb.ca/parks-recreation-culture/parks-trails-and-sports-fields/outdoor-rinks/');
const WARMAN = src('City of Warman — Outdoor Skating & Shinny Areas', 'https://warman.ca/557/Outdoor-Skating-Areas');
const MARTENSVILLE = src('City of Martensville — Outdoor Skating Rinks', 'https://www.martensville.ca/parks-recreation/outdoor-recreation-facilities/outdoor-skating-rinks/');
const ESTEVAN_RUSTY = src('City of Estevan — Rusty Duce Outdoor Rink', 'https://estevan.ca/2018/02/19/rusty-duce-outdoor-rink/');
const ESTEVAN_WESTVIEW = src('City of Estevan — Westview Outdoor Rink', 'https://estevan.ca/2018/02/19/westview-outdoor-rink/');
const WEYBURN = src('City of Weyburn — Arenas', 'https://weyburn.ca/arenas/');
const HUMBOLDT = src('City of Humboldt — Parks, Trails & Outdoor Activities', 'https://humboldt.ca/parks-and-trails/');

// North Battleford: six rinks, "flooded and scraped daily" weather permitting, and
// suitable for skating, hockey and broomball. The city gives intersections, not
// addresses, and says nothing about boards or price.
function nb(slug, name, at, q, lit, extra = '') {
  return rink({
    city: 'North Battleford',
    slug,
    name,
    address: at,
    q,
    sources: [NB],
    kind: 'flooded',
    pickup: true,
    lights: lit,
    phone: '306-445-1700',
    notes: `Flooded and scraped daily by the city, weather permitting; used for skating, hockey and broomball. ${lit ? 'Lit for night play.' : 'No lights.'}${extra}`,
  });
}

const NORTH_BATTLEFORD_RINKS = [
  nb('connaught', 'Connaught Community School Outdoor Rink', '8th Ave & 108th St', 'Connaught School, North Battleford, Saskatchewan', true, ` ${AT_SCHOOL}`),
  nb('fairview-heights', 'Fairview Heights Outdoor Rink', 'Ross Crescent & Clements Dr', 'Ross Crescent & Clements Drive, North Battleford, Saskatchewan', false),
  nb('killdeer-park', 'Killdeer Park Outdoor Rink', 'Killdeer Dr & Blue Jay Crescent', 'Killdeer Park, North Battleford, Saskatchewan', false, ` ${MIDDLE}`),
  nb('riverview', 'Riverview Outdoor Rink', '7th Ave & 100th St', '7th Avenue & 100th Street, North Battleford, Saskatchewan', false),
  nb('senator-jenny-spyglass', 'Senator Jenny Spyglass Outdoor Arena', 'Next to the Access Communications Centre, 1902 104th St', 'Access Communications Centre, North Battleford, Saskatchewan', true, ' Placed at the Access Communications Centre, which the rink is next to.'),
  nb('st-marys', 'St. Mary’s School Outdoor Rink', '14th Ave & 111th St', 'St. Mary School, North Battleford, Saskatchewan', true, ` ${AT_SCHOOL}`),
];

const WARMAN_RINKS = [
  rink({
    city: 'Warman',
    slug: 'prairie-oasis-park',
    name: 'Prairie Oasis Park Outdoor Rink',
    q: 'Prairie Oasis Park, Warman, Saskatchewan',
    sources: [WARMAN],
    nets: true,
    pickup: true,
    warming_house: true,
    size_ft: { length: 175, width: 75 },
    notes: `The city’s largest outdoor sheet, with a warm-up shack and its own Zamboni to clear the ice. Hockey nets are put out for shinny. Unsupervised. ${MIDDLE}`,
  }),
  rink({
    city: 'Warman',
    slug: 'fire-hall',
    name: 'Fire Hall Outdoor Rink',
    address: '4th St W',
    q: 'Warman Fire Hall, Warman, Saskatchewan',
    sources: [WARMAN],
    boards: 'full',
    nets: true,
    notes: 'Next to the Fire Hall on 4th Street West, with arena boards and hockey nets. Unsupervised. Placed at the fire hall.',
  }),
  rink({
    city: 'Warman',
    slug: 'lions-park',
    name: 'Lion’s Park Skating Area',
    address: '9th Ave N',
    q: 'Lions Park, Warman, Saskatchewan',
    sources: [WARMAN],
    nets: false,
    pickup: false,
    notes: `Near the spray park; no hockey nets, as it is meant for public skating only. Unsupervised. ${MIDDLE}`,
  }),
];

const MARTENSVILLE_RINKS = [
  rink({
    city: 'Martensville',
    slug: 'sports-centre',
    name: 'Martensville Sports Centre Outdoor Rink',
    address: '555 Main St',
    q: 'Martensville Sports Centre, Martensville, Saskatchewan',
    sources: [MARTENSVILLE],
    pickup: true,
    warming_house: true,
    hours_note: 'Open 24 hours in season unless closed for a rental, maintenance or weather. Warm-up shack 8 am–11 pm. Skating only, no sticks or pucks: Wed 5–8 pm, Sat 2–5 pm.',
    notes: 'Beside the Martensville Sports Centre. Sticks and pucks are allowed outside the skating-only times.',
  }),
];

const ESTEVAN_RINKS = [
  rink({
    city: 'Estevan',
    slug: 'rusty-duce',
    name: 'Rusty Duce Outdoor Rink',
    address: 'Nicholson Rd',
    q: 'Rusty Duce Memorial Park, Estevan, Saskatchewan',
    sources: [ESTEVAN_RUSTY],
    maintainer: 'volunteer',
    warming_house: true,
    notes: `Maintained by the Lions Club and its volunteers with support from city staff; heated building and washrooms on site. The city’s page is dated 2018 and gives no hours. ${MIDDLE}`,
  }),
  rink({
    city: 'Estevan',
    slug: 'westview',
    name: 'Westview Outdoor Rink',
    address: 'First St',
    q: 'Westview Outdoor Rink, Estevan, Saskatchewan',
    sources: [ESTEVAN_WESTVIEW],
    maintainer: 'volunteer',
    warming_house: true,
    notes: 'Maintained by community volunteers with support from the city; warm-up building on site. The city’s page is dated 2018 and gives no hours; whether it runs this season was not confirmed.',
  }),
];

const WEYBURN_RINKS = [
  rink({
    city: 'Weyburn',
    slug: 'jubilee-park',
    name: 'Jubilee Park Rink',
    address: '583 13th St NE',
    q: 'Jubilee Park, Weyburn, Saskatchewan',
    sources: [WEYBURN],
    boards: 'full',
    pickup: true,
    size_ft: { length: 200, width: 85 },
    hours_note: 'Mid-December to mid-February. Public skating 10 am–3 pm; open ice with sticks and pucks 3–10 pm. The 2026-27 schedule was still to be announced.',
    notes: 'A multi-use concrete pad with dasher boards and benches, run by the Parks and Leisure Department. The Credit Union Spark Centre has change rooms with access to the rink in winter. The map pin is the middle of Jubilee Park; the city does not say where in it the rink is.',
  }),
];

const HUMBOLDT_RINKS = [
  rink({
    city: 'Humboldt',
    slug: 'st-dominic',
    name: 'St. Dominic School Outdoor Rink',
    address: '100 block of 6th St',
    q: 'St. Dominic School, Humboldt, Saskatchewan',
    sources: [HUMBOLDT],
    kind: 'natural',
    lights: true,
    warming_house: true,
    phone: '306-682-2597',
    notes: `The city’s one outdoor rink: natural ice, open seasonally as conditions allow, with lights and a small shelter for lacing skates. Not supervised. ${AT_SCHOOL}`,
  }),
];

// Known, sourced and not placed.
const WHOLE_STREET = 'The address comes back from OpenStreetMap as the whole street, and the venue is not there by name.';
const NOT_FOUND = 'Not in OpenStreetMap under the name, and the block or intersection the city gives does not geocode.';
const PA_NONE = 'Prince Albert’s community clubs, arenas and parks are not in OpenStreetMap by name, and the address returns nothing or the whole street.';
const BLOCKED = {
  'ca-sk-saskatoon-city-park': WHOLE_STREET,
  'ca-sk-saskatoon-hampton-village': WHOLE_STREET,
  'ca-sk-saskatoon-idylwyld-park': WHOLE_STREET,
  'ca-sk-saskatoon-alexander-macgillivray-young-park': WHOLE_STREET,
  'ca-sk-regina-mcdermid-park': WHOLE_STREET,
  'ca-sk-regina-speed-skating-oval': 'Neither the oval nor Mount Pleasant Sport Park is in OpenStreetMap by name, and 750 Winnipeg Street comes back as the whole street.',
  'ca-sk-regina-mount-pleasant-park-shinny': 'The city gives an intersection, which does not geocode; the only Mount Pleasant in OpenStreetMap is an off-leash dog park on Ring Road.',
  'ca-sk-moose-jaw-sunningdale-park': 'OpenStreetMap has only a Sunningdale Walking Park some 400 m from Daffodil Drive, and Daffodil Drive comes back as the whole street.',
  'ca-sk-moose-jaw-moose-square': NOT_FOUND,
  'ca-sk-moose-jaw-west-end-park': WHOLE_STREET,
  'ca-sk-moose-jaw-kinfield-park': WHOLE_STREET,
  'ca-sk-moose-jaw-clark-gillies': NOT_FOUND,
  'ca-sk-moose-jaw-kinsmen-west-park': NOT_FOUND,
  'ca-sk-moose-jaw-veterans-peace-park': NOT_FOUND,
  'ca-sk-moose-jaw-wood-lily': WHOLE_STREET,
  'ca-sk-yorkton-heritage-heights-park': 'Not in OpenStreetMap under the name; the city’s park page gives only a post office box.',
  'ca-sk-yorkton-knights-of-columbus-park': NOT_FOUND,
  'ca-sk-yorkton-silver-heights-park': NOT_FOUND,
  'ca-sk-yorkton-ukrainian-pioneer-park': NOT_FOUND,
  'ca-sk-north-battleford-fairview-heights': 'The city gives only an intersection, which does not geocode; Clements Drive comes back as the whole street.',
  'ca-sk-north-battleford-riverview': 'The city gives only an intersection, which does not geocode; Riverview comes back as the neighbourhood centre.',
  'ca-sk-estevan-westview': 'The city gives only First Street; the rink is not in OpenStreetMap by name.',
  ...Object.fromEntries(PRINCE_ALBERT_RINKS.map((r) => [r.id, PA_NONE])),
};

const ALL = [
  ...SASKATOON_RINKS, ...REGINA_RINKS, ...REGINA_SHINNY, ...PRINCE_ALBERT_RINKS, ...MOOSE_JAW_RINKS, ...YORKTON_RINKS,
  ...NORTH_BATTLEFORD_RINKS, ...WARMAN_RINKS, ...MARTENSVILLE_RINKS, ...ESTEVAN_RINKS, ...WEYBURN_RINKS, ...HUMBOLDT_RINKS,
];

export const region = {
  file: 'ca-sk',
  region: 'SK',
  country: 'CA',
  timezone: 'America/Regina',
  records: ALL.filter((r) => !BLOCKED[r.id]),
  pending: ALL.filter((r) => BLOCKED[r.id]).map(({ q, ...r }) => ({ ...r, region: 'SK', country: 'CA', blocked_on: BLOCKED[r.id] })),
};
