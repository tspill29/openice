// New Jersey. Two of the first six places have outdoor ice with a current page
// behind it: Jersey City (Newport Skates, a private waterfront rink) and
// Montclair (two township ponds, Edgemont and Yantacaw).
//
// `kind` is 'pond' for the Montclair ponds: the township's parks table lists
// each park's pond and lists ice skating among its activities. It says nothing
// about chilling or flooding. Newport's page does not say how its ice is made,
// so it is 'unknown'.
// `boards` is 'unknown' throughout — no page calls any of these a hockey rink.
// `cost` is 'unknown' throughout: Newport sells tickets but its page gives no
// price, and the Montclair table names no fee.
//
// Montclair is a township; the schema has no township maintainer, so the ponds
// are recorded as 'city' (the municipality).
const READ = '2026-11-21';

const NEWPORT = {
  name: 'Newport Skates — Seasonal Ice Rink on the Jersey City Waterfront',
  url: 'https://www.newportskates.com/',
  retrieved: READ,
};

const MONTCLAIR_PARKS = {
  name: 'Township of Montclair, Recreation & Cultural Affairs — Parks and Park Facilities',
  url: 'https://www.montclairnjusa.org/Government/Departments/Recreation-Cultural-Affairs/Parks-and-Park-Facilities',
  retrieved: READ,
};

// Second batch (2026-11-22): Toms River, Cherry Hill, Paramus and Ridgewood.
// Summit and Mahwah have no standing outdoor ice on their town pages (see
// scripts/places.mjs CLOSED). Glen Rock's pond comes in on the same county page
// as Ridgewood's Wild Duck Pond.
//
// The county park ponds and Kings Pond are 'pond': the pages list a pond and
// skating "when conditions allow" / "when permitted". Nothing says flooded or
// chilled for Winding River, WinterFest or Winter Wonderland, so those are
// 'unknown'. No page calls any of these a hockey rink, so `boards` stays
// 'unknown'.
const READ2 = '2026-11-22';

const WINDING_RIVER = {
  name: 'Toms River Township Recreation — Winding River Rink',
  url: 'https://www.tomsrivertownship.com/213/Winding-River-Rink',
  retrieved: READ2,
};

const WINDING_RIVER_FEES = {
  name: 'Toms River Township — Winding River Skating Center fee flyer (PDF)',
  url: 'https://www.tomsrivertownship.com/DocumentCenter/View/11588/FEE-FLYER',
  retrieved: READ2,
};

const WINTERFEST = {
  name: 'Camden County Parks — WinterFest Ice Skating at Cooper River',
  url: 'https://www.camdencounty.com/service/parks/winterfest-ice-skating-cooper-river/',
  retrieved: READ2,
};

const WONDERLAND = {
  name: "Bergen County's Winter Wonderland (Bergen County Department of Parks)",
  url: 'https://www.bergencountywinterwonderland.com/',
  retrieved: READ2,
};

const WONDERLAND_FAQ = {
  name: "Bergen County's Winter Wonderland — FAQ's and Location",
  url: 'https://www.bergencountywinterwonderland.com/faq-s-and-location',
  retrieved: READ2,
};

const SADDLE_RIVER = {
  name: 'Bergen County Department of Parks — Saddle River County Park',
  url: 'https://bergencountynj.gov/bergen-county-department-of-parks/saddle-river-county-park/',
  retrieved: READ2,
};

const KINGS_POND = {
  name: 'Village of Ridgewood Parks — Kings Pond Park',
  url: 'https://www.ridgewoodnj.net/Facilities/Facility/Details/KingsPondPark-13',
  retrieved: READ2,
};

