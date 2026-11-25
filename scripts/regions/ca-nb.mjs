// New Brunswick. Started 2026-11-25 with the six largest places on the list; the
// other five were added the same day.
//
// Riverview's site refused the fetch, so nothing from it is here. What else is
// missing is written up in scripts/places.mjs under PARTIAL.
const READ = '2026-11-25';

const src = (name, url) => ({ name, url, retrieved: READ });

const MONCTON_SKATE = src('City of Moncton — Public Skating', 'https://www.moncton.ca/en/publicskating');
// The map the city embeds on its Winter Park Conditions page. What was read is
// the conditions list behind it, last updated by the city in March 2026.
const MONCTON_CONDITIONS = src(
  'City of Moncton — Winter Park Conditions (embedded map, entries of March 2026)',
  'https://experience.arcgis.com/experience/2228a888d9aa4a8387fc023e4dd71725/page/winter',
);
const MONCTON_WINTER = src('City of Moncton — Winter Park Conditions', 'https://www.moncton.ca/en/winter-conditions');
const CENTENNIAL = src('City of Moncton — Centennial Park', 'https://www.moncton.ca/en/things-do/parks/centennial-park');
const MAPLETON = src('City of Moncton — Mapleton Park', 'https://www.moncton.ca/en/things-do/parks/mapleton-park');

const SJ_SKATE = src('City of Saint John — Arenas and Skating', 'https://saintjohn.ca/en/parks-and-recreation/arenas-and-skating');
const SJ_FUNDY = src(
  'City of Saint John — Fundy Quay Development and Redesign (construction updates, 2023-2024)',
  'https://shapeyourcitysaintjohn.ca/fundy-quay-development-project',
);
const SJ_LILY = src(
  'City of Saint John — Lily Lake in Rockwood Park is now open for public skating (Feb. 4, 2025)',
  'https://saintjohn.ca/en/news-and-notices/lily-lake-rockwood-park-now-open-public-skating',
);

const FRED = src(
  'City of Fredericton — Arenas & Outdoor Rinks',
  'https://www.fredericton.ca/recreation-leisure/facilities-rentals/arenas-outdoor-rinks',
);
const FRED_OFFICERS = src(
  'City of Fredericton — Fredericton celebrates official winter opening at Officers’ Square Skating Rink (Jan. 17, 2024)',
  'https://www.fredericton.ca/city-government/news/fredericton-celebrates-official-winter-opening-officers-square-skating-rink',
);

const DIEPPE_OVAL = src(
  'Ville de Dieppe — Anneau de glace réfrigérée',
  'https://www.dieppe.ca/fr/explorer-et-s-amuser/arenas-et-patinage/anneau-de-glace-refrigeree/',
);
const DIEPPE_ROTARY = src(
  'Ville de Dieppe — Parc Rotary St-Anselme',
  'https://www.dieppe.ca/fr/explorer-et-s-amuser/parcs-sentiers-et-terrains-sportifs/parc-rotary-st-anselme/',
);

const MIRAMICHI = src(
  'City of Miramichi — Wayne ‘Blackie’ MacDonald honoured with rink renaming (Apr. 23, 2026)',
  'https://www.miramichi.org/press-releases/wayne-macdonald-honoured-with-rink-renaming',
);

const EDM = src(
  'Ville d’Edmundston — Ouverture des patinoires extérieures (15 déc. 2025)',
  'https://edmundston.ca/news/ouverture-des-patinoires-exterieures',
);
const EDM_2025 = src(
  'Ville d’Edmundston — Ouverture de l’anneau de glace et de la patinoire de Rivière-Verte (14 janv. 2025)',
  'https://edmundston.ca/news/ouverture-de-lanneau-de-glace-et-de-la-patinoire-de-riviere-verte',
);
const EDM_PARKS = src(
  'Ville d’Edmundston — Parcs et plein air',
  'https://edmundston.ca/fr/notre-ville/installations-municipales/parcs-plein-air',
);

const BATH_CENTENNIAL = src(
  'City of Bathurst — Skating rink at Centennial Park (Jan. 14, 2026)',
  'https://www.bathurst.ca/en/city-news/617/skating-rink-at-centennial-park',
);
const BATH_WATERFRONT = src(
  'City of Bathurst — Skating rink at La Promenade Waterfront (Jan. 23, 2025)',
  'https://www.bathurst.ca/en/city-news/519/skating-rink-at-la-promenade-waterfront',
);

