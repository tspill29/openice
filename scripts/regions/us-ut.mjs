// Utah. Five rinks in four places, each from the operator's own page, read on the day.
//
// Salt Lake City's outdoor ice is the Gallivan Center rink downtown. Logan's is
// the city rink at Carol and Jim Laub Plaza, which opens today. Park City has the
// Resort Center rink at the base of Park City Mountain and Basin Recreation's
// Willow Creek Park pond. Midway's is the city rink on Town Square (added
// 2026-11-22 from midwaycityut.gov; the rink's own site, midwayiceskating.com,
// did not resolve, so no hours or prices are recorded).
//
// Park City Municipal's two City Park rinks (softball field) are not here: the
// only mentions found are the city's 2024 year in review and a Jan. 2026 KPCW
// story, both last season or older.
//
// `kind` is 'unknown' everywhere but Willow Creek, which Basin Recreation calls a
// pond that becomes "a natural ice rink" when conditions permit. Nobody says
// refrigerated. A Zamboni (Resort Center) is not a claim either way.
const READ = '2026-11-21';

const GALLIVAN = {
  name: 'Gallivan Center — Ice Skating',
  url: 'https://thegallivancenter.com/ice-rink/',
  retrieved: READ,
};

const GALLIVAN_HOME = {
  name: 'Gallivan Center',
  url: 'https://thegallivancenter.com/',
  retrieved: READ,
};

const LOGAN_RINK = {
  name: 'Logan Parks & Recreation — Laub Plaza Ice Skating Rink',
  url: 'https://www.loganutah.gov/government/departments/parks_and_recreation/carol_and_jim_laub_plaza/ice_skating_rink.php',
  retrieved: READ,
};

const LOGAN_PLAZA = {
  name: 'Logan Parks & Recreation — Carol and Jim Laub Plaza',
  url: 'https://www.loganutah.gov/government/departments/parks_and_recreation/carol_and_jim_laub_plaza/index.php',
  retrieved: READ,
};

const PC_RESORT = {
  name: 'Resort Center Ice Skating Rink',
  url: 'https://resortcentericeskatingrink.squarespace.com/',
  retrieved: READ,
};

const PC_RESORT_PRICES = {
  name: 'Resort Center Ice Skating Rink — Hours & Pricing',
  url: 'https://resortcentericeskatingrink.squarespace.com/hours-pricing',
  retrieved: READ,
};

const BASIN_WILLOW = {
  name: 'Basin Recreation — Willow Creek Park',
  url: 'https://basinrecreationutah.gov/location-details/willow-creek-park/',
  retrieved: READ,
};

const BASIN_WINTER = {
  name: 'Basin Recreation — Winter in the Basin',
  url: 'https://basinrecreationutah.gov/explore/winter-in-the-basin/',
  retrieved: READ,
};

const MIDWAY_SQUARE = {
  name: 'City of Midway — Town Square',
  url: 'https://www.midwaycityut.gov/live-work/city-parks/town-square/',
  retrieved: '2026-11-22',
};

const MIDWAY_EVENT = {
  name: 'City of Midway — Midway Ice Rink',
  url: 'https://www.midwaycityut.gov/events/midway-ice-rink/',
  retrieved: '2026-11-22',
};

