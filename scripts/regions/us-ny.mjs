// New York. One rink so far: Buffalo's Canalside, which has a current 2026-27
// announcement. Rochester's own outdoor rinks are real but its list for this
// winter is not published yet, so they are parked rather than guessed at.
import { RETRIEVED } from '../sources.mjs';

const ESD = {
  name: 'Empire State Development — Ice at Canalside to open for the 2026-2027 season on November 20',
  url: 'https://esd.ny.gov/esd-media-center/press-releases/echdc-announces-ice-canalside-open-2026-2027-season-november20',
  retrieved: RETRIEVED,
};

const WATERFRONT = {
  name: 'Buffalo Waterfront — Canal Ice Rink',
  url: 'https://buffalowaterfront.com/venue/canal-ice-rink',
  retrieved: RETRIEVED,
};

export const region = {
  file: 'us-ny',
  region: 'NY',
  country: 'US',
  timezone: 'America/New_York',
  records: [
    {
      id: 'us-ny-buffalo-canalside',
      name: 'Ice at Canalside',
      city: 'Buffalo',
      q: 'Canalside, Buffalo, New York',
      kind: 'unknown',
      sheets: 1,
      boards: 'none',
      lights: true,
      skate_rental: true,
      restrooms: true,
      cost: 'fee',
      cost_note:
        'Adults $8, ages 6–12 and military $5, 5 and under free, individual season pass $49. Prices are unchanged from last season.',
      season: { opens: '11-20', closes: '03-01' },
      maintainer: 'district',
      notes:
        'Skating on the restored canals rather than one pad, plus curling, ice bikes and ice bumper cars. Free sessions turn up through the winter — Project Play WNY has sponsored free February-break mornings, and there have been free sled-hockey try-outs.',
      url: WATERFRONT.url,
      sources: [ESD, WATERFRONT],
      status: 'seasonal',
    },
  ],
  pending: [
    {
      id: 'us-ny-rochester-city-rinks',
      name: 'City of Rochester outdoor rinks',
      city: 'Rochester',
      region: 'NY',
      country: 'US',
      kind: 'flooded',
      blocked_on:
        'Rochester had not published its 2026-27 outdoor rink list when this was built — cityofrochester.gov/winter-activities redirects to the autumn programme guide. Nets go up only at the rinks where hockey is allowed, so which rinks those are matters and cannot be guessed.',
      notes:
        'Genesee Valley Sports Complex, 131 Elmwood Ave., appeared on earlier seasons’ lists. Worth revisiting in December.',
      sources: [
        {
          name: 'City of Rochester — Winter activities',
          url: 'https://cityofrochester.gov/winter-activities',
          retrieved: RETRIEVED,
        },
      ],
    },
  ],
};
