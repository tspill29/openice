// New York. Built from operators' own pages: NYC Parks' rink list and the
// Central Park Conservancy for the city, the state's Office of General Services
// for Albany, ORDA for Lake Placid, Buffalo Place, and the cities of Syracuse
// and Rochester.
//
// Several rinks on those lists are left out on purpose. Syracuse's John Dunn and
// Sunnycrest rinks are enclosed (the city says so), and Rochester's Genesee
// Valley Sports Complex is indoor. NYC Parks also lists Abe Stark Rink and World
// Ice Arena, which were not added because no page read says they are outdoor.
// LeFrak Center has a covered rink and an outdoor one; only the outdoor one is
// here. The Rink at Rockefeller Center is private and comes from its own page.
//
// Yonkers' one entry is Westchester County's natural skating at Tibbetts Brook
// Park, read on the county's own skating page.
//
// `kind` is 'unknown' everywhere except the Lake Placid oval, whose operator
// says it has a refrigeration system.
import { RETRIEVED } from '../sources.mjs';

/** The pages read for the rest of New York, a day after Canalside. */
const READ = '2026-11-21';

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

const BUFFALO_PLACE = {
  name: 'Buffalo Place — Our Events (2026-27 free ice-skating season, Rotary Rink)',
  url: 'https://www.buffaloplace.com/play/our-events/',
  retrieved: READ,
};

const ROC_SKATING = {
  name: 'City of Rochester — Ice skating in Rochester',
  url: 'https://www.cityofrochester.gov/departments/department-recreation-and-human-services-drhs/ice-skating-rochester',
  retrieved: READ,
};

const ROC_MLK = {
  name: 'City of Rochester — Dr. Martin Luther King Jr. Park & Ice Rink',
  url: 'https://www.cityofrochester.gov/locations/dr-martin-luther-king-jr-park-ice-rink',
  retrieved: READ,
};

const SYR_SKATE = {
  name: 'City of Syracuse Parks, Recreation & Youth Programs — Ice Skate',
  url: 'https://www.syr.gov/Living/Our-Community/Parks-Recreation-Youth-Services/Parks-Activities-and-Programs/Ice-Skate',
  retrieved: READ,
};

const SYR_CLINTON = {
  name: 'City of Syracuse — Clinton Square Ice Rink',
  url: 'https://www.syr.gov/Venues/Parks-Recreation-Community-Centers/Clinton-Square-Ice-Rink',
  retrieved: READ,
};

const ESP = {
  name: 'Empire State Plaza — Ice Rink (2026-2027 season)',
  url: 'https://empirestateplaza.ny.gov/ice-rink',
  retrieved: READ,
};

const ORDA_SKATING = {
  name: 'Lake Placid Olympic Center — Skate at the Olympic Center (Outdoor Public Skating)',
  url: 'https://lakeplacidolympiccenter.com/skating/',
  retrieved: READ,
};

const NYC_LIST = {
  name: 'NYC Parks — Ice Skating Rinks',
  url: 'https://www.nycgovparks.org/facilities/iceskating',
  retrieved: READ,
};

const nycParks = (n, rink) => ({
  name: `NYC Parks — Ice Skating Rinks: ${rink}`,
  url: `https://www.nycgovparks.org/facilities/iceskating/${n}`,
  retrieved: READ,
});

const CPC_GUIDE = {
  name: 'Central Park Conservancy — Outdoor ice skating in Central Park',
  url: 'https://www.centralparknyc.org/activities/guides/outdoor-ice-skating-in-central-park',
  retrieved: READ,
};

const DAVIS_VISIT = {
  name: 'Davis Center at the Harlem Meer — Plan Your Visit',
  url: 'https://daviscenter.centralparknyc.org/visit',
  retrieved: READ,
};

const WOLLMAN_PLAN = {
  name: 'Wollman Rink NYC — Plan Your Visit',
  url: 'https://wollmanrinknyc.com/plan/',
  retrieved: READ,
};

/** Pages read for the Yonkers batch. */
const READ_YONKERS = '2026-11-23';

const WC_SKATING = {
  name: 'Westchester County Parks — Skiing and Skating (Winter Activity Locations)',
  url: 'https://parks.westchestercountyny.gov/cross-country-skiing-and-skating',
  retrieved: READ_YONKERS,
};

const WC_TIBBETTS = {
  name: 'Westchester County Parks — Tibbetts Brook Park',
  url: 'https://parks.westchestercountyny.gov/tibbetts-brook-park',
  retrieved: READ_YONKERS,
};