export const region = {
  file: 'us-nj',
  region: 'NJ',
  country: 'US',
  timezone: 'America/New_York',
  records: [
    {
      id: 'us-nj-jersey-city-newport-skates',
      name: 'Newport Skates',
      address: '95 River Drive S.',
      city: 'Jersey City',
      q: '95 River Drive South, Jersey City, New Jersey',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      skate_rental: true,
      restrooms: true,
      cost: 'unknown',
      cost_note: 'Tickets are sold online and on site; walk-ins are allowed. The page gives no price.',
      hours_note:
        'Opens Nov. 23. Mon–Thu 4–8:30 pm, Fri 4–10 pm, Sat 10 am–9:30 pm, Sun 10 am–7 pm, with extended hours on some school holidays. May close for weather or ice conditions; closures are posted on Instagram. A waiver is required.',
      maintainer: 'private',
      phone: '201-626-7465',
      notes:
        'A seasonal outdoor rink on the Newport waterfront, off Washington Blvd. Parking at the River Market Garage, 20 North Blvd. Restrooms by the check-in desk; ramps and elevator access.',
      url: NEWPORT.url,
      sources: [NEWPORT],
      status: 'seasonal',
    },
    {
      id: 'us-nj-montclair-edgemont-pond',
      name: 'Edgemont Park pond',
      address: 'Valley Rd.',
      city: 'Montclair',
      q: 'Edgemont Memorial Park, Montclair, New Jersey',
      kind: 'pond',
      sheets: 1,
      boards: 'unknown',
      restrooms: true,
      cost: 'unknown',
      maintainer: 'city',
      notes:
        'The township parks table lists a pond and ice skating at Edgemont Park (15.5 acres), with a shelter house that has restrooms and a kitchen.',
      url: MONTCLAIR_PARKS.url,
      sources: [MONTCLAIR_PARKS],
      status: 'seasonal',
    },
    {
      id: 'us-nj-montclair-yantacaw-pond',
      name: 'Yantacaw Park pond',
      address: 'Club Rd.',
      city: 'Montclair',
      q: 'Yantacaw Brook Park, Montclair, New Jersey',
      kind: 'pond',
      sheets: 1,
      boards: 'unknown',
      cost: 'unknown',
      maintainer: 'city',
      notes: 'The township parks table lists a pond at Yantacaw Park (11.5 acres) and ice skating among its activities.',
      url: MONTCLAIR_PARKS.url,
      sources: [MONTCLAIR_PARKS],
      status: 'seasonal',
    },
    {
      id: 'us-nj-toms-river-winding-river-outdoor',
      name: 'Winding River Rink (outdoor sheet)',
      address: '1211 Whitesville Rd.',
      city: 'Toms River',
      q: '1211 Whitesville Road, Toms River, New Jersey',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      skate_rental: true,
      cost: 'fee',
      cost_note:
        'The skating center fee flyer lists public-session admission (resident adult $9, non-resident $11; child 6 and under $6/$8; seniors $6/$7; skate rental $5). It does not say whether the outdoor sheet is priced the same.',
      hours_note: 'The township lists the building open every day from 9 am, with closing times and public sessions on its rink calendar.',
      maintainer: 'city',
      phone: '732-244-0720',
      notes:
        'Toms River Township runs an outdoor ice rink beside a newer indoor rink here. The township page lists public skating, youth and adult hockey leagues and figure skating at the rinks without saying which happen outdoors.',
      url: WINDING_RIVER.url,
      sources: [WINDING_RIVER, WINDING_RIVER_FEES],
      status: 'seasonal',
    },
    {
      id: 'us-nj-cherry-hill-winterfest-cooper-river',
      name: 'WinterFest Ice Skating at Cooper River Park',
      address: 'Cuthbert Blvd. & Park Dr., Cooper River Park',
      city: 'Cherry Hill',
      q: 'Cooper River Park, Cherry Hill, New Jersey',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      skate_rental: true,
      cost: 'fee',
      cost_note:
        'Adults $9, kids 4–12 $7, seniors and veterans $6, 3 and under free; skate rental $6, sharpening $6.50. The same page also carries an older price table (adults $7, rental $4); these are the prices listed beside the 2026-27 dates.',
      season: { opens: '11-27', closes: '02-21' },
      hours_note:
        'Nov. 27, 2026 – Feb. 21, 2027. Thu 5–9 pm, Fri 5–10 pm, Sat noon–10 pm, Sun noon–9 pm; closed Mon–Wed. Christmas Eve noon–5 pm, closed Christmas Day; holiday week Dec. 26–30 noon–10 pm. Weather closures are posted on Facebook.',
      maintainer: 'private',
      phone: '856-269-7133',
      notes:
        'Presented by the Camden County Board of Commissioners and operated and maintained by Masso’s Event Rentals. The phone is for parties and private rentals.',
      url: WINTERFEST.url,
      sources: [WINTERFEST],
      status: 'seasonal',
    },
    {
      id: 'us-nj-paramus-van-saun-winter-wonderland',
      name: "Bergen County's Winter Wonderland",
      address: '216 Forest Ave., Van Saun County Park',
      city: 'Paramus',
      q: 'Van Saun County Park, Paramus, New Jersey',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      skate_rental: true,
      cost: 'fee',
      cost_note:
        'Everyone entering during Winter Wonderland hours needs a ticket; during open-skate sessions only skaters do. Skating is in sessions of about 90 minutes. Skate rental $5. The site gives no 2026-27 ticket price.',
      season: { opens: '11-27' },
      hours_note:
        'Returns Friday, Nov. 27, 2026. The site gives no closing date or hours for this season; sessions are on its calendar. Closed when weather makes the ice unsafe.',
      maintainer: 'county',
      notes:
        'A seasonal open-air rink in Van Saun County Park, run by the Bergen County Department of Parks with a carousel, beer and wine garden and food. The ice bumper cars are on a separate indoor synthetic rink.',
      url: WONDERLAND.url,
      sources: [WONDERLAND, WONDERLAND_FAQ],
      status: 'seasonal',
    },
    {
      id: 'us-nj-ridgewood-kings-pond',
      name: 'Kings Pond Park',
      address: '341 Lakeview Dr.',
      city: 'Ridgewood',
      // No Kings Pond feature in OSM; the village's own address resolves to the house point.
      q: '341 Lakeview Drive, Ridgewood, New Jersey',
      kind: 'pond',
      sheets: 1,
      boards: 'unknown',
      cost: 'unknown',
      hours_note: 'Village parks are open sunrise to sunset.',
      maintainer: 'city',
      phone: '201-670-5565',
      notes:
        'The village lists "ice skating when permitted" on the pond at this 27-acre park, which connects to Gypsy Pond. Village Parks and Recreation decides when the ice is open.',
      url: KINGS_POND.url,
      sources: [KINGS_POND],
      status: 'seasonal',
    },
    {
      id: 'us-nj-ridgewood-wild-duck-pond',
      name: 'Wild Duck Pond (Saddle River County Park)',
      address: 'E. Ridgewood Ave.',
      city: 'Ridgewood',
      q: 'Wild Duck Pond, Ridgewood, New Jersey',
      kind: 'pond',
      sheets: 1,
      boards: 'unknown',
      cost: 'unknown',
      maintainer: 'county',
      notes:
        'Bergen County lists ice skating at the Wild Duck Pond area of Saddle River County Park "when weather conditions allow". Car entrance on East Ridgewood Avenue.',
      url: SADDLE_RIVER.url,
      sources: [SADDLE_RIVER],
      status: 'seasonal',
    },
    {
      id: 'us-nj-glen-rock-saddle-river-pond',
      name: 'Saddle River County Park — Glen Rock pond',
      address: 'Prospect Ave.',
      city: 'Glen Rock',
      // The park name alone resolves to the whole park's centroid in Rochelle Park.
      q: 'Glen Rock Duck Pond, Glen Rock, New Jersey',
      kind: 'pond',
      sheets: 1,
      boards: 'unknown',
      cost: 'unknown',
      maintainer: 'county',
      notes:
        'Bergen County says the Glen Rock area of Saddle River County Park stays open in winter for ice skating on its pond "when conditions allow".',
      url: SADDLE_RIVER.url,
      sources: [SADDLE_RIVER],
      status: 'seasonal',
    },
  ],
  pending: [],
};
