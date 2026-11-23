// Michigan. Detroit's downtown rink has a page of its own; the suburban rinks
// come from the two metro-Detroit guides, both written for last season.
//
// A rink whose only source is a prior-season guide is marked 'unverified', so
// the app says "Unconfirmed" on the card instead of implying this year's prices
// and dates were checked. That is what the status is for.
import { RETRIEVED } from '../sources.mjs';

const DDP = {
  name: 'Downtown Detroit Partnership — The Rink at Campus Martius Park',
  url: 'https://downtowndetroit.org/experience-downtown/things-to-do/the-rink/',
  retrieved: RETRIEVED,
};

const METRO_PARENT = {
  name: 'Metro Parent — Metro Detroit’s outdoor ice skating rinks',
  url: 'https://www.metroparent.com/things-to-do/these-are-metro-detroits-coolest-outdoor-ice-skating-rinks-for-families-a1a5e2e1/',
  retrieved: RETRIEVED,
};

const HOUR_DETROIT = {
  name: 'Hour Detroit — Outdoor ice skating rinks to visit in metro Detroit',
  url: 'https://www.hourdetroit.com/recreation-topics/outdoor-ice-skating-rinks-to-visit-in-metro-detroit/',
  retrieved: RETRIEVED,
};

// Batch 2 (2026-11-22): each from the operator's own page, read that day.
const READ_2 = '2026-11-22';

const GR_PARKS = {
  name: 'City of Grand Rapids Parks & Recreation — Rosa Parks Circle Ice Rink',
  url: 'https://www.grandrapidsmi.gov/departments/parks-recreation/recreation/rosa-parks-circle-ice-rink/',
  retrieved: READ_2,
};

const A2_BUHR = {
  name: 'City of Ann Arbor Parks & Recreation — Buhr Park Pool & Ice Arena',
  url: 'https://www.a2gov.org/parks-and-recreation/parks-and-places/buhr-pool-and-ice-arena/',
  retrieved: READ_2,
};

const TC_RINKS = {
  name: 'City of Traverse City — Ice Skating Rinks',
  url: 'https://www.traversecitymi.gov/community/recreation-directory/ice-skating-rinks/',
  retrieved: READ_2,
};

const MQT_PARKS = {
  name: 'City of Marquette — Parks and Recreation',
  url: 'https://marquettemi.gov/community-services/parks-and-recreation/',
  retrieved: READ_2,
};

// Batch 3 (2026-11-22): each from the operator's own page, read that day.
const PTK_WSP = {
  name: 'City of Petoskey Parks & Recreation — Winter Sports Park',
  url: 'https://www.petoskey.us/services/parks___recreation/parks/winter_sports_park.php',
  retrieved: READ_2,
};

const MID_SKATE = {
  name: 'City of Midland Parks & Recreation — Ice Skating',
  url: 'https://www.cityofmidlandmi.gov/268/Ice-Skating',
  retrieved: READ_2,
};

const MID_FOREST = {
  name: 'City of Midland Parks & Recreation — Midland City Forest',
  url: 'https://www.cityofmidlandmi.gov/cityforest',
  retrieved: READ_2,
};

const RO_ZUCKER = {
  name: 'City of Royal Oak — Isabel & Myron Zucker Park (formerly Exchange Park)',
  url: 'https://www.romi.gov/facilities/facility/details/exchange-park-32',
  retrieved: READ_2,
};

// Batch 4 (2026-11-23): each from the operator's own page, read that day.
const READ_4 = '2026-11-23';

const HOLLAND_ICE = {
  name: 'City of Holland Parks & Recreation — Holland Community Ice Skating Park',
  url: 'https://www.cityofholland.com/1148/Holland-Community-Ice-Skating-Park',
  retrieved: READ_4,
};

const LIV_GREENMEAD_2021 = {
  name: 'Livonia Parks and Recreation News — Outdoor Ice Rink at Greenmead (winter 2021)',
  url: 'https://livonia.gov/CivicSend/ViewMessage/Message/133415',
  retrieved: READ_4,
};

const LIV_GREENMEAD_NEWS = {
  name: 'Livonia Parks and Recreation News — Free ice rink at Greenmead (undated)',
  url: 'https://livonia.gov/CivicSend/ViewMessage/message/163103',
  retrieved: READ_4,
};