export const region = {
  file: 'us-ut',
  region: 'UT',
  country: 'US',
  timezone: 'America/Denver',
  records: [
    {
      id: 'us-ut-salt-lake-city-gallivan-center',
      name: 'Gallivan Center Ice Rink',
      address: '239 S Main St',
      city: 'Salt Lake City',
      q: 'Gallivan Center, Salt Lake City, Utah',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      skate_rental: true,
      cost: 'fee',
      cost_note:
        'Adults $15, children 4–12 $11, 3 and under $5, seniors and military $14 — skates included. Bring your own skates $10. Party area $300 for 2 hours; private rink rentals from $2,000; broomball $500/hour weekday mornings.',
      hours_note:
        'Opened Nov. 17, 2026 (5 pm opening the first week). Sun 12–10 pm, Mon–Thu 4–10 pm, Fri–Sat 12 pm–12 am; Dec. 15–30 Sun–Thu 12–10 pm. Holiday hours posted; last public skate listed as Sunday, March 8. No reservations needed.',
      // The page does not say who runs the plaza rink.
      maintainer: 'private',
      phone: '801-535-6117',
      notes:
        'Outdoor rink in the downtown plaza, with lights and concessions. Skate sizes toddler 6 to men’s 15, no half sizes; no helmets provided. No food or drink on the ice.',
      url: GALLIVAN.url,
      sources: [GALLIVAN, GALLIVAN_HOME],
      status: 'seasonal',
    },
    {
      id: 'us-ut-logan-laub-plaza',
      name: 'Laub Plaza Ice Skating Rink',
      address: '55 N Main St',
      city: 'Logan',
      q: 'Carol and Jim Laub Plaza, Logan, Utah',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      skate_rental: true,
      cost: 'fee',
      cost_note:
        '$5 per person; $3 for 60+, military, students and 3 and under. 10-punch pass $50 (walk-up only, includes rental). Skate rental $3; trainers/walkers $3; helmet $1. Monday Family Night $3 with free skate rental. No refunds.',
      hours_note:
        'Open the weekend before Thanksgiving through Presidents’ Day (opening weekend Nov. 21, 2026). 90-minute sessions, 90 skaters each: Mon 4, 6 and 8 pm; Tue–Fri 6 and 8 pm; Sat 12, 2, 4, 6 and 8 pm; Sun 12 and 2 pm. Register and pay in advance at loganutah.activityreg.com.',
      maintainer: 'city',
      phone: '435-716-9255',
      notes: 'City rink in the downtown plaza, with fire pits. ID required for skate rental. Extra holiday sessions in November and December.',
      url: LOGAN_RINK.url,
      sources: [LOGAN_RINK, LOGAN_PLAZA],
      status: 'seasonal',
    },
    {
      id: 'us-ut-park-city-resort-center',
      name: 'Resort Center Ice Skating Rink',
      address: '1415 Lowell Ave',
      city: 'Park City',
      q: '1415 Lowell Avenue, Park City, Utah',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      skate_rental: true,
      cost: 'fee',
      cost_note: 'Skating with rental $25; bring your own skates $15. An all-day pass add-on lets you leave and return. Free skate walkers for kids.',
      hours_note: 'Reopened Nov. 19, 2026; tickets on sale through March 21, 2027. Open daily with no session times.',
      maintainer: 'private',
      phone: '435-615-8165',
      notes:
        'Outdoor rink at the base of Park City Mountain, with Christmas trees, lights and warm drinks. Groups can book broomball and curling.',
      url: PC_RESORT.url,
      sources: [PC_RESORT, PC_RESORT_PRICES],
      status: 'seasonal',
    },
    {
      id: 'us-ut-park-city-willow-creek-pond',
      name: 'Willow Creek Park Pond',
      address: '4460 Split Rail Ln',
      city: 'Park City',
      q: 'Willow Creek Park, Snyderville, Utah',
      kind: 'pond',
      sheets: 1,
      boards: 'unknown',
      skate_rental: false,
      cost: 'free',
      hours_note:
        'Only when conditions permit; check Basin Recreation’s pond alert or Winter Map for status. Park hours dawn to dusk.',
      maintainer: 'district',
      phone: '435-649-1564',
      notes:
        'Basin Recreation clears and mops the dog pond into a natural ice rink when it freezes. Bring your own skates; no dogs on the ice. The park page also says the pond closed Sept. 28, 2026 for bank work, so this winter’s skating is not confirmed.',
      url: BASIN_WILLOW.url,
      sources: [BASIN_WILLOW, BASIN_WINTER],
      status: 'unverified',
    },
    {
      id: 'us-ut-midway-town-square',
      name: 'Midway Ice Rink',
      address: 'Town Square, 1st North & Main',
      city: 'Midway',
      q: 'Midway Ice Rink, Midway, Utah',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      cost: 'unknown',
      hours_note:
        'The city says the rink is open from Thanksgiving weekend through March 15, weather permitting. Hours are on the rink’s own website, which did not load on 2026-11-22.',
      maintainer: 'city',
      notes:
        'Full-size ice rink on Midway Town Square, the city’s main event square, which also has a pavilion, gazebo and restrooms. The city was hiring rink staff for the upcoming winter season. No 2026-27 opening date was found.',
      url: MIDWAY_SQUARE.url,
      sources: [MIDWAY_SQUARE, MIDWAY_EVENT],
      status: 'unverified',
    },
  ],
  pending: [],
};
