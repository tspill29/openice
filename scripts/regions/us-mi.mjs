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
];

export const region = {
  file: 'us-mi',
  region: 'MI',
  country: 'US',
  timezone: 'America/Detroit',
  records,
  pending: [],
};
