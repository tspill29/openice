// Oregon. Outdoor ice is rare west of the Cascades. The one rink found in
// this batch is Bend Park and Recreation District's Pavilion, which the
// district's own pages describe as skating "in the fresh air" with an
// "outdoor pavilion" and spectating "indoors and outdoors by the rink. Dress
// for the weather." The pages never say whether the rink is roofed, and never
// say how the ice is made, so `kind` stays 'unknown'.
//
// The second batch (Corvallis, Klamath Falls, Ashland, Sunriver, La Grande,
// Baker City) added three covered open-air rinks: Ashland's city rink in
// Lithia Park, the Bill Collier Ice Arena near Klamath Falls and the rink under
// the Pavilion at The Village at Sunriver. None of the three pages says how the
// ice is made, and none calls its sheet a hockey rink, so `kind` and `boards` are
// 'unknown'. The Klamath arena is parked: it is not in OpenStreetMap.
/** Read during the 2026-11-21 runs. */
const READ = '2026-11-21';

const ASHLAND = {
  name: 'City of Ashland Parks & Recreation — Ashland Rotary Centennial Ice Rink',
  url: 'https://www.ashlandoregon.gov/604/Ashland-Rotary-Centennial-Ice-Rink',
  retrieved: READ,
};

const ASHLAND_PRICES = {
  name: 'City of Ashland Parks & Recreation — Ice rink programs and pricing (2026-27 flyer)',
  url: 'https://www.ashlandoregon.gov/ImageRepository/Document?documentId=5261',
  retrieved: READ,
};

const KIS = {
  name: 'Klamath Ice Sports — Bill Collier Ice Arena',
  url: 'https://www.klamathicesports.org/',
  retrieved: READ,
};

const KIS_ABOUT = {
  name: 'Klamath Ice Sports — About Us',
  url: 'https://www.klamathicesports.org/page/show/8834890-about-us',
  retrieved: READ,
};

const SUNRIVER = {
  name: 'Alpine Entertainment (Sunriver Village Fun) — Ice Skating',
  url: 'https://www.sunrivervillagefun.com/sunriver-ice-skating/',
  retrieved: READ,
};

const BPRD = {
  name: 'Bend Park and Recreation District â€” The Pavilion',
  url: 'https://www.bendparksandrec.org/facility/the-pavilion/',
  retrieved: READ,
};

const BPRD_ICE = {
  name: 'Bend Park and Recreation District â€” Ice Sports',
  url: 'https://www.bendparksandrec.org/activities/sports/ice-sports/',
  retrieved: READ,
};

