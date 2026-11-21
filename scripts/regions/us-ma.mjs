// Massachusetts. Frog Pond came first (2026-11-20). The 2026-11-21 run added
// the state DCR's one outdoor rink in Boston (Kelly, Jamaica Plain), the
// Kendall Square rink in Cambridge from its operator's own 2026–27 pages, and
// Worcester's Common Oval and Elm Park ponds from the city's pages.
//
// Brookline's Kirrane rink at Larz Anderson stays parked: the town's pages say
// nothing about the 2026–27 season, and the town put out RFQs to design a
// replacement rink in October 2025.
//
// `maintainer` for Kelly is 'district' only because the schema has no value
// for a state agency. DCR runs it; the schedule page says some DCR rinks are
// leased to other operators and does not say which.
import { RETRIEVED } from '../sources.mjs';

const READ = '2026-11-21';

const BOSTON = {
  name: 'City of Boston Parks and Recreation — Skating on Frog Pond',
  url: 'https://cityofboston.gov/parks/TTD/frogpond_winter.asp',
  retrieved: RETRIEVED,
};

const DCR_SCHEDULE = {
  name: 'Massachusetts DCR — Ice Skating Rink Schedule',
  url: 'https://www.mass.gov/info-details/dcr-ice-skating-rink-schedule',
  retrieved: READ,
};

const DCR_KELLY = {
  name: 'Massachusetts DCR — Kelly Outdoor Rink',
  url: 'https://www.mass.gov/locations/dcr-kelly-outdoor-rink',
  retrieved: READ,
};

const KENDALL = {
  name: 'Skate @ Canal District Kendall',
  url: 'https://www.skatekendall.com/',
  retrieved: READ,
};

const KENDALL_RATES = {
  name: 'Skate @ Canal District Kendall — Admission and Rates',
  url: 'https://www.skatekendall.com/admissionandrates',
  retrieved: READ,
};

const WORCESTER_OVAL = {
  name: 'City of Worcester — Ice Skating on the Oval',
  url: 'https://www.worcesterma.gov/worcester-common-oval/ice-skating',
  retrieved: READ,
};

const WORCESTER_ELM = {
  name: 'City of Worcester — Elm Park',
  url: 'https://www.worcesterma.gov/city-parks/elm-park',
  retrieved: READ,
};

