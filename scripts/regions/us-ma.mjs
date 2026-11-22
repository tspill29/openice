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
// The 2026-11-22 run added Newton's Auburndale Cove, Quincy's city rink on
// Hancock Street and Pittsfield's Wahconah Park rink, each from the city's own
// page. Pittsfield's page still carries last season's closing notice, so that
// rink is 'unverified' until the city posts 2026–27 dates.
import { RETRIEVED } from '../sources.mjs';

const READ = '2026-11-21';

const READ2 = '2026-11-22';

const NEWTON = {
  name: 'City of Newton Parks & Recreation — Public Outdoor Skating',
  url: 'https://www.newtonma.gov/government/parks-recreation-culture/recreation-programs/public-outdoor-skating',
  retrieved: READ2,
};

const QUINCY = {
  name: 'City of Quincy — Ice Skating Rink',
  url: 'https://www.quincyma.gov/specialevents/outdoor_skating_rink.php',
  retrieved: READ2,
};

const PITTSFIELD = {
  name: 'City of Pittsfield Parks & Recreation — Ice Rink',
  url: 'https://www.pittsfieldma.gov/862/Ice-Rink',
  retrieved: READ2,
};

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
    {
      id: 'us-ma-newton-auburndale-cove',
      name: 'Auburndale Cove',
      address: 'West Pine Street',
      city: 'Newton',
      q: 'Auburndale Cove, Newton, MA',
      kind: 'natural',
      sheets: 1,
      boards: 'none',
      cost: 'unknown',
      hours_note:
        'When the city calls the ice safe: Sat and Sun 9 am–4:30 pm, Mon–Fri 2–4:30 pm. Call the ice-status line daily; the page gives no season dates.',
      maintainer: 'city',
      phone: '617-796-1536',
      notes:
        'The city’s public outdoor skating spot, on open water by West Pine Street in Auburndale. Parks & Recreation checks the ice regularly against its own thickness standard (9 inches of black ice or 12 of snow ice) and posts the current status on its page and hotline. Skate at your own risk.',
      url: NEWTON.url,
      sources: [NEWTON],
      status: 'seasonal',
    },
    {
      id: 'us-ma-quincy-hancock-street',
      name: 'Quincy Ice Skating Rink',
      address: '1485 Hancock Street',
      city: 'Quincy',
      q: '1485 Hancock Street, Quincy, MA',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      cost: 'unknown',
      hours_note:
        'Opens Tuesday, Dec. 1, 2026. The city points to its Recreation Division for the season schedule and gives no closing date.',
      maintainer: 'city',
      phone: '617-376-1394',
      notes:
        'A seasonal city rink listed under Quincy’s Special Events, at 1485 Hancock St. in Quincy Center. The page’s address calls it the outdoor skating rink; it gives no price, surface, rental or hours. The phone is the Recreation Department’s.',
      url: QUINCY.url,
      sources: [QUINCY],
      status: 'seasonal',
    },
    {
      id: 'us-ma-pittsfield-wahconah-park',
      name: 'Pittsfield Ice Rink at Wahconah Park',
      address: '105 Wahconah Street',
      city: 'Pittsfield',
      q: 'Wahconah Park, Pittsfield, MA',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      lights: true,
      skate_rental: false,
      cost: 'unknown',
      hours_note:
        'Dawn to dusk when open, sometimes closed for ice maintenance. As read on 2026-11-22 the page still says the rink is closed for the season, with no 2026–27 dates.',
      maintainer: 'city',
      phone: '413-499-9371',
      notes:
        'The city calls it an outdoor, lighted ice rink, run by Parks & Recreation at Wahconah Park. Bring your own skates — the city has none to lend. No hockey sticks or pucks during open skate. Check the city page before going.',
      url: PITTSFIELD.url,
      sources: [PITTSFIELD],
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
