// Idaho. Every record is read from the operator's own page on 2026-11-21.
//
// What the pages do and do not say:
//   - Idaho Falls' Winter Outdoor Recreation page is the only city-run outdoor
//     rink in this batch. It says the rink is free. It also still carries a
//     "closed due to warm temperatures" notice dated 2/24/2025, last season's,
//     so the rink is 'seasonal' and the notes say the page is stale.
//   - Sun Valley's resort page calls its outdoor rink one of the few year-round
//     outdoor rinks in the country. Year-round almost certainly means chilled,
//     but the page never says refrigerated, so `kind` is 'unknown'.
//   - The Village at Meridian (a shopping centre) and CDA On Ice (a family-run
//     seasonal rink in McEuen Park) are private. Only CDA On Ice gives a price.
//   - No page calls any of these a hockey rink, so `boards` is 'none'
//     throughout, as in the Iowa and Connecticut records.
//
// Boise is in CLOSED: Idaho IceWorld is indoor, and Glide on Grove downtown is
// synthetic ice. Pocatello is left in the queue: the city's facilities PDF,
// which reportedly lists a winter rink at Oak St. and Yellowstone Ave., 404s.
//
// Second batch, read 2026-11-22:
//   - McCall's Gold Glove Park rink: the city's rink sign says "natural ice",
//     so `kind` is 'natural'. Hours are "Public Skate & Hockey" but nothing
//     calls it a hockey rink, so `boards` is 'unknown'. No price.
//   - The Pond in Ponderay, the Sandpoint area's only rink, is written up in
//     full but parked: its address geocodes only to a street midpoint. Its Our
//     Story page says boards and a chiller, so it is 'refrigerated'; tickets
//     are sold but no price is published, so `cost` is 'unknown'.
//   - Moscow, Twin Falls and Rexburg are in CLOSED; Hailey and Sandpoint in
//     PARTIAL (see scripts/places.mjs).
const READ = '2026-11-21';
const READ2 = '2026-11-22';

const IF_WINTER = {
  name: 'City of Idaho Falls Parks & Recreation — Winter Outdoor Recreation',
  url: 'https://www.idahofallsidaho.gov/572/Winter-Outdoor-Recreation',
  retrieved: READ,
};

const VILLAGE = {
  name: 'The Village at Meridian — Winter Skate',
  url: 'https://www.thevillageatmeridian.com/event/44898-ice-skating',
  retrieved: READ,
};

const CDA = {
  name: 'CDA On Ice',
  url: 'https://cdaonice.com/',
  retrieved: READ,
};

const CDA_FAQ = {
  name: 'CDA On Ice — Frequently Asked Questions',
  url: 'https://cdaonice.com/faq',
  retrieved: READ,
};

const MCCALL = {
  name: 'City of McCall Parks & Recreation — Outdoor Ice Rink',
  url: 'https://www.mccall.id.us/299/Outdoor-Ice-Rink',
  retrieved: READ2,
};

const MCCALL_RULES = {
  name: 'City of McCall Parks & Recreation — Ice Rink Guidelines',
  url: 'https://www.mccall.id.us/documentcenter/view/909',
  retrieved: READ2,
};

const POND = {
  name: 'The Pond presented by STCU',
  url: 'https://skatethepond.com/',
  retrieved: READ2,
};

const POND_STORY = {
  name: 'The Pond — Our Story',
  url: 'https://skatethepond.com/ourstory/',
  retrieved: READ2,
};

const POND_CONTACT = {
  name: 'The Pond — Reach Out (location)',
  url: 'https://skatethepond.com/reachout/',
  retrieved: READ2,
};

const PONDERAY = {
  name: 'City of Ponderay — The Pond Ice Skating Rink',
  url: 'https://cityofponderay.org/grants-and-community-projects/the-pond-ice-skating-rink/',
  retrieved: READ2,
};

const SUN_VALLEY = {
  name: 'Sun Valley Resort — Ice Skating',
  url: 'https://www.sunvalley.com/things-to-do/ice-skating/',
  retrieved: READ,
};