export const region = {
  file: 'us-ma',
  region: 'MA',
  country: 'US',
  timezone: 'America/New_York',
  records: [
    {
      id: 'us-ma-boston-frog-pond',
      name: 'Boston Common Frog Pond',
      city: 'Boston',
      // Naming the Common as well finds nothing; the pond is its own feature.
      q: 'Frog Pond, Boston',
      kind: 'unknown',
      sheets: 1,
      boards: 'none',
      lights: true,
      skate_rental: true,
      restrooms: true,
      cost: 'fee',
      cost_note:
        'Charged by height: anyone over 58 inches pays the adult rate, shorter skaters have paid nothing in past seasons. The rate changes year to year — check before you go.',
      hours_note: 'The city says November through March.',
      maintainer: 'private',
      phone: '617-635-2120',
      notes:
        'Run by the Skating Club of Boston in partnership with Boston Parks, in the middle of the Common. A skating pond with a café and a warming area, not a hockey rink.',
      url: BOSTON.url,
      sources: [BOSTON],
      status: 'seasonal',
    },
    {
      id: 'us-ma-boston-kelly-outdoor',
      name: 'DCR Kelly Outdoor Rink',
      address: '1 Marbury Terrace',
      city: 'Boston',
      q: '1 Marbury Terrace, Jamaica Plain, Boston, MA',
      kind: 'unknown',
      sheets: 1,
      boards: 'none',
      skate_rental: true,
      cost: 'unknown',
      cost_note:
        'DCR lists skate rental at $5 for everyone (Mon–Fri 3–7 pm, Sat 1–7 pm, Sun noon–7 pm). It gives no admission price.',
      hours_note:
        '12/12/2026 to 3/14/2027, weather permitting. Sun–Fri noon–7:30 pm, Sat 1–7:30 pm. Closed Christmas Day; Christmas Eve 10 am–2:50 pm; New Year’s Day 10 am–3:50 pm.',
      maintainer: 'district',
      phone: '617-727-7000',
      notes:
        'The state Department of Conservation and Recreation’s one outdoor rink in Boston, in Jamaica Plain. Parking on site; wheelchair accessible, with adaptive skating equipment. DCR’s other Boston rinks on the same schedule are not described as outdoor.',
      url: DCR_KELLY.url,
      sources: [DCR_KELLY, DCR_SCHEDULE],
      status: 'seasonal',
    },
    {
      id: 'us-ma-cambridge-kendall-square',
      name: 'Skate @ Canal District Kendall',
      address: '300 Athenaeum Street',
      city: 'Cambridge',
      q: '300 Athenaeum Street, Cambridge, MA',
      kind: 'unknown',
      sheets: 1,
      boards: 'none',
      skate_rental: true,
      cost: 'fee',
      cost_note:
        'Adults $7, students and seniors $5, children 13 and under $3. Skate rental $12 adults, $7 children under 13. Season passes from $30. Free all day during the holiday ice show, Dec. 12–13, 2026.',
      hours_note:
        'Mid-December to mid-March, weather permitting. Mon noon–5, Tue–Thu noon–8, Fri noon–9, Sat 11–9, Sun 11–6.',
      maintainer: 'private',
      phone: '617-492-0941',
      notes:
        'A seasonal outdoor rink in a landscaped plaza off 3rd Street in Kendall Square, with a heated pavilion. Rents figure and hockey skates; lessons and private rentals. Waiver required.',
      url: KENDALL.url,
      sources: [KENDALL, KENDALL_RATES],
      status: 'seasonal',
    },
    {
      id: 'us-ma-worcester-common-oval',
      name: 'Oval Ice Skating Rink, Worcester Common',
      city: 'Worcester',
      q: 'Worcester Common, Worcester, MA',
      kind: 'unknown',
      sheets: 1,
      boards: 'none',
      skate_rental: true,
      cost: 'fee',
      cost_note:
        'Admission $6, children 5 and under free; groups of 10 or more $5, booked ahead on 508-929-0162. Skate rental $6. Free skate events Dec. 4 and 18, Jan. 18 and Jan. 22–24.',
      hours_note:
        'Opens Dec. 4, 2026 with the Festival of Lights; last day Feb. 21, 2027. Fri 5–9 pm, Sat and Sun 1–6 pm, longer in school vacations. Weather hotline 508-929-0777.',
      maintainer: 'private',
      phone: '508-929-0777',
      notes:
        'A 12,000-square-foot city rink on the Common downtown, opened in 2012 and managed by Legends Global, the DCU Center operator. Music, concessions and holiday lights. Not a hockey rink.',
      url: WORCESTER_OVAL.url,
      sources: [WORCESTER_OVAL],
      status: 'seasonal',
    },
    {
      id: 'us-ma-worcester-elm-park-ponds',
      name: 'Elm Park Ponds',
      city: 'Worcester',
      q: 'Elm Park, Worcester, MA',
      kind: 'pond',
      sheets: 1,
      boards: 'none',
      cost: 'unknown',
      maintainer: 'none',
      notes:
        'The city’s park page says the eastern side of Elm Park, around Lincoln Pond, has ponds for ice skating in winter. It says nothing about ice checks or who decides when it is safe. Natural ice: check it yourself.',
      url: WORCESTER_ELM.url,
      sources: [WORCESTER_ELM],
      status: 'unverified',
    },
  ],
  pending: [
    {
      id: 'us-ma-brookline-larz-anderson',
      name: 'Kirrane Rink at Larz Anderson Park',
      city: 'Brookline',
      region: 'MA',
      country: 'US',
      kind: 'unknown',
      blocked_on:
        'Nothing current. The town facility page (2023) gives 23 Newton St. and calls it an outdoor skating rink, but no town page read on 2026-11-21 says whether or when it opens for 2026–27, and the town put out RFQs to design a new rink in October 2025. The only prices found are last season’s third-party listing ($10, $8 residents).',
      sources: [
        {
          name: 'Town of Brookline — Recreation: Kirrane Ice Skating Rink',
          url: 'https://www.brooklinema.gov/facilities/facility/details/recreation-kirraneiceskatingrink-49',
          retrieved: READ,
        },
        {
          name: 'Town of Brookline — Ice Rink Feasibility Study',
          url: 'https://www.brooklinema.gov/1985/ice-rink-feasibility-study',
          retrieved: READ,
        },
        {
          name: 'Boston Central — Ice skating in Boston',
          url: 'https://bostoncentral.com/ice-skating-in-boston',
          retrieved: RETRIEVED,
        },
      ],
    },
  ],
};
