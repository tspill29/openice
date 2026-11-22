// Nebraska. Four cities have outdoor ice with a page behind it: Omaha (three
// rinks, none of them city-run — Omaha Parks lists only the indoor Motto McLean
// arena), Norfolk (the refrigerated Johnson Park rink) and Grand Island (a
// flooded detention cell at Suck's Lake Park).
//
// `kind` is 'unknown' except where the page says how the ice is made: Norfolk's
// page names its chillers, Grand Island's says the department floods the cell.
// `boards` is 'unknown' throughout — no page calls any of these a hockey rink.
//
// UNMC is a public university; the schema has no university maintainer, so it
// is recorded as 'private' (not the city, county or a park district).
const READ = '2026-11-21';
const READ2 = '2026-11-22';

const NORFOLK = {
  name: 'City of Norfolk Parks and Recreation — Johnson Park Ice Rink',
  url: 'https://norfolkne.gov/government/departments/parks-and-recreation/parks/johnson-park/johnson-park-ice-rink.html',
  retrieved: READ,
};

const NORFOLK_PARK = {
  name: 'City of Norfolk Parks and Recreation — Johnson Park',
  url: 'https://norfolkne.gov/government/departments/parks-and-recreation/parks/johnson-park/',
  retrieved: READ,
};

const UNMC = {
  name: 'University of Nebraska Medical Center, Center for Healthy Living — Ice Skating at UNMC',
  url: 'https://www.unmc.edu/cfhl/facilities/ice-rink.html',
  retrieved: READ,
};

const RIVERFRONT = {
  name: 'The RiverFront (Omaha) — Heartland of America Park, Skate Ribbon',
  url: 'https://theriverfrontomaha.com/visit-the-riverfront/heartland-of-america-park/',
  retrieved: READ,
};

const HEARTWOOD = {
  name: 'Heartwood Preserve — Winterland Ice Skating',
  url: 'https://heartwoodomaha.com/events/43991-winterland-ice-skating-Saturday-2026',
  retrieved: READ,
};

const GIPARKS = {
  name: "Grand Island Parks and Recreation — Suck's Lake/Park",
  url: 'https://www.giparks.com/o/gipr/page/sucks-lakepark',
  retrieved: READ,
};

const NPICE_FEES = {
  name: 'NPIce, Inc — Rink & Fees',
  url: 'https://npice.com/rink-fees/',
  retrieved: READ2,
};

const NPICE_ABOUT = {
  name: 'NPIce, Inc — About Us',
  url: 'https://npice.com/about-us/',
  retrieved: READ2,
};

const NPICE_CLASSES = {
  name: 'NPIce, Inc — Classes & Leagues',
  url: 'https://npice.com/classes-leagues/',
  retrieved: READ2,
};