const CAMP_WINTER = src(
  'Campbellton Regional Community — Aventures hivernales / Winter Adventures (PDF, posted Nov. 16, 2026)',
  'https://nbcampbellton.ca/wp-content/uploads/2026/11/Aventures-hivernales-Campbellton-Winter-Adventures.pdf',
);
const CAMP_TIDE_HEAD = src(
  'Campbellton Regional Community — Rink opening hours, Tide Head area (PDF, 2025)',
  'https://nbcampbellton.ca/wp-content/uploads/2025/01/Heures-de-la-patinoire-Rink-hours-Tide-Head-2025.pdf',
);
const CAMP_GEORGE = src(
  'Campbellton Regional Community — Rink opening hours, Campbellton area (PDF, 2025)',
  'https://nbcampbellton.ca/wp-content/uploads/2025/01/Heures-de-la-patinoire-Rink-hours-Campbellton-2025.pdf',
);
const CAMP_ATHOLVILLE = src(
  'Campbellton Regional Community — Rink opening hours, Atholville area (PDF, 2025)',
  'https://nbcampbellton.ca/wp-content/uploads/2025/01/Heures-de-la-patinoire-Rink-hours-Atholville-2025.pdf',
);
const CAMP_NEWS = src(
  'Campbellton Regional Community — Publications and News Releases (release of Aug. 31, 2026)',
  'https://nbcampbellton.ca/publications/',
);

const QUIS_PARK = src('Town of Quispamsis — Arts & Culture Park', 'https://www.quispamsis.ca/recreation/parks/arts-culture-park/');
const QUIS_RINKS = src('Town of Quispamsis — Ice Rinks', 'https://www.quispamsis.ca/recreation/ice-rinks/');
const QUIS_OPEN = src(
  'Town of Quispamsis — Arts and Culture Park Skating Rink to open TODAY at 5 p.m. (Dec. 16, 2025)',
  'https://www.quispamsis.ca/news-and-notices/posts/arts-and-culture-park-skating-rink-to-open-today-at-5-pm/',
);

const TANTRAMAR = src(
  'Municipality of Tantramar — Ice Hockey and Skating',
  'https://tantramarnb.com/active-living-culture/ice-hockey-and-skating',
);
const TANTRAMAR_WINTERFEST = src(
  'Municipality of Tantramar — Winterfest 2026 brochure (PDF)',
  'https://tantramarnb.com/sites/default/files/2026-02/Winterfest_2026_brochure.pdf',
);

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

const moncton = (rest) => rink({ city: 'Moncton', phone: '506-853-3333', ...rest });

const POSTED = 'The city posts open or closed on its Winter Park Conditions page.';

const fredericton = (rest) =>
  rink({
    city: 'Fredericton',
    sources: [FRED],
    kind: 'natural',
    pickup: true,
    phone: '506-460-2020',
    hours_note: 'The city posts open or closed on its Arenas & Outdoor Rinks page.',
    ...rest,
  });

const SHARED = 'One of the city’s natural outdoor rinks. Hockey is allowed, but players must share the ice with skaters at all times.';

// The December 2025 notice: the skating huts are open during the posted hours.
const edmundston = (rest) =>
  rink({
    city: 'Edmundston',
    sources: [EDM, EDM_2025, EDM_PARKS],
    warming_house: true,
    phone: '506-739-2104',
    ...rest,
  });

const OVAL_HOURS = '2025-26 hours: daily 1–5 p.m. and 6–9 p.m., weather and ice permitting. Closed Dec. 24–26, Dec. 31 and Jan. 1.';
const EDM_HOURS =
  '2025-26 hours: Wed–Fri 6–9 p.m., Sat 1–5 and 6–9 p.m., Sun 1–5 p.m., weather and ice permitting. Closed Dec. 24–26, Dec. 31 and Jan. 1.';
const CABIN = 'A hut for putting skates on is open during the posted hours. Updates are on the recreation department’s Facebook page.';

// Atholville and Tide Head were merged into the Campbellton Regional Community,
// which runs all three of these, so they are filed under Campbellton.
const campbellton = (rest) => rink({ city: 'Campbellton', pickup: true, phone: '506-789-2700', ...rest });

const TURNS = 'Skating and hockey have separate hours; sticks are allowed in skating hours only when nobody is skating. Use at your own risk.';

