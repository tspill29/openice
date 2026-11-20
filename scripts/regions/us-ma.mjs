// Massachusetts. Only Frog Pond so far, because it is the one Boston rink with
// a current page on the city's own site. The two outdoor rinks hockey players
// actually use — Kendall Square and the Kirrane rink at Larz Anderson — are
// parked: everything published about their prices and dates is last season's.
import { RETRIEVED } from '../sources.mjs';

const BOSTON = {
  name: 'City of Boston Parks and Recreation — Skating on Frog Pond',
  url: 'https://cityofboston.gov/parks/TTD/frogpond_winter.asp',
  retrieved: RETRIEVED,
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
  ],
  pending: [
    {
      id: 'us-ma-cambridge-kendall-square',
      name: 'Kendall Square Community Ice Rink',
      city: 'Cambridge',
      region: 'MA',
      country: 'US',
      kind: 'unknown',
      blocked_on:
        'Nothing current. Third-party listings disagree on admission ($1–5 against $7–19) and all describe last season; the operator’s own site at skatekendall.com was not read. Putting a price in the dataset from those would be a coin flip.',
      notes:
        'A seasonal outdoor rink open roughly mid-December to mid-March, renting both figure and hockey skates. Worth adding properly once the season is announced.',
      sources: [
        {
          name: 'Boston Central — Kendall Square Community Ice Rink',
          url: 'https://bostoncentral.com/activities/kendall-square-community-ice-rink/p2199.php',
          retrieved: RETRIEVED,
        },
      ],
    },
    {
      id: 'us-ma-brookline-larz-anderson',
      name: 'Kirrane Rink at Larz Anderson Park',
      city: 'Brookline',
      region: 'MA',
      country: 'US',
      kind: 'unknown',
      blocked_on:
        'Only last season’s listing found: a December opening with $10 admission, $8 for Brookline residents. Not confirmed for this winter, and the town’s own page was not read.',
      sources: [
        {
          name: 'Boston Central — Ice skating in Boston',
          url: 'https://bostoncentral.com/ice-skating-in-boston',
          retrieved: RETRIEVED,
        },
      ],
    },
  ],
};