export const region = {
  file: 'us-ne',
  region: 'NE',
  country: 'US',
  timezone: 'America/Chicago',
  records: [
    {
      id: 'us-ne-norfolk-johnson-park',
      name: 'Johnson Park Ice Rink',
      address: '101 E. Nebraska Ave.',
      city: 'Norfolk',
      q: 'Johnson Park, Norfolk, Nebraska',
      kind: 'refrigerated',
      sheets: 1,
      boards: 'unknown',
      skate_rental: true,
      warming_house: true,
      pickup: true,
      cost: 'free',
      cost_note: 'Free admission; skate rental $3. Open hockey $3 a day or $30 for the season. Private rental $150/hour.',
      hours_note:
        'Daily 6–9 pm, weekends 1–9 pm. Open hockey Wednesdays 4–5:30 pm and weekends 9 am–noon. A waiver is required. Closes for rain, warm or humid weather, equipment trouble and severe cold.',
      maintainer: 'city',
      phone: '402-844-2250',
      notes:
        'The city runs chillers and a Zamboni here; in summer the slab is a basketball court. Rentals include the warming house.',
      url: NORFOLK.url,
      sources: [NORFOLK, NORFOLK_PARK],
      status: 'seasonal',
    },
    {
      id: 'us-ne-omaha-unmc',
      name: 'UNMC Ice Rink',
      address: 'S. 42nd St. between Emile St. and Dewey Ave.',
      city: 'Omaha',
      q: 'Michael F. Sorrell Center for Health Science Education, Omaha, Nebraska',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      skate_rental: true,
      restrooms: true,
      stick_and_puck: false,
      cost: 'fee',
      cost_note:
        '$5 for the general public, skate rental included. Free for UNMC, UNO, UNL, UNK, Clarkson College and Nebraska Medicine staff and students and their families.',
      hours_note:
        'Closes when it is too cold or too warm; the rink posts closures on its Facebook page, The Ice at the UNMC, or call 402-559-0697. A waiver is required for every skater.',
      maintainer: 'private',
      phone: '402-559-0697',
      notes:
        'On the north side of the Sorrell Center on the UNMC campus. No organized sports or sporting equipment, so no sticks. Park in Garage 6 off 41st St.',
      url: UNMC.url,
      sources: [UNMC],
      status: 'seasonal',
    },
    {
      id: 'us-ne-omaha-riverfront-skate-ribbon',
      name: 'Skate Ribbon at Heartland of America Park',
      address: '8th St. & Farnam St.',
      city: 'Omaha',
      q: 'Heartland of America Park, Omaha, Nebraska',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      skate_rental: true,
      restrooms: true,
      cost: 'free',
      cost_note: 'Free with your own skates. Rentals $5 adults, $4 for 12 and under.',
      hours_note:
        'Reservations are required for ice skating Fridays through Sundays. A waiver is required for every skater; check in at the Skate Kiosk first.',
      maintainer: 'private',
      phone: '402-599-6760',
      notes:
        'A skating loop through the park: roller skating in warm months, ice in winter. Run by The RiverFront (Omaha MECA). No skate sharpening.',
      url: RIVERFRONT.url,
      sources: [RIVERFRONT],
      status: 'seasonal',
    },
    {
      id: 'us-ne-omaha-heartwood-winterland',
      name: 'Winterland at Heartwood Preserve',
      address: '301 S. 145th St.',
      city: 'Omaha',
      q: 'Heartwood Preserve, Omaha, Nebraska',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      skate_rental: true,
      cost: 'free',
      cost_note: 'Skating, skate rentals and skating aids are free; reservations are required.',
      hours_note: 'Sessions are listed on the Heartwood events calendar through Jan. 1, 2027.',
      maintainer: 'private',
      notes: 'An outdoor rink in the Heartwood Preserve development in west Omaha, sponsored by Applied Underwriters.',
      url: HEARTWOOD.url,
      sources: [HEARTWOOD],
      status: 'seasonal',
    },
    {
      id: 'us-ne-grand-island-sucks-lake',
      name: "Suck's Lake Park skating cell",
      address: '1707 W. Oklahoma Ave.',
      city: 'Grand Island',
      q: "Suck's Lake, Grand Island, Nebraska",
      kind: 'flooded',
      sheets: 1,
      boards: 'unknown',
      cost: 'unknown',
      maintainer: 'city',
      phone: '308-389-0290',
      notes:
        'Weather permitting, Parks floods a detention cell beside the lake for skating. Skating on the lake itself is not allowed. Southeast corner of Harrison Rd. and W. Oklahoma Ave.',
      url: GIPARKS.url,
      sources: [GIPARKS],
      status: 'seasonal',
    },
    {
      id: 'us-ne-north-platte-npice',
      name: 'NPIce Outdoor Rink',
      address: 'Centennial Park, near Union Ave. and Francis St.',
      city: 'North Platte',
      q: 'Centennial Park, North Platte, Nebraska',
      kind: 'refrigerated',
      sheets: 1,
      boards: 'full',
      skate_rental: true,
      pickup: true,
      cost: 'fee',
      cost_note:
        '$8 admission; skate rental $3, pusher $5, sharpening $5. Season pass $150 (skate rental included); 5-visit punch card $35. Drop-in hockey $10, or $100 for the season. Private ice $150/hour.',
      hours_note:
        'No 2026-27 schedule was posted when read; the events calendar still showed 2025-26 sessions. Learn to Skate runs Saturdays; adult drop-in hockey is weekly in the mornings.',
      maintainer: 'private',
      notes:
        'A portable refrigerated rink, 90 by 70 feet, with dasher boards, acrylic glass and an ice resurfacer, run by the nonprofit NPIce, Inc. Home of the North Platte Ice Breakers youth hockey program; adult broomball too. Full hockey gear and a caged helmet are recommended for hockey sessions. Contact NPIcerink@gmail.com.',
      url: NPICE_FEES.url,
      sources: [NPICE_FEES, NPICE_ABOUT, NPICE_CLASSES],
      status: 'seasonal',
    },
  ],
  pending: [],
};
