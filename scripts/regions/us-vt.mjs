// Vermont. Only one rink so far: the Spruce Peak Village rink in Stowe, read on
// the resort's own page and on the Stowe Area Association's listing.
//
// The rest of the first Vermont batch was checked on 2026-11-21 and either had
// no outdoor ice on the city's own pages (Rutland, Barre, Montpelier — see
// scripts/places.mjs) or would not load: enjoyburlington.com refused the
// connection and sbvt.gov reset it, so Burlington and South Burlington are
// still in the queue rather than built from search summaries.
const READ = '2026-11-21';

const SPRUCE_PEAK = {
  name: 'Spruce Peak — Ice Skating',
  url: 'https://www.sprucepeak.com/play/winter-activities-iceskating',
  retrieved: READ,
};

const GO_STOWE = {
  name: 'Go Stowe (Stowe Area Association) — Ice Skating at Spruce Peak Village',
  url: 'https://gostowe.com/listing/ice-skating-spruce-peak-village',
  retrieved: READ,
};

export const region = {
  file: 'us-vt',
  region: 'VT',
  country: 'US',
  timezone: 'America/New_York',
  records: [
    {
      id: 'us-vt-stowe-spruce-peak-village',
      name: 'Spruce Peak Village Ice Rink',
      address: '7416 Mountain Road',
      city: 'Stowe',
      // Mountain Road (VT 108) runs for miles, but this number resolves to its
      // own house point inside Spruce Peak Village, not a street midpoint.
      q: '7416 Mountain Road, Stowe, VT',
      // Neither page says whether the ice is chilled or flooded.
      kind: 'unknown',
      sheets: 1,
      // Neither page calls it a hockey rink or mentions boards.
      boards: 'none',
      skate_rental: true,
      cost: 'free',
      cost_note:
        'The Go Stowe listing says the rink is free to use and open to the public. The resort page gives no price.',
      hours_note:
        'The resort says the rink reopens on Thanksgiving, November 26, 2026, and is open daily through the winter. No daily hours are given. DJ "Glow Skate" nights: Dec. 26, Jan. 16, Feb. 13, Feb. 20 and Mar. 13.',
      maintainer: 'resort',
      phone: '802-760-4061',
      notes:
        'An outdoor rink in the middle of Spruce Peak Village at Stowe Mountain Resort, steps from the lodge and the Spruce Camp base lodge. Bring your own skates or rent them at the Adventure Center. The phone number is the resort\'s activities line, not the rink\'s.',
      url: SPRUCE_PEAK.url,
      sources: [SPRUCE_PEAK, GO_STOWE],
      status: 'seasonal',
    },
  ],
  pending: [],
};
