// Iowa. Every record here is read from the city's own parks page.
//
// What the pages do and do not say:
//   - Des Moines' ice-skating page names exactly two places: Greenwood Park's
//     pond and Brenton Skating Plaza. Older round-ups also list MacRae and
//     Witmer park ponds; the city page no longer does, so they are not here
//     (see PARTIAL in scripts/places.mjs).
//   - Brenton's page talks about "ice building" but never says refrigerated,
//     so `kind` is 'unknown'.
//   - Cedar Rapids builds one rink, on the Hughes Park basketball court. Its
//     page gives no price, so `cost` is 'unknown' even though round-ups call it
//     free.
//   - Dubuque's page says the rink has "two goals for hockey games" but does not
//     call it a hockey rink or mention boards. "Free skating" there means open
//     skating, not a price, so `cost` is 'unknown'.
//   - `boards` is 'none' wherever the page is silent, following the
//     Connecticut records; no page here describes boards.
//
// Davenport and Waterloo have no current city page for outdoor ice — both are
// in CLOSED in scripts/places.mjs with what was checked.
//
// Batch 2 (read 2026-11-22):
//   - Ames' River Valley Park page names two portable rinks, "one for figure
//     skating and one for hockey". Only the hockey one gets `boards: 'full'`.
//     The page says there are no skate rentals.
//   - Marion's Ice Loop page says the loop is refrigerated, so `kind` is
//     'refrigerated'. It prices skate rental but not skating, so `cost` is
//     'unknown'. Marion's park list names an ice rink at Thomas/Legion Park
//     and gives nothing more.
//   - Sioux City's Cone Park facility page lists a 5,400 sq ft winter rink with
//     no price, so `cost` is 'unknown'.
//   - Mason City lists Ray Rorick Park under Hockey/Ice Skating, and the park
//     page says it has "a skating rink". It says nothing else about it.
// Council Bluffs is in CLOSED, and Cedar Falls (a Gateway Park rink, but only
// in a 2023 newsletter) is in PARTIAL.
const READ = '2026-11-21';
const READ2 = '2026-11-22';

const AMES_RIVER_VALLEY = {
  name: 'City of Ames Parks and Recreation — River Valley Park',
  url: 'https://www.cityofames.org/My-Government/Departments/Parks-and-Recreation/Parks/River-Valley-Park',
  retrieved: READ2,
};

const MARION_ICE_LOOP = {
  name: 'City of Marion Parks & Recreation — Ice Loop',
  url: 'https://www.cityofmarion.org/recreation/parks-recreation/ice-loop',
  retrieved: READ2,
};

const MARION_PARKS = {
  name: 'City of Marion Parks & Recreation — Park Amenities',
  url: 'https://www.cityofmarion.org/recreation/parks-recreation/parks/park-amenities',
  retrieved: READ2,
};

const SC_CONE = {
  name: 'City of Sioux City — Cone Park',
  url: 'https://www.sioux-city.org/Facilities/Facility/Details/Cone-Park-39',
  retrieved: READ2,
};

const MC_SKATING = {
  name: 'City of Mason City Recreation — Hockey/Ice Skating',
  url: 'https://www.masoncity.net/48945/hockeyice-skating',
  retrieved: READ2,
};

const MC_RORICK = {
  name: 'City of Mason City Parks — Ray Rorick Park',
  url: 'https://www.masoncity.net/48681/ray-rorick-park',
  retrieved: READ2,
};

const AMES_NOTE =
  'Portable rink set up in winter on the south side of 13th Street, open weather permitting. No skate rentals or concessions.';

const DSM_ICE = {
  name: 'City of Des Moines Parks and Recreation — Ice Skating',
  url: 'https://www.dsm.city/Ice_skating53.php',
  retrieved: READ,
};

const DSM_GREENWOOD = {
  name: 'City of Des Moines — Greenwood Park',
  url: 'https://www.dsm.city/Greenwood_Park378.php',
  retrieved: READ,
};

const DSM_BRENTON = {
  name: 'City of Des Moines — Brenton Skating Plaza',
  url: 'https://www.dsm.city/departments/parks_recreation/brenton_skating_plaza/index.php',
  retrieved: READ,
};

const CR_WINTER = {
  name: 'City of Cedar Rapids Parks & Recreation — Winter Recreation',
  url: 'https://cedar-rapids.org/residents/parks_and_recreation/winter_recreation.php',
  retrieved: READ,
};

const IC_CITY_PARK = {
  name: 'City of Iowa City Parks — City Park',
  url: 'https://www.icgov.org/Home/Components/FacilityDirectory/FacilityDirectory/26/252',
  retrieved: READ,
};

const IC_TRUEBLOOD = {
  name: 'City of Iowa City Parks — Terry Trueblood Recreation Area',
  url: 'https://www.icgov.org/Home/Components/FacilityDirectory/FacilityDirectory/86/252?npage=2',
  retrieved: READ,
};

const DBQ_WINTER = {
  name: 'City of Dubuque Parks & Recreation — Winter Outdoor Opportunities',
  url: 'https://cityofdubuque.org/2143/Winter-Outdoor-Opportunities',
  retrieved: READ,
};

