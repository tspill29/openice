// Vermont. Spruce Peak Village in Stowe (the resort's page and the Stowe Area
// Association's listing), the Town of Fairlee's Lake Morey Skating Trail (the
// town's lake page and its trail-rules sheet), and the Great Ice! rinks on City
// Bay in North Hero (greaticevt.org, the volunteer group that runs them).
//
// Everything else checked on 2026-11-21 is in scripts/places.mjs: no outdoor ice
// on the town's own pages (Rutland, Barre, Montpelier, Middlebury, St.
// Johnsbury), an enclosed rink (Brattleboro), or sites that refused the
// connection (enjoyburlington.com, sbvt.gov), so Burlington and South
// Burlington are not built from search summaries.
const READ = '2026-11-21';

const FAIRLEE_LAKE = {
  name: 'Town of Fairlee — Lake Morey',
  url: 'https://fairleevt.gov/lakemorey',
  retrieved: READ,
};

const FAIRLEE_RULES = {
  name: 'Town of Fairlee — Lake Morey Skating Trail Rules (PDF)',
  url: 'https://fairleevt.gov/uploads/dm/1915/Lake_Morey_Skating_Trail_Rules.pdf',
  retrieved: READ,
};

const GREAT_ICE = {
  name: 'Great Ice! — Skating',
  url: 'https://greaticevt.org/',
  retrieved: READ,
};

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
    {
      id: 'us-vt-fairlee-lake-morey-skating-trail',
      name: 'Lake Morey Skating Trail',
      city: 'Fairlee',
      q: 'Lake Morey, Fairlee, VT',
      // Natural ice on the lake itself, which the town maintains as a trail.
      kind: 'lake',
      sheets: 1,
      // The rules sheet mentions "the marked trail and rink" but never boards or hockey.
      boards: 'unknown',
      cost: 'free',
      cost_note: 'The town’s rules sheet says the trail is free for public use; donations are taken at fairleevt.gov.',
      hours_note:
        'The rules sheet gives trail hours of 8 a.m. to 5 p.m., weather dependent. The town ended the 2026 season on Feb. 26 and says it looks forward to the 2027 skating season; no opening date is posted yet.',
      maintainer: 'city',
      phone: '802-333-4363',
      notes:
        'A Town of Fairlee maintained skating trail and rinks on Lake Morey, for bladed sports only (no walking, biking or fishing on the maintained ice). Skate at your own risk: the town warns of unmarked obstacles and natural hazards. The phone is the town office.',
      url: FAIRLEE_LAKE.url,
      sources: [FAIRLEE_LAKE, FAIRLEE_RULES],
      status: 'seasonal',
    },
    {
      id: 'us-vt-north-hero-city-bay',
      name: 'Great Ice! Rinks on City Bay',
      city: 'North Hero',
      q: 'City Bay, North Hero, VT',
      // The page says the rinks are on North Hero's frozen City Bay, Lake Champlain.
      kind: 'lake',
      // The page says "lighted rinks", plural, without a count.
      sheets: 1,
      boards: 'unknown',
      lights: true,
      skate_rental: true,
      cost: 'unknown',
      cost_note: 'The page gives no price for skating. Skate loans are self-service; it does not say whether they cost anything.',
      hours_note:
        'Skate loans are available 24/7 from the Dwayne Cormier Winter Station, behind Kraemer & Kin. The page posts ice conditions and thickness; on 2026-11-21 it read "Waiting for Winter", 0 inches. The Great Ice! festival is in February.',
      maintainer: 'volunteer',
      notes:
        'Lighted rinks on the frozen bay in North Hero village, kept by the volunteer Great Ice! group, whose donations pay for rink maintenance, lighting and the Zamboni. Restrooms are at Hero’s Welcome General Store, Kraemer & Kin and North Hero House. The page counts more than one rink but not how many; this record stands for them all.',
      url: GREAT_ICE.url,
      sources: [GREAT_ICE],
      status: 'seasonal',
    },
  ],
  pending: [],
};
