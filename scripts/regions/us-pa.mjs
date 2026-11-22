// Pennsylvania. Five rinks from five operators' own pages, all read for the
// 2026-27 season except DCNR's Presque Isle page, which is undated guidance
// that does not change season to season. Bethlehem was added 2026-11-22.
//
// Philadelphia Parks & Recreation's five rinks (Rizzo, Scanlon, Laura Sims,
// Simons, Tarken) are not here: the only page found is dated Jan. 9, 2026 —
// last season — and it never says which of them are open-air. See PARTIAL in
// scripts/places.mjs.
//
// `kind` is 'unknown' for the four built rinks: none of the pages says
// whether the ice is refrigerated. Misery Bay is lake ice by definition.
const READ = '2026-11-21';

const DILWORTH = {
  name: 'Center City District — Rothman Orthopaedics Ice Rink at Dilworth Park',
  url: 'https://centercityphila.org/explore/dilworth-park-winter/rink/',
  retrieved: READ,
};

const RIVERRINK = {
  name: 'Delaware River Waterfront Corporation — Independence Blue Cross RiverRink Winterfest',
  url: 'https://www.riverrink.com/',
  retrieved: READ,
};

const SCHENLEY = {
  name: 'City of Pittsburgh CitiParks — Schenley Skating Rink',
  url: 'https://www.pittsburghpa.gov/Recreation-Events/CitiParks/Schenley-Skating-Rink',
  retrieved: READ,
};

const BETHLEHEM = {
  name: 'City of Bethlehem — Earl E. Schaffer Bethlehem Municipal Ice Rink',
  url: 'https://bethlehem-pa.gov/Recreation/Recreation-Activities/Ice-Rink',
  retrieved: '2026-11-22',
};

const PRESQUE_ISLE = {
  name: 'PA DCNR — Enjoy the Winter at Presque Isle State Park',
  url: 'https://www.pa.gov/agencies/dcnr/recreation/where-to-go/state-parks/find-a-park/presque-isle-state-park/winter',
  retrieved: READ,
};

export const region = {
  file: 'us-pa',
  region: 'PA',
  country: 'US',
  timezone: 'America/New_York',
  records: [
    {
      id: 'us-pa-philadelphia-dilworth-park',
      name: 'Rothman Orthopaedics Ice Rink at Dilworth Park',
      address: '1 S. 15th St.',
      city: 'Philadelphia',
      // The address is City Hall's block; ask for the park itself.
      q: 'Dilworth Park, Philadelphia, Pennsylvania',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      skate_rental: true,
      cost: 'fee',
      cost_note: 'Admission $8 age 10 and under, $10 age 11 and older; skate rental $11. Groups of 10+ $16 a head with rental. College students $3 on Thursday College Nights.',
      season: { opens: '11-13', closes: '02-21' },
      hours_note: 'Daily, Nov. 13, 2026 – Feb. 21, 2027. Mon–Thu noon–9 pm, Fri noon–11 pm, Sat 11:30 am–11 pm, Sun 11:30 am–9 pm. 90-minute sessions with a 30-minute break between.',
      maintainer: 'private',
      phone: '215-983-1291',
      notes: 'The fountain on the west side of City Hall, turned into a rink each winter by the Center City District. Advance tickets recommended; sled skating for skaters with disabilities from Jan. 4.',
      url: DILWORTH.url,
      sources: [DILWORTH],
      status: 'seasonal',
    },
    {
      id: 'us-pa-philadelphia-riverrink',
      name: 'Independence Blue Cross RiverRink Winterfest',
      address: '101 S. Columbus Blvd.',
      city: 'Philadelphia',
      q: '101 South Columbus Boulevard, Philadelphia, PA 19106',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      skate_rental: true,
      cost: 'fee',
      cost_note: 'Skating admission $5, skate rental $12. Entry to the Winterfest site is free.',
      season: { opens: '11-27', closes: '02-28' },
      hours_note: 'Open 7 days a week, holidays included, Nov. 27, 2026 – Feb. 28, 2027. Tickets are limited; reservations recommended.',
      maintainer: 'private',
      phone: '215-925-7465',
      notes: 'An NHL-sized rink on the Delaware River waterfront, run by the Delaware River Waterfront Corporation, with heated cabins, fire pits and food around it.',
      url: RIVERRINK.url,
      sources: [RIVERRINK],
      status: 'seasonal',
    },
    {
      id: 'us-pa-pittsburgh-schenley-park',
      name: 'Schenley Skating Rink',
      address: '10341 Overlook Dr.',
      city: 'Pittsburgh',
      // The street number does not geocode; OSM has the rink itself.
      q: 'Schenley Skating Rink, Pittsburgh',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      skate_rental: true,
      cost: 'fee',
      cost_note: 'Adults $6, seniors and veterans $5, youth $3; skate rental $3. Online tickets add a $0.90 fee.',
      season: { opens: '11-21', closes: '03-31' },
      hours_note: 'Ice from November through March; the city page says the 2026-27 season opens Saturday, Nov. 21. Public sessions every day of the week, weather dependent; some late sessions are adults only. Closed Thanksgiving and Christmas Day.',
      maintainer: 'city',
      phone: '412-422-6523',
      notes: 'A CitiParks rink in Schenley Park, open since 1975; ice in winter, roller skating May–August. Sessions cap at 300 skaters.',
      url: SCHENLEY.url,
      sources: [SCHENLEY],
      status: 'seasonal',
    },
    {
      id: 'us-pa-bethlehem-municipal-ice-rink',
      name: 'Earl E. Schaffer Bethlehem Municipal Ice Rink',
      address: "345 Illick's Mill Rd.",
      city: 'Bethlehem',
      q: "345 Illick's Mill Road, Bethlehem, PA",
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      skate_rental: true,
      cost: 'fee',
      cost_note: 'Public skate $8 youth (17 and under) and seniors (62+), $9 adults; skate rental $4. Season passes $70–$80 resident, $100–$110 non-resident. Stick time $12 a player, goalies free.',
      season: { opens: '11-13', closes: '03-15' },
      hours_note: 'Open mid-October to mid-March, weather permitting; public skate from Nov. 13. Sun, Mon, Wed 1–3 pm; Tue, Thu 2:30–4:30 pm; Fri 7–9 pm; Sat 1–3 and 7–9 pm. Holiday hours vary; sessions subject to staffing and weather.',
      maintainer: 'city',
      phone: '610-865-7000',
      notes: "The city calls it the Lehigh Valley's only outdoor Olympic-sized rink. Rentable for hockey ($340 an hour) and stick-and-puck sessions from Nov. 17; pick-up games are not allowed. Adaptive skate by appointment. The phone is the city's main line; the page gives none for the rink.",
      url: BETHLEHEM.url,
      sources: [BETHLEHEM],
      status: 'seasonal',
    },
    {
      id: 'us-pa-erie-misery-bay',
      name: 'Misery Bay, Presque Isle State Park',
      city: 'Erie',
      q: 'Misery Bay, Erie County, Pennsylvania',
      kind: 'lake',
      sheets: 1,
      boards: 'none',
      cost: 'unknown',
      maintainer: 'none',
      notes: 'DCNR names Misery Bay and Presque Isle Bay as popular for skating on natural ice. The park does not monitor ice thickness; it advises at least 4 in. for one skater and 7 in. for a small group.',
      url: PRESQUE_ISLE.url,
      sources: [PRESQUE_ISLE],
      status: 'seasonal',
    },
  ],
  pending: [],
};
