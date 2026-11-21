// Oregon. Outdoor ice is rare west of the Cascades. The one rink found in
// this batch is Bend Park and Recreation District's Pavilion, which the
// district's own pages describe as skating "in the fresh air" with an
// "outdoor pavilion" and spectating "indoors and outdoors by the rink. Dress
// for the weather." The pages never say whether the rink is roofed, and never
// say how the ice is made, so `kind` stays 'unknown'.
/** Read during the 2026-11-21 run. */
const READ = '2026-11-21';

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
  ],
  pending: [],
};