export const region = {
  file: 'us-id',
  region: 'ID',
  country: 'US',
  timezone: 'America/Boise',
  records: [
    {
      id: 'us-id-idaho-falls-tautphaus-park',
      name: 'Tautphaus Park Outdoor Ice Rink',
      address: 'Rollandet St. and Softball Dr.',
      city: 'Idaho Falls',
      // A street corner; ask for the park instead.
      q: 'Tautphaus Park, Idaho Falls, Idaho',
      kind: 'unknown',
      sheets: 1,
      boards: 'none',
      skate_rental: true,
      cost: 'free',
      cost_note:
        'The rink is free. Skates rent inside the Joe Marmo/Wayne Lehto Ice Arena during public skate times; keys or a driver’s license as deposit.',
      hours_note:
        'Open weather permitting; the city asks people not to skate above 32°F to protect the ice. The Ice Arena homepage carries the current status.',
      maintainer: 'city',
      notes:
        'In the field just east of the indoor ice arena. As read on 2026-11-21 the city page still showed last season’s notice (dated 2/24/2025) that the outdoor rink was closed for warm weather, so check before going.',
      url: IF_WINTER.url,
      sources: [IF_WINTER],
      status: 'seasonal',
    },
    {
      id: 'us-id-meridian-village-rink',
      name: 'The Village Rink at The Village at Meridian',
      address: '3597 E. Monarch Sky Ln.',
      city: 'Meridian',
      q: 'The Village at Meridian, Meridian, Idaho',
      kind: 'unknown',
      sheets: 1,
      boards: 'none',
      cost: 'unknown',
      hours_note:
        'November 17, 2026 – January 19, 2027, weather permitting. Mon–Fri 3–9 pm, Sat 12–9 pm, Sun 12–6 pm. Closed Nov 19 (tree lighting) and Christmas Day; Thanksgiving and Christmas Eve 12–6 pm. Sessions limited to 30 minutes.',
      maintainer: 'private',
      phone: '208-501-8207',
      notes: 'A seasonal rink at the shopping centre; spots are booked through the centre’s site. The page gives no price.',
      url: VILLAGE.url,
      sources: [VILLAGE],
      status: 'seasonal',
    },
    {
      id: 'us-id-coeur-d-alene-cda-on-ice',
      name: 'CDA On Ice',
      address: '504 E. Front Ave.',
      city: 'Coeur d’Alene',
      // A house number on Front Avenue risks a street midpoint; the rink is in McEuen Park.
      q: 'McEuen Park, Coeur d’Alene, Idaho',
      timezone: 'America/Los_Angeles',
      kind: 'unknown',
      sheets: 1,
      boards: 'none',
      skate_rental: true,
      cost: 'fee',
      cost_note:
        '90-minute sessions: ages 3–12 $14, 13 and up $18, skate rental included; $2 off with your own skates. Walkers $6. Spectators free.',
      hours_note:
        'November 6, 2026 – January 18, 2027. Seven sessions a day starting 10, 11:45, 1:30, 3:15, 5, 6:45 and 8:30; sometimes closed for private events.',
      maintainer: 'private',
      phone: '208-277-8069',
      notes:
        'A seasonal open-air rink in McEuen Park downtown, locally owned and run by the Layden family. Free lockers, reservable igloos, fire pit and patio heaters, food truck. Broomball sessions too.',
      url: CDA.url,
      sources: [CDA, CDA_FAQ],
      status: 'seasonal',
    },
    {
      id: 'us-id-sun-valley-outdoor-rink',
      name: 'Sun Valley Outdoor Ice Rink',
      city: 'Sun Valley',
      // The page gives no street address: "outside the Sun Valley Lodge".
      q: 'Sun Valley Lodge, Sun Valley, Idaho',
      kind: 'unknown',
      sheets: 1,
      boards: 'none',
      skate_rental: true,
      cost: 'unknown',
      hours_note:
        'Mon–Sat 11 am–12:45 pm, 2–3:45 pm, 5–7 pm; Sun 12–2 pm, 3:30–5:30 pm. Hours change and sessions can be cancelled for private functions or ice shows — call 208-622-2194.',
      maintainer: 'resort',
      phone: '208-622-2194',
      notes:
        'Outside the Sun Valley Lodge, looking out at Bald Mountain. The resort calls it one of the few year-round outdoor rinks in the country; it is home to the Sun Valley on Ice shows. A full-size indoor rink is alongside. The page gives no price.',
      url: SUN_VALLEY.url,
      sources: [SUN_VALLEY],
      status: 'active',
    },
    {
      id: 'us-id-mccall-gold-glove-park',
      name: 'Gold Glove Park Outdoor Ice Rink',
      address: '720 Fairway Dr.',
      city: 'McCall',
      // "Gold Glove Park" is not in OpenStreetMap; the house number resolves to the address itself.
      q: '720 Fairway Drive, McCall, Idaho',
      kind: 'natural',
      sheets: 1,
      boards: 'unknown',
      cost: 'unknown',
      hours_note:
        'Open daily when weather permits, noon to 8 pm, for public skate and hockey. Last season it opened January 27, 2026; the page sets no date for 2026–27.',
      maintainer: 'city',
      phone: '208-634-3006',
      notes:
        'Built and maintained by McCall Parks & Recreation. The city’s sign calls it natural ice that can get rough or uneven, and the page warns the surface is often uneven. No pets, keep pucks on the ice. Skate rentals are at McCall Sports Exchange, not at the rink. The page gives no price.',
      url: MCCALL.url,
      sources: [MCCALL, MCCALL_RULES],
      status: 'seasonal',
    },
  ],
  pending: [
    {
      id: 'us-id-ponderay-the-pond',
      name: 'The Pond',
      address: '995 Kootenai Cutoff Rd.',
      city: 'Ponderay',
      region: 'ID',
      country: 'US',
      blocked_on:
        'Not in OpenStreetMap as "The Pond" or "Field of Dreams, Ponderay", and "995 Kootenai Cutoff Road, Ponderay" returns only the Kootenai Cutoff Road midpoint. The operator places it at Hwy. 200 and Kootenai Cutoff Road; needs a geocodable venue name or a house-level address.',
      q: '995 Kootenai Cutoff Road, Ponderay, Idaho',
      timezone: 'America/Los_Angeles',
      kind: 'refrigerated',
      sheets: 1,
      boards: 'unknown',
      skate_rental: true,
      stick_and_puck: true,
      cost: 'unknown',
      cost_note:
        'Tickets are sold online in advance or on site (cards only, no cash); no price is published. Rental skates are free.',
      hours_note:
        'Seasonal, open in winter. The rink is uncovered and sessions can be cancelled when weather spoils the ice. Lit for skating after dark.',
      maintainer: 'private',
      notes:
        'At Hwy. 200 and Kootenai Cutoff Road; run as a non-profit by North Idaho Ice on a site the City of Ponderay provided. The operator lists boards, a chiller and a Zamboni, and calls it Bonner County’s first ice rink. Public skate (no sticks), stick & puck (helmets required) and private group ice.',
      url: POND.url,
      sources: [POND, POND_STORY, POND_CONTACT, PONDERAY],
      status: 'seasonal',
    },
  ],
};