const SAG_HOYT = {
  name: 'Saginaw County Parks & Recreation calendar — Friends of Hoyt Park: Bringing Back the Ice (2026 season)',
  url: 'https://www.saginawcountymi.gov/calendar/friends-of-hoyt-park-bringing-back-the-ice/',
  retrieved: READ_4,
};

const records = [
  {
    id: 'us-mi-detroit-campus-martius',
    name: 'The Rink at Campus Martius Park',
    city: 'Detroit',
    q: 'Campus Martius Park, Detroit, Michigan',
    kind: 'unknown',
    sheets: 1,
    boards: 'none',
    lights: true,
    skate_rental: true,
    restrooms: true,
    cost: 'fee',
    cost_note:
      'Paid admission. The rate is set each season — Bank of America cardholders get $2 off, and military and first responders have their own rate.',
    hours_note: 'Open seven days a week, holidays included, November through March.',
    maintainer: 'private',
    notes:
      'Detroit’s downtown rink, on Woodward beside the Christmas tree, run by the Downtown Detroit Partnership. Chalet 313 is a heated two-storey lounge looking over the ice. A show rink rather than a hockey rink.',
    url: DDP.url,
    sources: [DDP],
    status: 'seasonal',
  },
  {
    id: 'us-mi-sterling-heights-dodge-park',
    name: 'Dodge Park Ice Rink',
    address: '40620 Utica Road',
    city: 'Sterling Heights',
    q: '40620 Utica Road, Sterling Heights, MI',
    kind: 'unknown',
    sheets: 1,
    boards: 'none',
    skate_rental: true,
    cost: 'fee',
    cost_note:
      'Free for Sterling Heights residents with ID, $5 for everyone else. Rentals $4, sharpening $5. Prices are from last season’s listing.',
    maintainer: 'city',
    notes:
      'A community rink with long open-skate hours and Sensory Friendly Sundays — dimmed lights, no music — on the second Sunday of the month. Free lot on site.',
    sources: [METRO_PARENT],
    status: 'unverified',
  },
  {
    id: 'us-mi-harrison-township-lake-st-clair',
    name: 'Lake St. Clair Metropark Ice Rink & Hockey Rink',
    address: '31300 Metro Parkway',
    city: 'Harrison Township',
    q: '31300 Metro Parkway, Harrison Township, MI',
    kind: 'flooded',
    sheets: 2,
    boards: 'full',
    pickup: true,
    warming_house: true,
    restrooms: true,
    cost: 'fee',
    cost_note:
      'No separate charge to skate, but the Metropark gate takes $10 a day per vehicle — an annual pass is cheaper if you go more than a few times.',
    hours_note: 'Hours depend entirely on the weather; check conditions before setting off.',
    maintainer: 'district',
    notes:
      'A skating rink and a separate hockey rink at West Playfield, with picnic tables and a warming station by the car park. One of the few outdoor hockey rinks in metro Detroit.',
    sources: [METRO_PARENT],
    status: 'unverified',
  },
  {
    id: 'us-mi-rochester-bear-creek',
    name: 'Bear Creek Nature Park Ice Rink',
    address: '740 W. Snell Road',
    city: 'Rochester',
    // The street address finds nothing; the park is in OSM under its own name.
    q: 'Bear Creek Nature Park, Oakland County, Michigan',
    kind: 'flooded',
    sheets: 1,
    boards: 'none',
    cost: 'free',
    hours_note: '10 am to 5 pm daily, conditions permitting. Ring the hotline on 248-651-4440 ext. 289 first.',
    maintainer: 'city',
    phone: '248-651-4440',
    notes:
      'Free, open-air and unsupervised: under-12s need an adult along and helmets are required for 6 and under. Trails, boardwalks and a playground beside it.',
    sources: [METRO_PARENT],
    status: 'unverified',
  },
  {
    id: 'us-mi-farmington-riley-park',
    name: 'Riley Park Ice Rink',
    city: 'Farmington',
    q: 'Riley Park, Farmington, Michigan',
    kind: 'refrigerated',
    sheets: 1,
    size_ft: { length: 80, width: 60 },
    boards: 'none',
    cost: 'unknown',
    hours_note: 'Hours are weather-dependent.',
    maintainer: 'city',
    notes:
      'A small refrigerated pad — 80 by 60 feet — in downtown Farmington. Refrigerated means it survives a thaw, but it is too small for a game.',
    sources: [HOUR_DETROIT],
    status: 'unverified',
  },
  {
    id: 'us-mi-grand-rapids-rosa-parks-circle',
    name: 'Rosa Parks Circle Ice Rink',
    address: '135 Monroe Center St NW',
    city: 'Grand Rapids',
    q: 'Rosa Parks Circle, Grand Rapids, Michigan',
    kind: 'unknown',
    sheets: 1,
    boards: 'none',
    skate_rental: true,
    restrooms: true,
    cost: 'fee',
    cost_note:
      'Adults $6, under-18s $3, skate rental included. A 10-punch card is $22 (a youth visit is one punch, an adult two). Sharpening $6.',
    hours_note:
      'Opens Friday, Dec. 4, 2026, weather permitting. 90-minute sessions from 11 am (10 am Fri–Sat) to 8:30 pm (9:30 pm Fri–Sat). Closure hotline 616-456-3699.',
    maintainer: 'city',
    phone: '616-456-3696',
    notes:
      'The city’s staffed downtown rink, run by Grand Rapids Parks & Recreation. Rental skates are hockey-style only, skating aids are free, and wheelchairs are welcome on the ice.',
    url: GR_PARKS.url,
    sources: [GR_PARKS],
    status: 'seasonal',
  },
  {
    id: 'us-mi-ann-arbor-buhr-park',
    name: 'Buhr Park Outdoor Ice Arena',
    address: '2751 Packard Road',
    city: 'Ann Arbor',
    q: 'Buhr Park, Ann Arbor, Michigan',
    kind: 'unknown',
    sheets: 1,
    boards: 'full',
    skate_rental: true,
    pickup: true,
    stick_and_puck: true,
    cost: 'fee',
    cost_note:
      'Open skate: adults $6, seniors and youth $5, 3 and under free; rental $3. Sticks & Pucks and drop-in hockey $8 adult, $7 senior or youth, goalies free.',
    hours_note: 'Scheduled to open Sunday, Nov. 15, 2026, weather permitting. Open skate most days at midday; check the city schedule.',
    maintainer: 'city',
    phone: '734-794-6234',
    notes:
      'A covered, open-air, regulation-size rink with outdoor heaters, home to the city’s adult draft hockey league. Veterans Memorial Ice Arena is closed for 2026–27, so this is the city’s only ice this season.',
    url: A2_BUHR.url,
    sources: [A2_BUHR],
    status: 'seasonal',
  },
  {
    id: 'us-mi-traverse-city-thirlby-field',
    name: 'Thirlby Field Ice Rink',
    address: '14th and Pine Street',
    city: 'Traverse City',
    q: 'Thirlby Field, Traverse City, Michigan',
    kind: 'unknown',
    sheets: 1,
    boards: 'none',
    lights: true,
    cost: 'free',
    hours_note: 'Generally mid-January to early March, weather permitting. Lights go off at 9 pm.',
    maintainer: 'city',
    phone: '231-922-4700',
    notes: 'One of the two free rinks the city makes each winter. Helmets are suggested; skate at your own risk.',
    url: TC_RINKS.url,
    sources: [TC_RINKS],
    status: 'seasonal',
  },
  {
    id: 'us-mi-traverse-city-fm-park',
    name: 'F&M Park Ice Rink',
    address: 'State Street between Railroad and Hope',
    city: 'Traverse City',
    q: 'F&M Park, Traverse City, Michigan',
    kind: 'unknown',
    sheets: 1,
    boards: 'none',
    lights: true,
    warming_house: false,
    cost: 'free',
    hours_note: 'Generally mid-January to early March, weather permitting. Lights go off at 9 pm.',
    maintainer: 'city',
    phone: '231-922-4700',
    notes: 'A free city rink with no warming house. Helmets are suggested; skate at your own risk.',
    url: TC_RINKS.url,
    sources: [TC_RINKS],
    status: 'seasonal',
  },
  {
    id: 'us-mi-petoskey-winter-sports-park-main',
    name: 'Winter Sports Park Main Rink',
    address: '1100 Winter Park Lane',
    city: 'Petoskey',
    // The house number returns the whole street; ask for the park by name.
    q: 'Winter Sports Park, Petoskey, Michigan',
    kind: 'unknown',
    sheets: 1,
    boards: 'unknown',
    warming_house: true,
    restrooms: true,
    skate_rental: true,
    cost: 'free',
    cost_note: 'Free admission. Skate rental $7; free ice "scooters" for learners; skate sharpening on site.',
    hours_note:
      'Weather permitting: Mon–Fri 3–8 pm, Sat–Sun noon–8 pm, and noon–8 pm on Petoskey school snow days and days off. Typically opens late December and closes mid-March.',
    maintainer: 'city',
    phone: '231-347-1252',
    notes:
      'The skating rink at the city’s Winter Sports Park, beside a separate hockey rink and a sledding hill. The warming house has a fireplace, concession stand and restrooms.',
    url: PTK_WSP.url,
    sources: [PTK_WSP],
    status: 'seasonal',
  },
  {
    id: 'us-mi-petoskey-winter-sports-park-hockey',
    name: 'Winter Sports Park Hockey Rink',
    address: '1100 Winter Park Lane',
    city: 'Petoskey',
    // The house number returns the whole street; ask for the park by name.
    q: 'Winter Sports Park, Petoskey, Michigan',
    kind: 'unknown',
    sheets: 1,
    boards: 'full',
    warming_house: true,
    restrooms: true,
    cost: 'free',
    cost_note: 'Free admission.',
    hours_note:
      'Weather permitting: Mon–Fri 3–8 pm, Sat–Sun noon–8 pm, and noon–8 pm on Petoskey school snow days and days off. Typically opens late December and closes mid-March.',
    maintainer: 'city',
    phone: '231-347-1252',
    notes: 'The hockey rink at the city’s Winter Sports Park, next to the main skating rink, sharing its warming house.',
    url: PTK_WSP.url,
    sources: [PTK_WSP],
    status: 'seasonal',
  },
  {
    id: 'us-mi-midland-city-forest',
    name: 'City Forest Ice Skating Rink',
    address: '2840 E. Monroe Road',
    city: 'Midland',
    q: '2840 East Monroe Road, Midland, MI',
    kind: 'unknown',
    sheets: 1,
    boards: 'unknown',
    lights: true,
    skate_rental: true,
    cost: 'free',
    cost_note: 'No charge to enter the park. Skate rental $5 for 2 hours when the Chalet is open.',
    hours_note: 'Lighted 8 am to 10 pm daily, weather permitting. Conditions on the Rainout Line, 989-399-0506.',
    maintainer: 'city',
    phone: '989-837-6930',
    notes:
      'One large lighted rink in front of the City Forest Chalet, for skaters of all levels. No hockey is allowed on this sheet — Emerson Park is the city’s hockey rink.',
    url: MID_SKATE.url,
    sources: [MID_SKATE, MID_FOREST],
    status: 'seasonal',
  },
  {
    id: 'us-mi-midland-emerson-park',
    name: 'Emerson Park Ice Hockey Rink',
    city: 'Midland',
    q: 'Emerson Park, Midland, Michigan',
    kind: 'flooded',
    sheets: 1,
    boards: 'full',
    nets: true,
    lights: true,
    cost: 'free',
    cost_note: 'Free to all skaters. Bring your own hockey gear; nets are provided.',
    hours_note: 'Normal park hours, first come first served, not reservable. Self-serve light timer for night use.',
    maintainer: 'city',
    phone: '989-837-6930',
    notes: 'An outdoor regulation-size hockey rink on a concrete pad that the city floods in winter.',
    url: MID_SKATE.url,
    sources: [MID_SKATE],
    status: 'seasonal',
  },
  {
    id: 'us-mi-royal-oak-zucker-park',
    name: 'Isabel & Myron Zucker Park Outdoor Rink',
    address: 'Campbell Road & Montrose',
    city: 'Royal Oak',
    q: 'Zucker Park, Royal Oak, Michigan',
    kind: 'unknown',
    sheets: 1,
    boards: 'unknown',
    cost: 'unknown',
    hours_note: 'City parks are open 6 am to 11 pm. The city gives no rink season or hours.',
    maintainer: 'city',
    phone: '248-246-3000',
    notes:
      'The city lists an outdoor ice skating rink among this park’s features. The park was Exchange Park until it was renamed in 2023.',
    url: RO_ZUCKER.url,
    sources: [RO_ZUCKER],
    status: 'seasonal',
  },
  {
    id: 'us-mi-holland-ice-park',
    name: 'Holland Ice Park',
    city: 'Holland',
    q: 'Window on the Waterfront, Holland, Michigan',
    kind: 'unknown',
    sheets: 1,
    boards: 'unknown',
    skate_rental: true,
    restrooms: true,
    cost: 'unknown',
    maintainer: 'city',
    phone: '616-355-1130',
    notes:
      'A city skating park at Window on the Waterfront Park, on 6th Street near College Avenue: a rink with a connected skating ribbon, plus a separate curling sheet. Concessions on site, and a snowmelt plaza with three fireplaces. The city page gives no prices or hours.',
    url: HOLLAND_ICE.url,
    sources: [HOLLAND_ICE],
    status: 'seasonal',
  },
  {
    id: 'us-mi-livonia-greenmead',
    name: 'Greenmead Outdoor Ice Rink',
    address: '20501 Newburgh Road',
    city: 'Livonia',
    q: 'Greenmead Historical Park, Livonia, Michigan',
    kind: 'unknown',
    sheets: 1,
    boards: 'none',
    cost: 'free',
    hours_note: 'Daily, dawn to dusk, in past seasons. Bring your own skates; the city asks skaters to stay off when it is warmer than 32°F.',
    maintainer: 'city',
    phone: '248-477-7375',
    notes:
      'A free, boardless city rink in the northwest corner of Greenmead Historical Park, near the Farm House and Victory Parkway. Both city notices are from earlier winters (the first from 2021), so this season is unconfirmed.',
    sources: [LIV_GREENMEAD_2021, LIV_GREENMEAD_NEWS],
    status: 'unverified',
  },
  {
    id: 'us-mi-saginaw-hoyt-park',
    name: 'Hoyt Park Ice Skating',
    city: 'Saginaw',
    q: 'Hoyt Park, Saginaw, Michigan',
    kind: 'unknown',
    sheets: 1,
    boards: 'unknown',
    warming_house: true,
    skate_rental: true,
    cost: 'unknown',
    cost_note: 'Skate rental $2 last season. The county page gives no admission price.',
    hours_note:
      'Last season (2026) ran Saturday sessions from Jan. 17 to Feb. 21, mostly noon to 4 pm, with a night skate and a pond hockey tournament. No 2026–27 schedule yet.',
    maintainer: 'volunteer',
    notes:
      'The Friends of Hoyt Park make a skating surface the size of three hockey rinks, with sledding hills and a warming house serving hot chocolate during skate times.',
    sources: [SAG_HOYT],
    status: 'unverified',
  },
];

export const region = {
  file: 'us-mi',
  region: 'MI',
  country: 'US',
  timezone: 'America/Detroit',
  records,
  pending: [
    {
      id: 'us-mi-marquette-reynolds-field',
      name: 'Reynolds Athletic Field Ice Rink',
      address: 'Presque Isle Ave and Wright Street',
      city: 'Marquette',
      region: 'MI',
      country: 'US',
      blocked_on:
        'Not in OpenStreetMap as "Reynolds Athletic Field", "Reynolds Athletic Fields", "Reynolds Field" or "Reynolds Park" in Marquette, and "Presque Isle Avenue & Wright Street, Marquette" returns nothing. The city gives no street address; needs a geocodable venue or address.',
      timezone: 'America/Detroit',
      q: 'Reynolds Athletic Field, Marquette, Michigan',
      kind: 'unknown',
      sheets: 1,
      boards: 'none',
      lights: true,
      cost: 'unknown',
      maintainer: 'city',
      phone: '906-228-0460',
      notes:
        'A lighted outdoor rink at the city’s Reynolds ballfield complex, off Presque Isle Avenue. The city page gives no season, hours or price.',
      url: MQT_PARKS.url,
      sources: [MQT_PARKS],
      status: 'seasonal',
    },
  ],
};
