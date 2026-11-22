// Wyoming. Outdoor public ice is scarce here: Cheyenne, Laramie, Rock Springs
// and Sheridan skate indoors, and the statewide tourism page names only
// Casper's David Street Station and Jackson's Town Square as outdoor rinks.
//
// Jackson Hole's three free rinks (Jackson, Wilson, Alta) are Teton
// County/Jackson Parks & Recreation's, read from its Outdoor Ice Rinks page.
// Green River's is a line in a city park's amenity list.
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

const TETON_RINKS = {
  name: 'Teton County/Jackson Parks & Recreation — Outdoor Ice Rinks',
  url: 'https://tetoncountywy.gov/2822/Outdoor-Ice-Rinks',
  retrieved: READ,
};

const GR_STRATTON = {
  name: 'City of Green River — Stratton Myers Park',
  url: 'https://www.grwyo.org/facilities/facility/details/strattonmyerspark-26',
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
    // Teton County/Jackson Parks & Recreation: three outdoor rinks, "free and
    // open to the public", generally early December to mid-March. The page
    // names no surface type and never calls any of them a hockey rink, so
    // kind and boards stay 'unknown'. Powderhorn Park is no longer built
    // (from 2025-26); its ice moved to the Fairgrounds.
    {
      id: 'us-wy-jackson-fairgrounds',
      name: 'Fairgrounds Rink',
      address: 'W. Snow King Ave.',
      city: 'Jackson',
      q: 'Teton County Fair & Rodeo Grounds, Jackson, Wyoming',
      kind: 'unknown',
      // The page names one rink here and gives no sheet count.
      sheets: 1,
      boards: 'unknown',
      cost: 'free',
      hours_note: 'Daily 11 am – 9 pm, generally early December to mid-March, weather permitting; ice maintenance in the mornings. Reservations Fri–Sun only, 72 hours ahead.',
      maintainer: 'county',
      notes: 'Run by Teton County/Jackson Parks & Recreation, which enlarged the Fairgrounds ice when it stopped building the Powderhorn Park rink. Hockey and figure skaters are asked to rotate or divide the space.',
      url: TETON_RINKS.url,
      sources: [TETON_RINKS],
      status: 'seasonal',
    },
    {
      id: 'us-wy-wilson-owen-bircher',
      name: 'Owen Bircher Park Rink',
      address: 'Main St.',
      city: 'Wilson',
      q: 'Owen Bircher Park, Wilson, Wyoming',
      kind: 'unknown',
      // The page names one rink here and gives no sheet count.
      sheets: 1,
      boards: 'unknown',
      cost: 'free',
      pickup: true,
      hours_note: 'Daily 11 am – 9 pm. Family Skate noon–2 pm (no sticks or pucks). Pickup hockey Tue, Wed and Fri 6–9 pm; children’s learn to skate/hockey Wed 5–6 pm. Reservations Sat–Sun only, outside Family Skate. Season generally early December to mid-March.',
      maintainer: 'county',
      notes: 'Run by Teton County/Jackson Parks & Recreation.',
      url: TETON_RINKS.url,
      sources: [TETON_RINKS],
      status: 'seasonal',
    },
    {
      id: 'us-wy-alta-park',
      name: 'Alta Park Rink',
      address: 'Ski Hill Rd.',
      city: 'Alta',
      q: 'Alta Community Park, Alta, Wyoming',
      kind: 'unknown',
      // The page names one rink here and gives no sheet count.
      sheets: 1,
      boards: 'unknown',
      cost: 'free',
      hours_note: '9 am – dusk, open skate only (no reservations). Season generally early December to mid-March.',
      maintainer: 'county',
      notes: 'On Ski Hill Road east of Driggs, Idaho, on the Wyoming side. Run by Teton County/Jackson Parks & Recreation.',
      url: TETON_RINKS.url,
      sources: [TETON_RINKS],
      status: 'seasonal',
    },
  ],
  pending: [
    {
      id: 'us-wy-green-river-stratton-myers',
      name: 'Stratton Myers Park ice skating area',
      city: 'Green River',
      region: 'WY',
      country: 'US',
      kind: 'unknown',
      blocked_on:
        'Stratton Myers Park is not in OpenStreetMap under any name tried ("Stratton Myers Park, Green River, Wyoming", "Stratton Myers, Green River, Wyoming"), and "1795 Bridger Drive" returns only the Bridger Drive midpoint.',
      notes:
        'The City of Green River lists an "Ice skating area" among the amenities of Stratton Myers Park (1795 Bridger Dr.), alongside two ponds and lighted areas, with no season, hours, surface or price. Nothing read says it opens in 2026-27.',
      sources: [GR_STRATTON],
    },
  ],
};