const ALL = [
  moncton({
    id: 'ca-nb-moncton-ian-fowler-oval',
    name: 'Ian Fowler Oval',
    address: '150 Canada St',
    q: 'Avenir Centre, Moncton',
    sources: [MONCTON_SKATE, MONCTON_CONDITIONS, MONCTON_WINTER],
    pickup: false,
    hours_note: 'Daily 10 a.m. to 10 p.m., mid-November through March, weather permitting.',
    notes: 'An outdoor skating oval at the Avenir Centre; no hockey. The map pin is the arena beside it.',
  }),
  moncton({
    id: 'ca-nb-moncton-centennial-park-kaboom-rink',
    name: 'Kaboom Rink',
    address: 'Centennial Park',
    q: 'Centennial Park, Moncton, New Brunswick',
    sources: [MONCTON_CONDITIONS, MONCTON_WINTER, CENTENNIAL],
    boards: 'full',
    pickup: true,
    hours_note: POSTED,
    notes: 'The outdoor hockey rink in Centennial Park. The map pin is the middle of the park; the city does not say where in it the rink is.',
  }),
  moncton({
    id: 'ca-nb-moncton-centennial-park-muskrat-trail',
    name: 'Muskrat Skating Trail',
    address: 'Centennial Park',
    q: 'Centennial Park, Moncton, New Brunswick',
    sources: [MONCTON_CONDITIONS, MONCTON_WINTER, CENTENNIAL],
    hours_note: POSTED,
    notes: 'An outdoor skating trail, not a hockey rink. The map pin is the middle of the park.',
  }),
  moncton({
    id: 'ca-nb-moncton-victoria-park',
    name: 'Victoria Park Outdoor Rink',
    address: 'Victoria Park',
    q: 'Victoria Park, Moncton, New Brunswick',
    sources: [MONCTON_CONDITIONS, MONCTON_WINTER],
    pickup: false,
    hours_note: POSTED,
    notes: 'A downtown skating rink; the city’s conditions map says no hockey.',
  }),
  moncton({
    id: 'ca-nb-moncton-mapleton-park',
    name: 'Mapleton Park Outdoor Rink',
    address: 'Mapleton Park, off Mapleton Rd',
    q: 'Mapleton Park, Moncton, New Brunswick',
    sources: [MAPLETON, MONCTON_CONDITIONS, MONCTON_WINTER],
    hours_note: POSTED,
    notes: 'Skating at the Rotary Pavilion, off Mapleton Road. The map pin is the middle of the park, not the pavilion.',
  }),

  rink({
    id: 'ca-nb-saint-john-gathering-space',
    name: 'Ihtoli-maqahamok – The Gathering Space Rink',
    address: '1 Market Square',
    city: 'Saint John',
    q: 'The Gathering Space, Saint John, New Brunswick',
    sources: [SJ_SKATE, SJ_FUNDY],
    kind: 'refrigerated',
    cost: 'free',
    cost_note: 'The city says all public skating in Saint John is free.',
    phone: '506-658-4455',
    hours_note: 'Daily 9 a.m. to 9 p.m., weather and conditions permitting.',
    notes: 'An oval rink on the uptown waterfront. "Refrigerated" comes from the city’s construction updates, which describe refrigerant tubing under the slab and an ice rink chiller. Call for ice conditions.',
  }),
  rink({
    id: 'ca-nb-saint-john-lily-lake',
    name: 'Lily Lake',
    address: 'Rockwood Park',
    city: 'Saint John',
    q: 'Lily Lake, Saint John, New Brunswick',
    sources: [SJ_SKATE, SJ_LILY],
    kind: 'lake',
    cost: 'free',
    cost_note: 'The city says all public skating in Saint John is free.',
    phone: '506-658-4455',
    hours_note: 'Dawn until 10 p.m., weather and conditions permitting.',
    notes: 'City crews plow and flood the ice once it is thick enough. Springs in the lake make some areas unsafe: stay inside the designated area and heed the signs. The map pin is the lake, not the skating area.',
  }),

  rink({
    id: 'ca-nb-fredericton-officers-square',
    name: 'Officers’ Square Outdoor Rink',
    address: 'Queen St',
    city: 'Fredericton',
    q: "Officers' Square, Fredericton, New Brunswick",
    sources: [FRED, FRED_OFFICERS],
    kind: 'refrigerated',
    cost_note: 'Skate rentals are free. No admission price is given.',
    lights: true,
    warming_house: true,
    restrooms: true,
    skate_rental: true,
    pickup: false,
    stick_and_puck: false,
    phone: '506-460-2020',
    hours_note: 'Skate rentals Thu–Fri 4:30–9:30 p.m., Sat–Sun 9:30 a.m.–9:30 p.m. Shelter and washrooms open until 9 p.m. Listed as closed on 2026-11-25.',
    notes: 'An artificially chilled downtown rink with a heated shelter. No pucks or sticks; skate counterclockwise. Plastic skating aids and a few helmets to borrow.',
  }),
  fredericton({
    id: 'ca-nb-fredericton-carleton-park',
    name: 'Carleton Park Rink',
    address: 'Union St',
    q: 'Carleton Park, Fredericton, New Brunswick',
    notes: `${SHARED} The map pin is the middle of the park.`,
  }),
  fredericton({
    id: 'ca-nb-fredericton-henry-park',
    name: 'Henry Park Rink',
    address: 'Dobie St',
    q: 'Henry Park, Fredericton, New Brunswick',
    notes: SHARED,
  }),
  fredericton({
    id: 'ca-nb-fredericton-killarney-lake-park',
    name: 'Killarney Lake Park Rink',
    address: 'St Marys St',
    q: 'Killarney Lake Rotary Centennial Lodge, Fredericton',
    notes: `${SHARED} The map pin is the park lodge on St. Marys Street; the city does not say where in the park the rink is.`,
  }),
  fredericton({
    id: 'ca-nb-fredericton-odell-park',
    name: 'Odell Park Rink',
    address: 'Rookwood Ave',
    q: 'Odell Park Lodge, Fredericton, New Brunswick',
    notes: `${SHARED} The map pin is the park lodge near Rookwood Avenue; the city does not say where in the park the rink is.`,
  }),
  fredericton({
    id: 'ca-nb-fredericton-downing-street-park',
    name: 'Downing Street Park Rink',
    address: 'Downing St',
    lights: true,
    notes: SHARED,
  }),
  fredericton({
    id: 'ca-nb-fredericton-islandview-park',
    name: 'Islandview Park Rink',
    address: 'Islandview Dr',
    lights: true,
    notes: SHARED,
  }),
  fredericton({
    id: 'ca-nb-fredericton-lincoln-heights-park',
    name: 'Lincoln Heights Park Rink',
    address: 'Rubin Crt',
    notes: SHARED,
  }),

  rink({
    id: 'ca-nb-dieppe-place-1604-oval',
    name: 'Anneau de glace réfrigérée de la Place 1604',
    address: '333 avenue Acadie',
    city: 'Dieppe',
    q: 'Dieppe City Hall, Dieppe, New Brunswick',
    sources: [DIEPPE_OVAL],
    kind: 'refrigerated',
    cost: 'free',
    cost_note: 'Skates and helmets are lent free.',
    lights: true,
    skate_rental: true,
    pickup: false,
    stick_and_puck: false,
    season: { opens: '11-19' },
    phone: '506-877-7900',
    hours_note: 'Daily 10 a.m. to 9 p.m., closed 1–1:30 and 5–5:30 p.m. for maintenance. Skate loans Fri 6–9 p.m., Sat–Sun 12:30–5 p.m., Nov. 20, 2026 to Mar. 7, 2027.',
    notes: 'A refrigerated loop over 140 m (459 ft) long and 5 m (16 ft) wide, 7 m at the ends, with music. Runs to March. No sticks or pucks. Children 12 and under need a certified helmet. Unsupervised. The oval is behind city hall, which is where the map pin is.',
  }),
  rink({
    id: 'ca-nb-dieppe-rotary-st-anselme-park',
    name: 'Parc Rotary St-Anselme',
    address: '505 chemin Melanson',
    city: 'Dieppe',
    q: 'Rotary St-Anselme Park, Dieppe, New Brunswick',
    sources: [DIEPPE_ROTARY],
    phone: '506-877-7946',
    hours_note: 'The park is open daily 8 a.m. to 10 p.m.',
    notes: 'The city lists outdoor skating here in winter and says nothing else about the ice, including how many rinks there are. The map pin is the middle of the park.',
  }),

  rink({
    id: 'ca-nb-miramichi-wayne-macdonald-outdoor-rink',
    name: 'Wayne MacDonald Outdoor Rink',
    address: 'Howard St, Chatham',
    city: 'Miramichi',
    sources: [MIRAMICHI],
    kind: 'flooded',
    notes: 'The former Chatham outdoor rink, renamed in 2026 for the volunteer who flooded it, shovelled it and painted its boards for two decades. The city does not say who looks after it now.',
  }),

  edmundston({
    id: 'ca-nb-edmundston-bill-turgeon-oval',
    name: 'Anneau de glace du Stade Bill-Turgeon',
    address: 'Stade Bill-Turgeon, Parc du Petit-Sault',
    q: 'Stade Bill-Turgeon, Edmundston',
    phone: '506-737-6768',
    hours_note: OVAL_HOURS,
    notes: `An outdoor ice oval at the ball park, not a hockey rink. ${CABIN} The map pin is the ball field.`,
  }),
  edmundston({
    id: 'ca-nb-edmundston-bill-turgeon-rink',
    name: 'Patinoire du Stade Bill-Turgeon',
    address: 'Stade Bill-Turgeon, Parc du Petit-Sault',
    q: 'Stade Bill-Turgeon, Edmundston',
    phone: '506-737-6768',
    hours_note: OVAL_HOURS,
    notes: `A rink in the middle of the ice oval. The city does not say whether hockey is allowed on it. ${CABIN} The map pin is the ball field.`,
  }),
  edmundston({
    id: 'ca-nb-edmundston-parc-mgr-eymard-desjardins',
    name: 'Patinoire du parc Mgr-Eymard-Desjardins',
    address: 'Verret',
    q: 'parc Eymard-Desjardins Park, Edmundston',
    phone: '506-737-6787',
    hours_note: EDM_HOURS,
    notes: `The neighbourhood rink in Verret. ${CABIN} The map pin is the middle of the park.`,
  }),
  edmundston({
    id: 'ca-nb-edmundston-parc-boucher-office',
    name: 'Patinoire du parc Boucher-Office',
    address: 'Edmundston-Nord',
    phone: '506-737-6769',
    hours_note: EDM_HOURS,
    notes: `The neighbourhood rink in Edmundston-Nord. ${CABIN}`,
  }),
  edmundston({
    id: 'ca-nb-edmundston-parc-de-la-raquoise',
    name: 'Patinoire du parc de la Raquoise',
    address: 'Iroquois',
    phone: '506-737-6765',
    hours_note: EDM_HOURS,
    notes: `The neighbourhood rink in Iroquois, in the Saint-Basile sector. ${CABIN}`,
  }),
  edmundston({
    id: 'ca-nb-edmundston-levio-clavette',
    name: 'Patinoire Lévio-Clavette',
    address: 'Rivière-Verte',
    sources: [EDM, EDM_2025],
    hours_note: EDM_HOURS,
    notes: `The neighbourhood rink in Rivière-Verte. ${CABIN}`,
  }),

  rink({
    id: 'ca-nb-bathurst-centennial-park',
    name: 'Centennial Park Outdoor Rink',
    address: 'Centennial Park',
    city: 'Bathurst',
    q: 'Centennial Park, Bathurst, New Brunswick',
    sources: [BATH_CENTENNIAL],
    maintainer: 'volunteer',
    notes: 'City parks staff set the ice up and volunteers look after it from there. Announced open Jan. 14 in 2026; nothing is posted yet for 2026-27. Helmets are encouraged. Use at your own risk. The map pin is the middle of the park.',
  }),
  rink({
    id: 'ca-nb-bathurst-promenade-waterfront',
    name: 'La Promenade Waterfront Skating Rink',
    address: 'La Promenade Waterfront',
    city: 'Bathurst',
    sources: [BATH_WATERFRONT],
    status: 'unverified',
    notes: 'The waterfront gazebo, turned into a skating rink in winter 2024-25. No city notice about it was found for 2025-26.',
  }),

  campbellton({
    id: 'ca-nb-campbellton-tide-head',
    name: 'Tide Head Outdoor Rink',
    address: '11 Mountain St, Tide Head',
    q: 'Tide Head Rink',
    sources: [CAMP_WINTER, CAMP_TIDE_HEAD, CAMP_NEWS],
    boards: 'full',
    hours_note: '2025 hours: skating 1–3 and 5:30–6:30 p.m., hockey 3–4:30 and 6:30–9 p.m. Building closed Mon–Tue, and 4:30–5:30 p.m. Wed–Sun.',
    notes: `${TURNS} An Aug. 2026 release announced new hockey boards and asphalt here; it does not say when.`,
  }),
  campbellton({
    id: 'ca-nb-campbellton-george-street',
    name: 'Campbellton Outdoor Rink',
    address: '39 George St',
    sources: [CAMP_WINTER, CAMP_GEORGE],
    hours_note: '2025 hours: skating Mon–Tue 1:15–3 p.m., Wed–Sun 1–3 and 5:30–6:30 p.m.; hockey Mon–Tue 3–4:30 p.m., Wed–Sun 3–4:30 and 6:30–9 p.m. Building closed Mon–Tue, and 4:30–5:30 p.m. Wed–Sun.',
    notes: `${TURNS} The 2025 hours sheet gives 39 George Street; the 2026 winter brochure says Arran Street.`,
  }),
  campbellton({
    id: 'ca-nb-campbellton-atholville',
    name: 'Atholville Outdoor Rink',
    address: '104 Mair St, Atholville',
    sources: [CAMP_WINTER, CAMP_ATHOLVILLE],
    hours_note: '2025 hours: skating 1–3 and 5:30–6:30 p.m., hockey 3–4:30 and 6:30–9 p.m. Building closed Wed–Thu, and 4:30–5:30 p.m. Fri–Tue.',
    notes: TURNS,
  }),

  rink({
    id: 'ca-nb-quispamsis-arts-culture-park',
    name: 'Arts & Culture Park Outdoor Skating Rink',
    address: '12 Landing Ct',
    city: 'Quispamsis',
    q: 'Arts and Culture Park, Quispamsis',
    sources: [QUIS_PARK, QUIS_RINKS, QUIS_OPEN],
    nets: false,
    restrooms: true,
    pickup: false,
    stick_and_puck: false,
    phone: '506-848-5900',
    hours_note: 'Daily 10 a.m. to 10 p.m., weather permitting. Opened Dec. 16 in 2025.',
    notes: 'The cement pad in front of the outdoor stage, iced over when the weather allows. Hockey sticks, pucks and nets are prohibited. Washrooms and changerooms on site, and a webcam. The map pin is the middle of the park.',
  }),

  rink({
    id: 'ca-nb-dorchester-outdoor-rink',
    name: 'Dorchester Outdoor Rink',
    address: '11 School St',
    city: 'Dorchester',
    q: '[leisure=pitch] School Street, Dorchester, New Brunswick',
    sources: [TANTRAMAR, TANTRAMAR_WINTERFEST],
    pickup: true,
    notes: 'Built each winter, weather permitting, and looked after by Tantramar staff; the municipality names shinny here. The map pin is the winter ice hockey pitch that OpenStreetMap shows on School Street.',
  }),
];

