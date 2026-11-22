// South Dakota. Nine rinks in seven cities, each from a page read on the day.
//
// Sioux Falls is the surprise: the city's outdoor-rink page now says Memorial
// and Tuthill parks will not be operating this season, and that city skating is
// only at the refrigerated ribbon at Jacobson Plaza. The six-rink list in older
// news (Campus, Frank Olson, McKennan, Sherman...) is not this season's.
//
// `kind` is 'unknown' everywhere but the Sioux Falls ribbon, which the city
// calls refrigerated. Brookings calls Lions Park a "skating pond", which could be
// a natural pond or a flooded area — the page does not say, so 'unknown'.
// Rapid City says "real ice" and resurfacing, which is not the same as saying
// refrigerated.
const READ = '2026-11-21';
const READ2 = '2026-11-22';

// Batch 2 (2026-11-22): Yankton and Spearfish. Yankton's parks list names an
// outdoor rink at Sertoma Park and an ice area at Tripp Park, both "weather
// permitting", with nothing on kind, boards or price. Spearfish's city page lists
// Madison Ice Rink under hockey and skating; where it is and how the ice is made
// come from a Jan. 2025 KDSJ story (flooded by pump, no mechanical cooling), so
// its hours are last season's and say so.

const SF_CITY = {
  name: 'City of Sioux Falls — Outdoor Ice Skating Rinks',
  url: 'https://www.siouxfalls.gov/activities-recreation/parks-trails/directory/ice-rinks',
  retrieved: READ,
};

const SF_RIBBON = {
  name: 'Explore the Falls — The Ribbon & Warming House',
  url: 'https://www.explorethefalls.org/parks-paths/jacobson-plaza/ribbon',
  retrieved: READ,
};

const RAPID = {
  name: 'Downtown Rapid City — Ice Rink at Main Street Square',
  url: 'https://www.visitrapidcity.com/downtown-rapid-city/main-street-square/ice-rink/',
  retrieved: READ,
};

const ABERDEEN = {
  name: 'City of Aberdeen Parks, Recreation & Forestry — Ice Skating',
  url: 'https://www.aberdeen.sd.us/1378/Youth-Athletic-Activities',
  retrieved: READ,
};

const BROOKINGS = {
  name: 'City of Brookings — Lions Park',
  url: 'https://www.cityofbrookings-sd.gov/Facilities/Facility/Details/Lions-Park-23',
  retrieved: READ,
};

const HURON = {
  name: 'Huron Chamber & Visitors Bureau — Parks & Trails',
  url: 'https://www.huronsd.com/visiting-huron/recreation-entertainment/parks-and-trails/',
  retrieved: READ,
};

const YANKTON = {
  name: 'City of Yankton — Yankton Parks and Greenspaces',
  url: 'https://www.cityofyankton.org/departments/parks-recreation-city-events/yankton-parks',
  retrieved: READ2,
};

const SPEARFISH_CITY = {
  name: 'City of Spearfish Parks, Recreation & Forestry — Sports Venue Locations',
  url: 'https://www.spearfish.gov/305/Sports-Venue-Locations',
  retrieved: READ2,
};

const SPEARFISH_KDSJ = {
  name: 'KDSJ — Ice Rink In Spearfish City Campground Open (Jan. 9, 2025)',
  url: 'https://www.kdsj980.com/2025/01/09/ice-rink-in-spearfish-city-campground-open/',
  retrieved: READ2,
};

const ABERDEEN_HOURS =
  'Opens late December, weather permitting. Warming houses weekdays 4–9 pm, weekends 1–9 pm. Closed at 15 below, at 5 below with 10 mph wind, or with fewer than 5 skaters between 0 and 15 below. A green flag on the hockey rink means open, a red flag closed.';

const ABERDEEN_COST = 'No charge for the outdoor rinks. Skate rental $2 single, $5 family; a limited number of skates.';

/** An Aberdeen park rink. The page says both are used "for hockey or pleasure skating" and flags open/closed on "the hockey rink". */
function abr({ slug, name, address, q, phone }) {
  return {
    id: `us-sd-aberdeen-${slug}`,
    name,
    address,
    city: 'Aberdeen',
    q,
    kind: 'unknown',
    // The page names a hockey rink at each but does not say whether a separate pleasure sheet sits beside it.
    sheets: 1,
    boards: 'full',
    warming_house: true,
    skate_rental: true,
    cost: 'free',
    cost_note: ABERDEEN_COST,
    hours_note: ABERDEEN_HOURS,
    maintainer: 'city',
    phone,
    notes: 'One of the city’s two outdoor rinks, used for hockey and pleasure skating. Hot drinks at the warming house.',
    url: ABERDEEN.url,
    sources: [ABERDEEN],
    status: 'seasonal',
  };
}