export const region = {
  file: 'us-or',
  region: 'OR',
  country: 'US',
  timezone: 'America/Los_Angeles',
  records: [
    {
      id: 'us-or-bend-the-pavilion',
      name: 'The Pavilion',
      address: '1001 SW Bradbury Way',
      city: 'Bend',
      // OpenStreetMap spells the street "Bradberry", so the address alone misses; ask for the venue.
      q: 'The Pavilion, Bend, Oregon',
      kind: 'unknown',
      sheets: 1,
      // The district calls it "Central Oregon's only NHL-sized ice sheet", runs
      // hockey leagues on it and its rules mention dasher boards.
      boards: 'full',
      pickup: true,
      skate_rental: true,
      warming_house: true,
      cost: 'fee',
      cost_note:
        'Drop-in public skate: adult (19â€“64) $10, older adult (65â€“79) $9, youth (3â€“18) and 80+ $8, 3 and under free; skate rental $4. Out-of-district residents pay 20% more. Family Skate, Cheap Skate and With A Child Skate sessions are $8 including rentals.',
      hours_note:
        'Ice season Oct. 21 to early April (opening tentative); session times vary, check the schedule. Closed Nov. 26 and Dec. 25; closes 5:30 pm Dec. 24; Dec. 31 8 amâ€“4 pm; Jan. 1 10 amâ€“8 pm.',
      maintainer: 'district',
      phone: '541-389-7588',
      notes:
        'Bend Park and Recreation District rink with public skating, hockey programs (Learn to Play, pickup hockey, stick time, leagues) and curling. No sticks during open skate. The district describes skating in the fresh air, an outdoor pavilion and an indoor viewing/warming room with a fireplace; it does not say whether the sheet is roofed. Roller skating in the off-season.',
      url: BPRD.url,
      sources: [BPRD, BPRD_ICE],
      status: 'seasonal',
    },
    {
      id: 'us-or-ashland-rotary-centennial',
      name: 'Ashland Rotary Centennial Ice Rink',
      address: '95 Winburn Way',
      city: 'Ashland',
      // Winburn Way runs the length of Lithia Park; ask for the rink by name.
      q: 'Ashland Rotary Centennial Ice Rink, Ashland, Oregon',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      // The flyer lists Adult Hockey sessions (games and shoot-around), Stick & Puck and Free Stick & Puck.
      pickup: true,
      skate_rental: true,
      cost: 'fee',
      cost_note:
        'Recreational skating: ages 0–5 free, 6–13 $4, 14 and up $5; skate rental $3. Hockey sessions: 0–5 free, 6–15 $5, 16 and up $9. Cheap Skate sessions have $1 rentals; Free Figure Skating and Free Stick & Puck sessions are free with your own skates. 10-admission multipasses sold online. A 3% fee is added to card payments.',
      hours_note:
        'The 2026-27 season opened Nov. 20, 2026; session times are on the city’s monthly schedule. The rink may close for bad weather.',
      maintainer: 'city',
      phone: '541-488-5340',
      notes:
        'City rink in Lithia Park at Winburn Way and Nutley Street, under a cover (a snow-load kit went on in July 2026). It did not open in 2025-26 while the cover was brought up to code. Learn to Skate lessons, school field trips and All In! adapted skating. No jumps, spins or hockey during recreational sessions.',
      url: ASHLAND.url,
      sources: [ASHLAND, ASHLAND_PRICES],
      status: 'seasonal',
    },
    {
      id: 'us-or-sunriver-village',
      name: 'The Village at Sunriver Ice Rink',
      city: 'Sunriver',
      // The operator's page gives no street address; ask for the village.
      q: 'The Village at Sunriver, Sunriver, Oregon',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      skate_rental: true,
      cost: 'fee',
      cost_note:
        'Per session: 13 and up $18, 5–12 $14, 4 and under free with a paying adult; skate assist $8. Thanksgiving and winter break: $20 / $15 / free, skate assist $10. $4 off with your own skates. Season pass $200 for the first skater, $100 for each additional.',
      hours_note:
        'Season runs from the weekend before Thanksgiving to the second weekend in April, weather permitting. Regular sessions: Sun 10 am–1 pm and 2–5 pm; Mon–Thu 3–8 pm; Fri–Sat 10 am–1 pm, 2–5 pm and 6–9 pm. Longer hours on school holidays.',
      maintainer: 'private',
      notes:
        'Seasonal rink "located right under the Pavilion" at The Village at Sunriver, run by Alpine Entertainment. Every skater needs a signed digital waiver. Skates from toddler 6 to men’s 15. Skate assists for children 12 and under, first come first served. Ice is resurfaced in the hour between sessions.',
      url: SUNRIVER.url,
      sources: [SUNRIVER],
      status: 'seasonal',
    },
  ],
  pending: [
    {
      id: 'us-or-klamath-falls-bill-collier',
      name: 'Bill Collier Ice Arena',
      city: 'Klamath Falls',
      region: 'OR',
      country: 'US',
      kind: 'unknown',
      blocked_on:
        'Not in OpenStreetMap under any name tried ("Bill Collier Ice Arena, Klamath Falls, Oregon", "Bill Collier Community Ice Arena", "Klamath Ice Sports"). The operator’s pages read give no street address.',
      notes:
        'Run by Klamath Ice Sports, a non-profit, which calls it Oregon’s premier outdoor ice arena, in a year-round multi-use pavilion. Public sessions Fri–Sun: admission $12, skate rental $5, skate helpers $10. Phone 541-850-5758. Home of the Klamath Falls Ice Hawks; hockey, figure skating and curling.',
      sources: [KIS, KIS_ABOUT],
    },
  ],
};