/** Pages read for the 2026-11-23 partials batch. */
const READ_PARTIALS = '2026-11-23';

const ROCKEFELLER = {
  name: 'Rockefeller Center — The Rink at Rockefeller Center (tickets, hours, FAQs)',
  url: 'https://www.rockefellercenter.com/tickets/the-rink-at-rockefeller-center/',
  retrieved: READ_PARTIALS,
};

const CLOVE_PARK = {
  name: 'NYC Parks — Clove Lakes Park',
  url: 'https://www.nycgovparks.org/parks/clove-lakes-park',
  retrieved: READ,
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
    {
      id: 'us-ny-buffalo-rotary-rink',
      name: 'Rotary Rink at Fountain Plaza',
      city: 'Buffalo',
      // Nominatim has no feature for the rink itself; the rink is the plaza.
      q: 'Fountain Plaza, Buffalo, New York',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      skate_rental: true,
      cost: 'free',
      cost_note: 'Skating is free. Skate rental $2 for children, $3 for adults.',
      season: { opens: '12-05' },
      maintainer: 'district',
      phone: '716-854-7465',
      notes:
        'Run by Buffalo Place with the City of Buffalo. The season opens with the Downtown Christmas Tree Lighting on Saturday, Dec. 5, 2026 (skating from 5 pm). The rink is weather dependent: if the air reaches 45°F, call (716) 854-RINK or (716) 856-3150 before going.',
      url: BUFFALO_PLACE.url,
      sources: [BUFFALO_PLACE],
      status: 'seasonal',
    },
    {
      id: 'us-ny-rochester-mlk-park',
      name: 'Dr. Martin Luther King Jr. Park Ice Rink',
      address: '353 Court St.',
      city: 'Rochester',
      q: 'Martin Luther King Jr. Memorial Park, Rochester, New York',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      warming_house: true,
      skate_rental: true,
      cost: 'fee',
      cost_note:
        'Adults $5, youth $2, family $14 (2 adults, 4 youth), college students with ID $3, skate rental $3, season pass $60, value pass $20.',
      season: { opens: '11-27' },
      hours_note:
        'Open skates Mon–Fri 12–1:30, 3:40–5:10, 5:30–7 and 7:20–8:50 pm; Sat 12–8:50 pm in five sessions; Sun 12–7 pm. Adult open skate Mon–Fri 1:50–3:20 pm outside school recess. Closed Thanksgiving, Christmas and New Year’s Day.',
      maintainer: 'city',
      phone: '585-428-7541',
      notes:
        'The city’s one outdoor rink: a kidney-shaped surface with a warming shelter that has a heated floor and a fireplace. Reopens Friday, Nov. 27, 2026, weather permitting — call the rink for daily weather updates. Genesee Valley Sports Complex, the city’s other rink, is indoor.',
      url: ROC_MLK.url,
      sources: [ROC_MLK, ROC_SKATING],
      status: 'seasonal',
    },
    {
      id: 'us-ny-syracuse-clinton-square',
      name: 'Clinton Square Ice Rink',
      address: '2 Clinton Square',
      city: 'Syracuse',
      q: 'Clinton Square, Syracuse, New York',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      warming_house: true,
      skate_rental: true,
      cost: 'fee',
      cost_note: 'Adults $5, 12 and under $3, 55 and over $3, skate rental $5.',
      maintainer: 'city',
      phone: '315-423-0129',
      notes:
        'An open-air rink downtown, opened in 2001. The season starts after the tree lighting the day after Thanksgiving; the city’s two pages disagree on the last day (March 1 or March 2). Open weather permitting — call ahead. Under-12s need a parent or guardian, under-18s after dark, and photo ID is required.',
      url: SYR_CLINTON.url,
      sources: [SYR_CLINTON, SYR_SKATE],
      status: 'seasonal',
    },
    {
      id: 'us-ny-albany-empire-state-plaza',
      name: 'Empire State Plaza Ice Rink',
      city: 'Albany',
      q: 'Empire State Plaza, Albany, New York',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      skate_rental: true,
      cost: 'free',
      cost_note: 'Skating is free. Skate rental $5 with photo ID; lockers 25¢.',
      season: { opens: '12-04' },
      hours_note:
        'Tue–Fri 10 am–1:30 pm and 2:30–6 pm; Sat–Sun 10–12, 1–3 and 4–6 pm; closed Mondays. Holiday hours differ Dec. 24–Jan. 1.',
      maintainer: 'district',
      phone: '518-473-6299',
      notes:
        'Run by New York State on the plaza below the Capitol; rentals and lockers are in the glass pavilion beside the rink. No hockey equipment, speed or figure skating on the ice. For closures text ESPICE to 888777.',
      url: ESP.url,
      sources: [ESP],
      status: 'seasonal',
    },
    {
      id: 'us-ny-lake-placid-speed-skating-oval',
      name: 'James C. Sheffield Speed Skating Oval',
      city: 'Lake Placid',
      q: 'Olympic Speed Skating Oval, Lake Placid, New York',
      kind: 'refrigerated',
      sheets: 1,
      boards: 'unknown',
      skate_rental: true,
      cost: 'fee',
      cost_note:
        'Adults (20–64) $15; ages 7–19, 65+ and military $12; 6 and under free. Skate rental $10, skate assister $5, gear $5. Public-session season pass $50 (ages 7+), not sold Dec. 25–Jan. 4.',
      season: { opens: '11-27' },
      hours_note: 'Public sessions are 90 minutes, mostly 7–8:30 pm, with 11 am and 1:30 pm sessions on weekends.',
      maintainer: 'district',
      notes:
        'The outdoor oval beside the Olympic Center where Eric Heiden won five golds in 1980, run by the Olympic Regional Development Authority. Its refrigeration system was recently updated for a longer, steadier season. The schedule read starts Friday, Nov. 27.',
      url: ORDA_SKATING.url,
      sources: [ORDA_SKATING],
      status: 'seasonal',
    },
    {
      id: 'us-ny-new-york-wollman-rink',
      name: 'Wollman Rink',
      city: 'New York',
      q: 'Wollman Rink, Manhattan, New York',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      skate_rental: true,
      cost: 'fee',
      cost_note:
        'NYC Parks lists adults at $16 off-peak, $28 peak and $40 prime; seniors and ages 4–12 $11; skate rental $12; lockers $8. Season passes for 2026–27 are on sale.',
      season: { opens: '10-28', closes: '03-16' },
      maintainer: 'private',
      phone: '833-615-3500',
      notes:
        'In Central Park at 63rd Street, open daily Oct. 28, 2026 through March 16, 2027. Tickets are priced by day (off-peak, peak, prime), with community days on Veterans Day, MLK Day, Presidents’ Day and the last weekend. Unsafe weather can cancel sessions.',
      url: WOLLMAN_PLAN.url,
      sources: [WOLLMAN_PLAN, nycParks(5, 'Wollman Rink'), CPC_GUIDE],
      status: 'seasonal',
    },
    {
      id: 'us-ny-new-york-gottesman-rink',
      name: 'Gottesman Rink at the Davis Center',
      city: 'New York',
      q: 'Davis Center, Manhattan, New York',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      cost: 'unknown',
      maintainer: 'private',
      phone: '212-310-6650',
      notes:
        'Central Park’s north-end rink on the Harlem Meer, entered just south of 110th Street and Lenox Avenue. The Conservancy runs community skating, learn-to-skate, hockey and figure skating, and says the rink opens early November and runs through March. Entry to the Davis Center is free; program fees vary and were not published for this season.',
      url: DAVIS_VISIT.url,
      sources: [DAVIS_VISIT, CPC_GUIDE, nycParks(4, 'Gottesman Rink at the Davis Center')],
      status: 'seasonal',
    },
    {
      id: 'us-ny-new-york-bryant-park',
      name: 'The Rink at Bryant Park',
      city: 'New York',
      q: 'Bryant Park, New York',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      skate_rental: true,
      cost: 'free',
      cost_note:
        'Free if you bring your own skates; advance online booking is required for everyone. Skate rental $18.72–$60.32 depending on the date. Helmets free.',
      season: { opens: '10-28' },
      hours_note: 'Daily 8 am–10 pm; 8 am–midnight Nov. 19–Jan. 3.',
      maintainer: 'private',
      phone: '917-438-5166',
      notes:
        'Between 40th and 42nd Streets, open rain or shine. NYC Parks gives the closing date as "February 28, 2026", which cannot be right for a season opening Oct. 28, 2026, so no closing date is recorded.',
      url: nycParks(3, 'The Rink at Bryant Park').url,
      sources: [nycParks(3, 'The Rink at Bryant Park'), NYC_LIST],
      status: 'seasonal',
    },
    {
      id: 'us-ny-new-york-rockefeller-center',
      name: 'The Rink at Rockefeller Center',
      city: 'New York',
      q: 'Rockefeller Center, Manhattan, New York',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      skate_rental: true,
      cost: 'fee',
      cost_note:
        'Timed tickets: General Skate from $22, VIP Skate from $131. Every guest on the rink level needs a ticket, including non-skating chaperones. Skate rental on site; lockers are free.',
      season: { opens: '10-10' },
      hours_note: 'Daily 9 am–midnight; hours vary for holidays and special events. Sessions are 60 minutes from the booked entry time.',
      maintainer: 'private',
      phone: '877-692-7625',
      notes:
        'The sunken plaza rink below 30 Rock, skated since 1936. The 2026–27 season opened Oct. 10, 2026. Enter on the rink level via 49th Street between Fifth and Sixth Avenues. The operator says the rink runs outdoors in most weather; severe weather can delay or cancel sessions. Under-6s must skate with an adult and ages 7–13 must be supervised.',
      url: ROCKEFELLER.url,
      sources: [ROCKEFELLER],
      status: 'seasonal',
    },
    {
      id: 'us-ny-new-york-lefrak-lakeside',
      name: 'LeFrak Center at Lakeside (outdoor rink)',
      city: 'New York',
      q: 'LeFrak Center at Lakeside, Brooklyn, New York',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      cost: 'unknown',
      season: { opens: '11-11' },
      maintainer: 'private',
      phone: '718-340-3312',
      notes:
        'In Prospect Park, Brooklyn, near Lincoln Road and Parkside/Ocean Avenue. Two rinks: the covered one opened Oct. 31, 2026, and the outdoor one starts on Veterans Day, Nov. 11, weather permitting. Skating is in reserved 90-minute sessions; rates are on prospectpark.org/lakeside, which was not read.',
      url: nycParks(2, 'LeFrak Center at Lakeside').url,
      sources: [nycParks(2, 'LeFrak Center at Lakeside')],
      status: 'seasonal',
    },
    {
      id: 'us-ny-new-york-clove-lakes',
      name: 'WWII Veterans War Memorial Ice Skating Rink',
      city: 'New York',
      // The rink has no feature of its own in Nominatim, so this pins the park; the rink is on its Victory Blvd. side.
      q: 'Clove Lakes Park, Staten Island, New York',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      skate_rental: true,
      cost: 'fee',
      cost_note: 'Admission $15 for all ages; skate rental $7.',
      season: { opens: '11-07', closes: '03-28' },
      hours_note:
        'Fri 4–10 pm; Sat noon–4 and 6–10 pm; Sun noon–6 pm; also open on public-school holidays. Closed Dec. 24 and 25.',
      maintainer: 'city',
      phone: '718-720-1010',
      notes:
        'An outdoor rink in Clove Lakes Park, Staten Island, on Victory Boulevard west of Clove Road. Snack bar and a skating school (718-390-7245).',
      url: nycParks(6, 'WWII Veterans War Memorial Ice Skating Rink').url,
      sources: [nycParks(6, 'WWII Veterans War Memorial Ice Skating Rink'), CLOVE_PARK],
      status: 'seasonal',
    },
    {
      id: 'us-ny-yonkers-tibbetts-brook-park',
      name: 'Tibbetts Brook Park skating',
      address: '355 Midland Avenue',
      city: 'Yonkers',
      q: 'Tibbetts Brook Park, Yonkers, New York',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      skate_rental: false,
      restrooms: true,
      cost: 'free',
      cost_note: 'The county says admission to its winter skating is free everywhere except Ward Pound Ridge Reservation. Bring your own skates.',
      hours_note: 'Seven days a week during daylight hours, only when the county posts the safe-ice flag or sign.',
      maintainer: 'county',
      phone: '914-864-7275',
      notes:
        'Westchester County lists Tibbetts Brook Park as a winter skating location; its skating is on county lakes and ponds, and the page does not name the water here. Ice is checked daily, and skating is allowed only while the white flag with the green ball (or a sign) is posted. Daily ice updates: county parks Facebook page or (914) 864-PARK.',
      url: WC_SKATING.url,
      sources: [WC_SKATING, WC_TIBBETTS],
      status: 'seasonal',
    },
  ],
  pending: [],
};