/** Sourced, but there is nothing to geocode that would land on the rink. */
const BLOCKED = {
  'ca-nb-fredericton-downing-street-park':
    'Not in OpenStreetMap by name. The city gives only "Downing ST", which comes back as two separate pieces of street.',
  'ca-nb-fredericton-islandview-park':
    'Neither the park nor Islandview Drive is in OpenStreetMap under that name. The city gives no house number.',
  'ca-nb-fredericton-lincoln-heights-park':
    'Neither the park nor Rubin Court is in OpenStreetMap under that name. The city gives no house number.',
  'ca-nb-miramichi-wayne-macdonald-outdoor-rink':
    'Not in OpenStreetMap by name. The city says only "Howard Street", which comes back as two pieces of street about 500 m apart.',
  'ca-nb-edmundston-parc-boucher-office':
    'Not in OpenStreetMap by name. A "parc Edmundston-nord" is, but nothing says it is the same park. The city gives no address.',
  'ca-nb-edmundston-parc-de-la-raquoise': 'Not in OpenStreetMap by name. The city gives no address.',
  'ca-nb-edmundston-levio-clavette': 'Not in OpenStreetMap by name. The city gives no address, only Rivière-Verte.',
  'ca-nb-bathurst-promenade-waterfront':
    'Neither La Promenade Waterfront nor its gazebo is in OpenStreetMap by name, and the city gives no address. Also confirm it still runs.',
  'ca-nb-campbellton-george-street':
    '39 George Street comes back as the whole street, and Arran Street as three pieces. No rink is mapped at either.',
  'ca-nb-campbellton-atholville': '104 Mair Street comes back as the whole street. No rink is mapped on it.',
};

export const region = {
  file: 'ca-nb',
  region: 'NB',
  country: 'CA',
  timezone: 'America/Moncton',
  records: ALL.filter((r) => !BLOCKED[r.id]),
  pending: ALL.filter((r) => BLOCKED[r.id]).map((r) => ({ ...r, region: 'NB', country: 'CA', blocked_on: BLOCKED[r.id] })),
};