export const region = {
  file: 'us-sd',
  region: 'SD',
  country: 'US',
  timezone: 'America/Chicago',
  records: [
    {
      id: 'us-sd-sioux-falls-jacobson-plaza-ribbon',
      name: 'The Ribbon at Jacobson Plaza',
      address: '810 N Phillips Ave',
      city: 'Sioux Falls',
      q: 'Jacobson Plaza, Sioux Falls, South Dakota',
      kind: 'refrigerated',
      sheets: 1,
      boards: 'unknown',
      stick_and_puck: false,
      warming_house: true,
      cost: 'unknown',
      hours_note:
        'Sun 11 am–8 pm, Mon–Thu 4–8 pm, Fri 4–10 pm, Sat 11 am–8 pm. Longer hours over the school holiday break. Closed Thanksgiving and Christmas.',
      maintainer: 'city',
      phone: '605-367-8222',
      notes:
        'A 14,000 sq ft refrigerated skating ribbon in Falls Park West. Skating only: no hockey, no dogs on the ice. The city’s Memorial and Tuthill park rinks are not operating this season, so this is the only city ice.',
      url: SF_RIBBON.url,
      sources: [SF_CITY, SF_RIBBON],
      status: 'seasonal',
    },
    {
      id: 'us-sd-rapid-city-main-street-square',
      name: 'Ice Rink at Main Street Square',
      city: 'Rapid City',
      // The rink page gives no street address; the square is its own feature.
      q: 'Main Street Square, Rapid City, South Dakota',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      skate_rental: true,
      cost: 'fee',
      cost_note:
        'Day pass $10, free for 5 and under with an adult. Skate rental $5. Family pass (4 skaters, 4 rentals) $50. $1 off for military, first responders, seniors and students.',
      hours_note:
        'Opens Nov. 28, noon–8 pm daily, subject to weather and events. Closes below 10°F or below −10°F wind chill.',
      maintainer: 'private',
      phone: '605-716-7979',
      notes:
        'Downtown Rapid City’s outdoor rink under the holiday tree, which it calls the region’s only maintained outdoor rink with real ice. Waiver required each season; free helmets and walkers.',
      url: RAPID.url,
      sources: [RAPID],
      status: 'seasonal',
    },
    abr({
      slug: 'lincoln',
      name: 'Lincoln Outdoor Rink',
      address: '1124 5th Ave SW',
      q: '1124 5th Avenue Southwest, Aberdeen, South Dakota',
      phone: '605-626-7009',
    }),
    abr({
      slug: 'manor-park',
      name: 'Manor Park Outdoor Rink',
      address: '12th Ave NE and Jay St',
      q: 'Manor Park, Aberdeen, South Dakota',
      phone: '605-626-3589',
    }),
    {
      id: 'us-sd-brookings-lions-park',
      name: 'Lions Park Skating Pond',
      address: '1st St. & Orchard Dr.',
      city: 'Brookings',
      q: 'Lions Park, Brookings, South Dakota',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      cost: 'unknown',
      hours_note: 'Park hours sunrise to 11 pm. The page says only that the pond is available in winter.',
      maintainer: 'city',
      phone: '605-692-2708',
      notes:
        'The city lists an outdoor ice skating pond at this small park off Medary Ave., north of the railroad tracks; access is from the alley. There is a park shelter and restrooms, but the page does not call the shelter a warming house.',
      url: BROOKINGS.url,
      sources: [BROOKINGS],
      status: 'seasonal',
    },
    {
      id: 'us-sd-huron-prospect-park',
      name: 'Prospect Park Outdoor Rink (Glide & Slide)',
      address: '1675 Idaho Ave SE',
      city: 'Huron',
      q: 'Prospect Park, Huron, South Dakota',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      warming_house: true,
      cost: 'unknown',
      // The chamber page lists it among Huron's city parks; it does not name who floods the rink.
      maintainer: 'city',
      notes:
        'The Glide & Slide warming house and outdoor rink are in Prospect Park (the Rocket Slide park). The only page found is the chamber’s, undated, with no season, hours or price — check with Huron Parks & Recreation before going.',
      url: HURON.url,
      sources: [HURON],
      status: 'unverified',
    },
    {
      id: 'us-sd-yankton-sertoma-park',
      name: 'Sertoma Park Outdoor Ice Rink',
      address: 'E 19th St & Ferdig St',
      city: 'Yankton',
      q: 'Sertoma Park, Yankton, South Dakota',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      cost: 'unknown',
      hours_note: 'Weather permitting; the city gives no season or hours.',
      maintainer: 'city',
      notes:
        'The city’s parks list includes an outdoor ice rink, weather permitting, at this 28-acre park between 15th and 19th streets. The park has public restrooms; the page does not say whether they are open in winter.',
      url: YANKTON.url,
      sources: [YANKTON],
      status: 'seasonal',
    },
    {
      id: 'us-sd-yankton-tripp-park',
      name: 'Tripp Park Outdoor Skating Area',
      address: 'W 8th St & Broadway Ave',
      city: 'Yankton',
      q: 'Tripp Park, Yankton, South Dakota',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      cost: 'unknown',
      hours_note: 'Weather permitting; the city gives no season or hours.',
      maintainer: 'city',
      notes:
        'The city lists an outdoor ice area for skating, weather permitting, in this 2-acre park on Broadway south of 8th Street. Parking is along the north side of the park in the alley.',
      url: YANKTON.url,
      sources: [YANKTON],
      status: 'seasonal',
    },
    {
      id: 'us-sd-spearfish-madison-ice-rink',
      name: 'Madison Ice Rink',
      city: 'Spearfish',
      // Neither source gives a street address; KDSJ puts it on the south side of the city campground.
      q: 'Spearfish City Campground, Spearfish, South Dakota',
      kind: 'flooded',
      sheets: 1,
      // The city lists it under "Skating (hockey and ice)" and the rink rules mention side boards.
      boards: 'full',
      cost: 'unknown',
      hours_note:
        'Last published hours (Jan. 2025): daily 6 am–10 pm as conditions allow, except Saturdays 8–10 am, reserved for Northern Hills Chinook youth hockey. Signs at the rink say whether it is open.',
      maintainer: 'city',
      notes:
        'A natural-ice rink on the south side of the Spearfish City Campground, flooded by pump from the diversion channel with no mechanical cooling. Hockey and pleasure skating share it, one use at each end. Skaters are asked to clear snow themselves and bring their own firewood for the fire ring.',
      url: SPEARFISH_CITY.url,
      sources: [SPEARFISH_CITY, SPEARFISH_KDSJ],
      status: 'seasonal',
    },
  ],
  pending: [],
};