const DSM_FLAG =
  'Staff check the ice thickness and post a green flag when it is safe to skate; a red flag means skating is not advised.';

export const region = {
  file: 'us-ia',
  region: 'IA',
  country: 'US',
  timezone: 'America/Chicago',
  records: [
    {
      id: 'us-ia-des-moines-brenton-skating-plaza',
      name: 'Brenton Skating Plaza',
      city: 'Des Moines',
      // The city page gives no street address; ask for the venue by name.
      q: 'Brenton Skating Plaza, Des Moines, Iowa',
      kind: 'unknown',
      sheets: 1,
      boards: 'none',
      skate_rental: true,
      cost: 'fee',
      cost_note:
        'Adults (13+) $12, children 6–12 and seniors 60+ $8, 5 and under $3; skate rental $6 a pair. Des Moines residents get a discount with proof of address.',
      hours_note:
        'Open November to March. Closed for the day at 60–65°F, and when the forecast is under 5°F or wind chill below 0°F for most of the open hours; opens at sundown at 55–59°F.',
      maintainer: 'city',
      notes:
        'An outdoor rink on the Principal Riverwalk downtown, run by Des Moines Parks and Recreation since 2006. Private rentals are available.',
      url: DSM_BRENTON.url,
      sources: [DSM_BRENTON, DSM_ICE],
      status: 'seasonal',
    },
    {
      id: 'us-ia-des-moines-greenwood-park-pond',
      name: 'Greenwood Park Pond',
      address: '100 45th St',
      city: 'Des Moines',
      // A house number on 45th Street risks a street midpoint; the pond is in the park.
      q: 'Greenwood Park, Des Moines, Iowa',
      kind: 'pond',
      sheets: 1,
      boards: 'none',
      cost: 'unknown',
      hours_note: DSM_FLAG,
      maintainer: 'city',
      phone: '515-237-1386',
      notes:
        'Skating on the park pond when the city says the ice is thick enough. The park page carries the current flag.',
      url: DSM_GREENWOOD.url,
      sources: [DSM_GREENWOOD, DSM_ICE],
      status: 'seasonal',
    },
    {
      id: 'us-ia-cedar-rapids-hughes-park',
      name: 'Hughes Park Ice Rink',
      address: '2100 Wilson Ave. SW',
      city: 'Cedar Rapids',
      q: 'Hughes Park, Cedar Rapids, Iowa',
      kind: 'unknown',
      sheets: 1,
      boards: 'none',
      cost: 'unknown',
      hours_note: 'Open as weather allows; the city posts openings on its Parks and Recreation Facebook page.',
      maintainer: 'city',
      phone: '319-286-5566',
      notes:
        'A rink on the park basketball court, unsupervised. When it is open the city’s Rollin’ Rec program sometimes visits with loaner skates and push trainers, first come first served.',
      url: CR_WINTER.url,
      sources: [CR_WINTER],
      status: 'seasonal',
    },
    {
      id: 'us-ia-iowa-city-city-park-ponds',
      name: 'City Park Ponds',
      address: '200 E. Park Rd',
      city: 'Iowa City',
      q: 'City Park, Iowa City, Iowa',
      kind: 'pond',
      sheets: 1,
      boards: 'none',
      cost: 'unknown',
      hours_note: 'Ice condition updates at rainoutline.com or 319-346-7080.',
      maintainer: 'city',
      phone: '319-346-7080',
      notes:
        'The city lists outdoor ice skating on the City Park ponds, but the same page, undated, says the ponds are closed for the season because water flowing under the ice leaves weak spots. Check before going on.',
      url: IC_CITY_PARK.url,
      sources: [IC_CITY_PARK],
      status: 'unverified',
    },
    {
      id: 'us-ia-iowa-city-terry-trueblood-lake',
      name: 'Terry Trueblood Recreation Area Lake',
      address: '579 McCollister Blvd',
      city: 'Iowa City',
      q: 'Terry Trueblood Recreation Area, Iowa City, Iowa',
      kind: 'lake',
      sheets: 1,
      boards: 'none',
      cost: 'unknown',
      hours_note: 'Ice status updates at rainoutline.com or 319-356-5100.',
      maintainer: 'city',
      phone: '319-356-5100',
      notes: 'Ice skating on the lake is one of the park’s listed amenities. The page gives no hours or price.',
      url: IC_TRUEBLOOD.url,
      sources: [IC_TRUEBLOOD],
      status: 'seasonal',
    },
    {
      id: 'us-ia-dubuque-allison-henderson-park',
      name: 'Allison-Henderson Park Rink',
      address: 'North Grandview Ave. and Loras Blvd.',
      city: 'Dubuque',
      q: 'Allison-Henderson Park, Dubuque, Iowa',
      kind: 'unknown',
      sheets: 1,
      boards: 'none',
      nets: true,
      lights: true,
      restrooms: false,
      cost: 'unknown',
      hours_note:
        'Daily 9 am – 9:30 pm. Lights 4–9:30 pm; the switch is on a gray utility box along Nowata Street.',
      maintainer: 'city',
      notes:
        'Dubuque’s lighted outdoor rink, unsupervised and first come first served. Two goals for hockey; also used for open skating. No restrooms.',
      url: DBQ_WINTER.url,
      sources: [DBQ_WINTER],
      status: 'seasonal',
    },
    {
      id: 'us-ia-ames-river-valley-park-hockey',
      name: 'River Valley Park Hockey Rink',
      address: '725 E 13th St',
      city: 'Ames',
      q: 'River Valley Park, Ames, Iowa',
      kind: 'unknown',
      sheets: 1,
      boards: 'full',
      skate_rental: false,
      cost: 'unknown',
      hours_note: 'Park hours 6 am – 10:30 pm daily; the rink is open weather permitting.',
      maintainer: 'city',
      phone: '515-239-5350',
      notes: `The hockey one of the park’s two portable rinks. ${AMES_NOTE}`,
      url: AMES_RIVER_VALLEY.url,
      sources: [AMES_RIVER_VALLEY],
      status: 'seasonal',
    },
    {
      id: 'us-ia-ames-river-valley-park-figure',
      name: 'River Valley Park Skating Rink',
      address: '725 E 13th St',
      city: 'Ames',
      q: 'River Valley Park, Ames, Iowa',
      kind: 'unknown',
      sheets: 1,
      boards: 'none',
      skate_rental: false,
      cost: 'unknown',
      hours_note: 'Park hours 6 am – 10:30 pm daily; the rink is open weather permitting.',
      maintainer: 'city',
      phone: '515-239-5350',
      notes: `The figure-skating one of the park’s two portable rinks. ${AMES_NOTE}`,
      url: AMES_RIVER_VALLEY.url,
      sources: [AMES_RIVER_VALLEY],
      status: 'seasonal',
    },
    {
      id: 'us-ia-marion-ice-loop',
      name: 'Central Plaza Ice Loop',
      address: '1001 7th Avenue',
      city: 'Marion',
      q: '1001 7th Avenue, Marion, Iowa',
      kind: 'refrigerated',
      sheets: 1,
      boards: 'none',
      skate_rental: true,
      cost: 'unknown',
      cost_note:
        'The page prices skate rental only: $8 a pair for ages 5 and up, free for 4 and under. It gives no price for skating itself.',
      hours_note:
        'Season Nov. 28, 2026 to February 2027. Open daily for skating, ice permitting. The Skate Shack (rentals, warming house) is staffed Wed–Thu 5–8 pm, Fri 5–9 pm, Sat noon–9 pm and Sun noon–6 pm, and is closed Mon–Tue. Closes at 60–65°F, and when it is under 5°F or the wind chill is below 0°F; opens at sundown at 55–59°F. Weather hotline 319-200-1274.',
      maintainer: 'city',
      phone: '319-447-3590',
      notes:
        'A refrigerated skating loop in the Central Plaza in Uptown Marion. Concessions, a warming house in the Depot and fire pits are available when the Skate Shack is open.',
      url: MARION_ICE_LOOP.url,
      sources: [MARION_ICE_LOOP],
      status: 'seasonal',
    },
    {
      id: 'us-ia-marion-thomas-legion-park',
      name: 'Thomas/Legion Park Ice Rink',
      address: '343 Marion Blvd',
      city: 'Marion',
      q: 'Thomas Park, Marion, Iowa',
      kind: 'unknown',
      sheets: 1,
      boards: 'none',
      cost: 'unknown',
      maintainer: 'city',
      notes:
        'The city’s park list names an ice rink among Thomas/Legion Park’s amenities, along with a sledding hill and restrooms. It gives no hours or other details.',
      url: MARION_PARKS.url,
      sources: [MARION_PARKS],
      status: 'seasonal',
    },
    {
      id: 'us-ia-sioux-city-cone-park',
      name: 'Cone Park Ice Rink',
      address: '3800 Line Drive',
      city: 'Sioux City',
      q: 'Cone Park, Sioux City, Iowa',
      kind: 'unknown',
      sheets: 1,
      boards: 'none',
      cost: 'unknown',
      maintainer: 'city',
      phone: '712-279-6126',
      notes:
        'A 5,400 sq ft winter skating rink beside the Cone Park tubing hill, with a lodge, concessions and an outdoor fire pit. In summer the same pad is a splash pad.',
      url: SC_CONE.url,
      sources: [SC_CONE],
      status: 'seasonal',
    },
    {
      id: 'us-ia-mason-city-ray-rorick-park',
      name: 'Ray Rorick Park Skating Rink',
      address: '1090 15th St SW',
      city: 'Mason City',
      q: 'Ray Rorick Park, Mason City, Iowa',
      kind: 'unknown',
      sheets: 1,
      boards: 'none',
      cost: 'unknown',
      hours_note: 'Park hours 6 am – 11 pm.',
      maintainer: 'city',
      notes:
        'The city lists Ray Rorick Park under hockey and ice skating, and the park page says it has a skating rink. It says nothing more about the rink.',
      url: MC_RORICK.url,
      sources: [MC_RORICK, MC_SKATING],
      status: 'seasonal',
    },
  ],
  pending: [],
};
