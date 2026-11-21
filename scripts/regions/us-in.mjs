// Indiana. Five seasonal rinks across Indianapolis, Fort Wayne, South Bend and
// Carmel, each read from the operator's own page for the 2026–27 season.
//
// None of these pages says whether the ice is refrigerated or flooded, so
// `kind` is 'unknown' throughout. None calls itself a hockey rink either, so
// `boards` is 'unknown' — Holliday Park runs a 3-on-3 league, which is not the
// same as a page saying it has boards.
//
// Fishers and Evansville were checked and have no public outdoor ice; see
// CLOSED in scripts/places.mjs.
const READ = '2026-11-21';

const HOLLIDAY = {
  name: 'Holliday Park Foundation — The Ice Rink at Holliday Park',
  url: 'https://www.hollidaypark.org/rink/',
  retrieved: READ,
};

const INDY_PARKS = {
  name: 'Indy Parks — Holliday Park',
  url: 'https://parks.indy.gov/parks/holliday-park/',
  retrieved: READ,
};

const GAINBRIDGE = {
  name: 'Gainbridge Fieldhouse — Ice Skating at Elevance Health Rink',
  url: 'https://gainbridgefieldhouse.com/iceskating',
  retrieved: READ,
};

const HEADWATERS = {
  name: 'Riverfront Fort Wayne — Headwaters Park Ice Skating (Fort Wayne Parks and Recreation)',
  url: 'https://riverfrontfw.org/event/47079/',
  retrieved: READ,
};

const HOWARD = {
  name: 'Howard Park (South Bend Venues, Parks & Arts) — Ice Skating',
  url: 'https://visithowardpark.com/ice-skating/',
  retrieved: READ,
};

const HOWARD_311 = {
  name: 'City of South Bend 311 — Howard Park Ice Trail',
  url: 'https://311.southbendin.gov/knowledgecenter/article-old/KA-04777',
  retrieved: READ,
};

const CARTER = {
  name: 'The Ice at Carter Green',
  url: 'https://theiceatcartergreen.com/',
  retrieved: READ,
};

const CARTER_RATES = {
  name: 'The Ice at Carter Green — Rates and Fees',
  url: 'https://theiceatcartergreen.com/rates-and-fees.html',
  retrieved: READ,
};

