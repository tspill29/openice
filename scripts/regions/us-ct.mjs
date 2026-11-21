// Connecticut. Two downtown rinks, each read from the organisation that runs
// it. Neither page says whether the ice is chilled or flooded, so `kind` is
// 'unknown' for both, and neither calls itself a hockey rink.
//
// What the first pass could not establish is written down in
// scripts/places.mjs: New Haven's Ralph Walker rink (its operator's site now
// says it has moved to Bridgeport), Stamford's Harbor Point rink (no page of its
// own this season), and pond skating in West Hartford and Waterbury that only
// old round-ups mention. Search results for "Waterbury outdoor rink" are mostly
// Waterbury, *Vermont* — Anderson Park and Crossett Brook are not in this state.
const READ = '2026-11-20';

const WINTERFEST = {
  name: 'Winterfest Hartford (iQuilt Partnership)',
  url: 'https://www.winterfesthartford.com/',
  retrieved: READ,
};

const HARTFORD_COM = {
  name: 'Hartford.com — Winterfest Hartford',
  url: 'https://hartford.com/calendar/winterfest-hartford-379/',
  retrieved: READ,
};

const MILL_RIVER = {
  name: 'Mill River Park Collaborative — Cohen Skating Center',
  url: 'https://millriverpark.org/the-park/cohen-skating-center/',
  retrieved: READ,
};

export const region = {
  file: 'us-ct',
  region: 'CT',
  country: 'US',
  timezone: 'America/New_York',
  records: [
    {
      id: 'us-ct-hartford-winterfest-bushnell-park',
      name: 'Winterfest Hartford Rink',
      address: 'Bushnell Park, beside the Pump House',
      city: 'Hartford',
      // The page gives 60 Elm Street "for GPS"; a house number on Elm risks a
      // street midpoint, and the rink is in the park itself.
      q: 'Bushnell Park, Hartford, Connecticut',
      kind: 'unknown',
      sheets: 1,
      boards: 'none',
      skate_rental: true,
      cost: 'free',
      cost_note: 'Free skating, free skate rentals and free learn-to-skate classes.',
      season: { opens: '11-27', closes: '01-03' },
      hours_note: 'Tuesdays through Sundays, 11 am – 8 pm. The 2026–27 run is November 27 to January 3.',
      maintainer: 'private',
      notes:
        'A seasonal rink in Bushnell Park produced by the iQuilt Partnership, a nonprofit. Free street parking on Elm Street (Trinity Street to Pulaski Circle) and Jewell Street while it runs.',
      url: WINTERFEST.url,
      sources: [WINTERFEST, HARTFORD_COM],
      status: 'seasonal',
    },
    {
      id: 'us-ct-stamford-cohen-skating-center',
      name: 'Cohen Skating Center at Mill River Park',
      city: 'Stamford',
      q: 'Mill River Park, Stamford, Connecticut',
      kind: 'unknown',
      sheets: 1,
      boards: 'none',
      cost: 'unknown',
      cost_note: 'The park sells tickets, but the page gives no price.',
      hours_note: 'The page says the rink reopens in late November; no opening day had been posted when it was read.',
      maintainer: 'private',
      phone: '203-989-0321',
      notes:
        'The rink at the Cohen Display Fountain in downtown Stamford, run by the Mill River Park Collaborative, a nonprofit. Rink rentals are available.',
      url: MILL_RIVER.url,
      sources: [MILL_RIVER],
      status: 'seasonal',
    },
  ],
  pending: [],
};
