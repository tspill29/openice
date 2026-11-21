// Wyoming. Outdoor public ice is scarce here: Cheyenne, Laramie, Rock Springs
// and Sheridan skate indoors, and the statewide tourism page names only
// Casper's David Street Station and Jackson's Town Square as outdoor rinks.
//
// Casper's rink is run by David Street Station, a 501(c)(3) nonprofit, on the
// downtown plaza. Its rink page gives hours and prices but no year; the event
// dates on it (Dec. 5, 12, 19 and 31) and Visit Casper's listing of a
// Jan. 9, 2027 skate put it in the 2026-27 season.
//
// `kind` is 'unknown': neither page says whether the plaza ice is chilled.
// `boards` is 'unknown' and pickup/stick_and_puck are left out: nothing read
// says anything about hockey.
/** The pages below were read on this date. */
const READ = '2026-11-21';

const DSS_RINK = {
  name: 'David Street Station — Ice Rink at David Street Station',
  url: 'https://www.davidstreetstation.com/ice-rink',
  retrieved: READ,
};

const VISIT_CASPER = {
  name: 'Visit Casper — David Street Station',
  url: 'https://www.visitcasper.com/directory/david-street-station-unique-venues/',
  retrieved: READ,
};

export const region = {
  file: 'us-wy',
  region: 'WY',
  country: 'US',
  timezone: 'America/Denver',
  records: [
    {
      id: 'us-wy-casper-david-street-station',
      name: 'Ice Rink at David Street Station',
      address: '200 S. David St.',
      city: 'Casper',
      // Ask for the plaza by name; a house number on David Street could come
      // back as the street midpoint.
      q: 'David Street Station, Casper, Wyoming',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      skate_rental: true,
      cost: 'fee',
      cost_note: 'Adult (13+) $12, youth (5–12) $10, age 4 and under $8; skate rental $3. Helmets are required on youth and toddler tickets and are lent free, as are skate aids. Thursdays are buy-one-get-one.',
      hours_note: 'Thu 5–8:30 pm, Fri 5–8:30 pm, Sat 1–8:30 pm, Sun 1–6 pm. Winter break (Dec. 20 – Jan. 3): Sun–Wed 1–6 pm, Thu–Sun 1–8:30 pm. Closed Dec. 24 and 25.',
      maintainer: 'private',
      phone: '307-235-6710',
      notes: 'A seasonal rink on the downtown plaza, run by the David Street Station nonprofit. The rink can be rented through info@davidstreetstation.com.',
      url: DSS_RINK.url,
      sources: [DSS_RINK, VISIT_CASPER],
      status: 'seasonal',
    },
  ],
  pending: [],
};