export const region = {
  file: 'us-in',
  region: 'IN',
  country: 'US',
  timezone: 'America/Indiana/Indianapolis',
  records: [
    {
      id: 'us-in-indianapolis-holliday-park',
      name: 'The Ice Rink at Holliday Park',
      address: '6363 Spring Mill Rd.',
      city: 'Indianapolis',
      // Spring Mill Road runs for miles; ask for the park itself.
      q: 'Holliday Park, Indianapolis, Indiana',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      skate_rental: true,
      cost: 'fee',
      cost_note: '$14 a session with skate rental included; children 4 and under skate free. Skate aids rent for $14.',
      season: { opens: '11-27', closes: '03-01' },
      hours_note:
        'Session times vary across the season and are on the rink’s ticketing calendar; an expanded holiday schedule runs Dec. 18 – Jan. 3.',
      maintainer: 'private',
      phone: '463-202-3232',
      notes:
        'Run by the not-for-profit Holliday Park Foundation in an Indy Parks park. Offers open skate, lessons and a 3-on-3 hockey league; there is a rinkside fire pit.',
      url: HOLLIDAY.url,
      sources: [HOLLIDAY, INDY_PARKS],
      status: 'seasonal',
    },
    {
      id: 'us-in-indianapolis-elevance-health-rink',
      name: 'Elevance Health Rink on Morris Bicentennial Plaza',
      address: '125 S. Pennsylvania St.',
      city: 'Indianapolis',
      q: 'Gainbridge Fieldhouse, Indianapolis, Indiana',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      skate_rental: true,
      restrooms: true,
      cost: 'fee',
      cost_note: '$15 admission with no time limit; skate rental $4; skating aids $10 for 30 minutes.',
      season: { opens: '11-18', closes: '01-24' },
      hours_note:
        'Closed Mon–Tue. Wed–Thu 3–7 pm, Fri 3–9 pm, Sat 11 am–9 pm, Sun 11 am–7 pm. Closed Thanksgiving and Christmas Day. Hours subject to change.',
      maintainer: 'private',
      phone: '317-917-2757',
      notes:
        'A sunken rink under a covered pavilion beside Gainbridge Fieldhouse, so it is open-air but roofed. The page does not mention hockey.',
      url: GAINBRIDGE.url,
      sources: [GAINBRIDGE],
      status: 'seasonal',
    },
    {
      id: 'us-in-fort-wayne-headwaters-park',
      name: 'Headwaters Park Ice Rink',
      address: '333 S. Clinton St.',
      city: 'Fort Wayne',
      q: 'Headwaters Park, Fort Wayne, Indiana',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      skate_rental: true,
      cost: 'fee',
      cost_note:
        '$7 for age 3 and older, free for 2 and under; skate rental $4; 10-punch pass $60. $1 admission and rental on Dr. John Crawford Days Thursdays in late Jan–Feb.',
      season: { opens: '11-22', closes: '02-22' },
      hours_note: 'Wed–Fri 4–9 pm, Sat–Sun noon–9 pm.',
      maintainer: 'city',
      phone: '260-427-6000',
      notes:
        'Fort Wayne Parks and Recreation’s downtown rink, with lights, music and concessions. The page does not mention hockey.',
      url: HEADWATERS.url,
      sources: [HEADWATERS],
      status: 'seasonal',
    },
    {
      id: 'us-in-south-bend-howard-park-ice-trail',
      name: 'Howard Park Ice Trail',
      address: '219 S. St. Louis Blvd.',
      city: 'South Bend',
      q: 'Howard Park, South Bend, Indiana',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      skate_rental: true,
      cost: 'fee',
      cost_note:
        'Admission with skate rental: $8 ages 3–17, $11 ages 18+, $4 Skate-it-Forward. Tuesday $5 Skate Night (not Dec. 19 – Jan. 2).',
      hours_note:
        'Season Nov. 27, 2026 to March 2027. 80-minute sessions: Mon–Thu 4 and 6 pm; Fri 4, 6 and 8 pm; Sat every two hours 10 am–8 pm; Sun noon–6 pm. Reserve online; walk-ups only if a session is not sold out.',
      maintainer: 'city',
      phone: '574-299-4765',
      notes:
        'A 16,000-square-foot ice trail with rolling hills and an attached pond for learning to skate or broomball, run by South Bend Venues, Parks & Arts. Fire pits and heaters around the park.',
      url: HOWARD.url,
      sources: [HOWARD, HOWARD_311],
      status: 'seasonal',
    },
    {
      id: 'us-in-carmel-ice-at-carter-green',
      name: 'The Ice at Carter Green',
      address: '10 Carter Green',
      city: 'Carmel',
      q: 'Carter Green, Carmel, Indiana',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      skate_rental: true,
      cost: 'fee',
      cost_note: '$11 a 90-minute session for 11 and over, $9 for 10 and under; skate rental $4.',
      season: { opens: '11-21', closes: '01-31' },
      hours_note:
        'Wed–Thu 4–9 pm, Fri–Sat 11:30 am–9 pm, Sun 11:30 am–8 pm. Closed most Mondays and Tuesdays for private rentals, and on Thanksgiving and Christmas Day.',
      maintainer: 'city',
      phone: '317-402-1309',
      notes:
        'The seasonal rink in the middle of the Carmel Christkindlmarkt downtown; the site names the City of Carmel and Carmel Christkindlmarkt, Inc. It does not mention hockey.',
      url: CARTER.url,
      sources: [CARTER, CARTER_RATES],
      status: 'seasonal',
    },
  ],
  pending: [],
};
