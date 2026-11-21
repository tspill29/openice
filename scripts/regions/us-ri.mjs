// Rhode Island. The one outdoor rink this batch could source is the City of
// Providence's own: The Providence Rink at Kennedy Plaza. Its pages
// (theprovidencerink.com, contact rink@providenceri.gov) give the 2026-2027
// season, hours, admission and rental prices, and the city's December 2024
// release on the $2.5 million renovation says it has a new cold floor, a
// chiller system and clear dasher boards, so `kind` is 'refrigerated'.
//
// Neither the rink nor the city uses the word "outdoor"; the open-air reading
// rests on "weather-permitting" hours and weather closures on the rink's pages.
// `boards` stays 'unknown' even though the city mentions dasher boards and the
// rink rents full ice for hockey: no page calls it a hockey rink.
/** Read during the 2026-11-21 run. */
const READ = '2026-11-21';

const RINK_HOME = {
  name: 'The Providence Rink - Home (Winter 2026-2027 season)',
  url: 'https://theprovidencerink.com/',
  retrieved: READ,
};

const RINK_SKATING = {
  name: 'The Providence Rink - Ice Skating (admission and rental rates)',
  url: 'https://theprovidencerink.com/skating/',
  retrieved: READ,
};

const RINK_FAQ = {
  name: 'The Providence Rink - Winter FAQs',
  url: 'https://theprovidencerink.com/skating/faq/',
  retrieved: READ,
};

const CITY_RENOVATION = {
  name: 'City of Providence - Mayor Smiley Announces Opening of Providence Ice Rink and Start of Winter Programming (Dec. 23, 2024)',
  url: 'https://www.providenceri.gov/mayor-smiley-announces-opening-of-providence-ice-rink-and-start-of-winter-programming/',
  retrieved: READ,
};

export const region = {
  file: 'us-ri',
  region: 'RI',
  country: 'US',
  timezone: 'America/New_York',
  records: [
    {
      id: 'us-ri-providence-the-providence-rink',
      name: 'The Providence Rink',
      address: '2 Kennedy Plaza',
      city: 'Providence',
      q: '2 Kennedy Plaza, Providence, RI',
      kind: 'refrigerated',
      sheets: 1,
      boards: 'unknown',
      skate_rental: true,
      cost: 'fee',
      cost_note:
        'Admission (3 hours from purchase): adults $9, children 12 and under $6, seniors 65+ $6. Walk-up specials: military $7 adult daily; $7 college night Wed. 6-10 pm; $7 adult weekday lunch (12-2 pm) and after work (4-6 pm), not on school vacations or holidays. Skate rental $8.41, locker $3.27, helmet $2 (plus tax). Season passes: adult $90, child or senior $50, family 4-pack $250.',
      hours_note:
        'Winter 2026-2027 season late November to early March, weather permitting. Public skating daily 10 am-10 pm, with special hours for holidays and events. Ice bumper cars on weekends. Weather closures are posted on the rink site and its social accounts.',
      maintainer: 'city',
      phone: '401-680-7390',
      notes:
        'City of Providence rink in Kennedy Plaza downtown, renovated in 2024 with a new cold floor, chiller and clear dasher boards. Public skating, Learn to Skate, ice bumper cars and private full-ice rentals, including hockey rentals ($400 an hour). Rental skates come in hockey and figure styles; children 12 and under need an adult on site.',
      url: RINK_HOME.url,
      sources: [RINK_HOME, RINK_SKATING, RINK_FAQ, CITY_RENOVATION],
      status: 'seasonal',
    },
  ],
  pending: [],
};
