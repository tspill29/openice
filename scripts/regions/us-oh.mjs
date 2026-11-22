// Ohio. Five of the first six places have a current outdoor rink with an
// operator page behind it: Cleveland (Public Square), Cincinnati (Elm Street
// Plaza, where the old Fountain Square rink moved in 2025), Toledo (The Ribbon
// at Glass City Metropark), Akron (Lock 3) and Dayton (RiverScape MetroPark).
// Columbus has none found yet; see PARTIAL in scripts/places.mjs.
//
// `kind` is 'refrigerated' only for The Ribbon, whose page says the trail is
// refrigerated through 14 miles of tubing. The others never say how the ice is
// made, so they are 'unknown'.
// `boards` is 'unknown' throughout — none of these pages calls its rink a
// hockey rink, and Lock 3 says no hockey is permitted.
//
// Calendar check: the Cleveland, Cincinnati and Akron pages give weekday-dated
// hours without a year. Their weekdays fit 2026-27 (Fri Nov 27, Mon Nov 23,
// Mon Jan 18 for MLK Day, Mon Feb 15 for Presidents Day). 2020-21 has the same
// calendar, but Cleveland's $15 ticket is up from the $12 of 2023-24, and
// Cincinnati's page is at Elm Street Plaza, where the rink only moved in 2025.
const READ = '2026-11-21';
// Batch 2 (read 2026-11-22): Cuyahoga Falls (city page, 2026/27 schedule) and
// the Ottawa Park rink in Toledo, which the Sylvania search turned up — it is
// run by Sylvania Tam-O-Shanter but sits in Toledo. Neither page says how the
// ice is made, so both are 'unknown'. Ottawa Park hosts leagues and daily
// drop-in hockey, but its pages never call it a hockey rink, so boards stays
// 'unknown'.
const READ2 = '2026-11-22';

const CF = {
  name: 'City of Cuyahoga Falls — Ice Skating Rink',
  url: 'https://www.cityofcf.com/places/ice-skating-rink',
  retrieved: READ2,
};

const OTTAWA = {
  name: 'Ottawa Park Ice Rink (managed by Sylvania Tam-O-Shanter)',
  url: 'https://ottawaparkrink.com/',
  retrieved: READ2,
};

const OTTAWA_DROPIN = {
  name: 'Ottawa Park Ice Rink — Drop-In Hockey',
  url: 'https://ottawaparkrink.com/drop-in-hockey',
  retrieved: READ2,
};

const OTTAWA_PUBLIC = {
  name: 'Ottawa Park Ice Rink — Public Skating',
  url: 'https://ottawaparkrink.com/public-skating',
  retrieved: READ2,
};

const CLE_PS = {
  name: 'Winterland CLE — Cleveland Foundation Ice Skating Rink, Public Square',
  url: 'https://winterlandcle.com/skating',
  retrieved: READ,
};

const ELM = {
  name: 'Elm Street Plaza — UC Health Ice Rink presented by Fifth Third Bank',
  url: 'https://elmstreetplazacincy.com/ice-rink/',
  retrieved: READ,
};

const RIBBON = {
  name: 'Metroparks Toledo — Winter at The Ribbon',
  url: 'https://metroparkstoledo.com/features-and-rentals/winter-at-the-ribbon/',
  retrieved: READ,
};

const RIBBON_HOME = {
  name: 'Metroparks Toledo — The Ribbon at Glass City Metropark',
  url: 'https://metroparkstoledo.com/features-and-rentals/the-ribbon/',
  retrieved: READ,
};

const LOCK3_WINTER = {
  name: 'City of Akron, Lock 3 — Winter Activities',
  url: 'https://akronohio.gov/departments/lock_3/winter_activities.php',
  retrieved: READ,
};

const LOCK3_ABOUT = {
  name: 'City of Akron, Lock 3 — About',
  url: 'https://akronohio.gov/departments/lock_3/about.php',
  retrieved: READ,
};

const FIVE_RIVERS = {
  name: 'Five Rivers MetroParks — Ice Skating',
  url: 'https://www.metroparks.org/things-to-do/ice-skating/',
  retrieved: READ,
};

export const region = {
  file: 'us-oh',
  region: 'OH',
  country: 'US',
  timezone: 'America/New_York',
  records: [
    {
      id: 'us-oh-cleveland-public-square',
      name: 'Cleveland Foundation Ice Skating Rink',
      address: 'Public Square (Cleveland Foundation Centennial Plaza)',
      city: 'Cleveland',
      q: 'Public Square, Cleveland, Ohio',
      kind: 'unknown',
      sheets: 1,
      size_ft: { length: 99, width: 66 },
      boards: 'unknown',
      skate_rental: true,
      cost: 'fee',
      cost_note:
        '$15 including skate rental, or a 10-pack for $130. Card only, sold at the skate-rental kiosk during rink hours; sales end 30 minutes before close.',
      hours_note:
        'Opens Fri. Nov. 27, 5–10 pm. Through Dec. 20: Tue–Fri 5–10 pm, Sat 12–10 pm, Sun 12–8 pm, closed Mon. Dec. 21–31 daily 12–10 pm (shorter Dec. 24, 25 and 31). January and February: Wed–Fri 5–10 pm, Sat 12–10 pm, Sun 12–8 pm, closed Mon–Tue except MLK Day and Presidents Day 12–6 pm. Closes for weather or ice; closures posted on social media.',
      // The page does not name the operator; it is not a city department page.
      maintainer: 'private',
      notes:
        'A 66 × 99 ft oval on Public Square, 150 skaters at a time. Fully ADA accessible — wheelchairs reach the ice through the resurfacer doors. A heated tent (the Cheer Garden) sits rink-side.',
      url: CLE_PS.url,
      sources: [CLE_PS],
      status: 'seasonal',
    },
    {
      id: 'us-oh-cincinnati-elm-street-plaza',
      name: 'UC Health Ice Rink at Elm Street Plaza',
      address: '150 W. Fifth St.',
      city: 'Cincinnati',
      q: 'Elm Street Plaza, Cincinnati, Ohio',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      skate_rental: true,
      cost: 'fee',
      cost_note:
        '$12 a person including skate rental; children 5 and under free with a paid adult. Card or mobile payment. A waiver must be signed before skating.',
      hours_note:
        'Nov. 7 – Feb. 21. Most weeks Mon–Wed 3–8 pm, Thu–Fri 3–10 pm, Sat 9 am–11 pm, Sun 9 am–8 pm; Thanksgiving week from noon; Dec. 18 – Jan. 3 daily 9 am–11 pm. Admission and rentals end an hour before close.',
      maintainer: 'private',
      notes:
        'The downtown rink that used to be on Fountain Square, now on Elm Street Plaza outside the convention center. A warming tent, igloos and pergolas can be rented.',
      url: ELM.url,
      sources: [ELM],
      status: 'seasonal',
    },
    {
      id: 'us-oh-toledo-the-ribbon',
      name: 'The Ribbon at Glass City Metropark',
      address: '1505 Front St.',
      city: 'Toledo',
      q: 'Glass City Metropark, Toledo, Ohio',
      kind: 'refrigerated',
      sheets: 2,
      boards: 'unknown',
      skate_rental: true,
      cost: 'unknown',
      cost_note: 'Admission and skate rental are sold at Market Hall beside the trail. The pages read give no price.',
      season: { opens: '11-21', closes: '02-28' },
      hours_note:
        'The 2026–27 season is scheduled Nov. 21, 2026 – Feb. 28, 2027, and may be extended a week at a time through March 14, weather permitting.',
      maintainer: 'district',
      phone: '419-407-9717',
      notes:
        'A 1,000-ft refrigerated skating trail with rolling hills, about 25,000 sq ft of ice, joined to a 5,000 sq ft beginner rink called the Pond. Resurfaced by Zamboni.',
      url: RIBBON.url,
      sources: [RIBBON, RIBBON_HOME],
      status: 'seasonal',
    },
    {
      id: 'us-oh-akron-lock-3',
      name: 'Lock 3 ice rinks',
      address: 'Lock 3 Park, off S. Main St.',
      city: 'Akron',
      q: 'Lock 3 Park, Akron, Ohio',
      kind: 'unknown',
      sheets: 2,
      boards: 'unknown',
      skate_rental: true,
      cost: 'unknown',
      cost_note:
        'College students get $5 off skating with ID on Wednesdays 3–9 pm. The page gives party prices but no general admission price.',
      hours_note: 'Lock 3 is closed Mondays and Tuesdays. The page points to separate ice-rink hours, which were not read.',
      maintainer: 'city',
      notes:
        'The City of Akron runs two seasonal outdoor rinks at Lock 3 downtown, with ice bumper cars. Winter opens with the Welcome Santa Parade the day after Thanksgiving. No hockey is permitted on the rink.',
      url: LOCK3_WINTER.url,
      sources: [LOCK3_WINTER, LOCK3_ABOUT],
      status: 'seasonal',
    },
    {
      id: 'us-oh-dayton-riverscape',
      name: 'MetroParks Ice Rink at RiverScape MetroPark',
      address: '237 E. Monument Ave.',
      city: 'Dayton',
      q: 'RiverScape MetroPark, Dayton, Ohio',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      skate_rental: true,
      cost: 'fee',
      cost_note: 'Admission $7; skate rental $3 more. Age 3 and under free with a paying adult. Season passes available.',
      hours_note:
        'Opens each year on the Friday after Thanksgiving and stays open daily through February, with extended holiday hours in December.',
      maintainer: 'district',
      notes:
        'Five Rivers MetroParks’ rink under a covered pavilion beside the Great Miami River downtown, resurfaced by Zamboni. A heated tent is kept at 70 degrees, and the RiverScape Café is next to it.',
      url: FIVE_RIVERS.url,
      sources: [FIVE_RIVERS],
      status: 'seasonal',
    },
    {
      id: 'us-oh-cuyahoga-falls-downtown',
      name: 'Downtown Cuyahoga Falls Ice Skating Rink',
      address: '2085 Front St.',
      city: 'Cuyahoga Falls',
      q: 'Downtown Pavilion, Cuyahoga Falls, Ohio',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      skate_rental: true,
      stick_and_puck: false,
      cost: 'free',
      cost_note:
        'Admission free for everyone. Skate rental $5 (youth 1 to adult 13). Card only (Visa, MasterCard, Discover) — no cash in 2026/27. No skate sharpening.',
      season: { opens: '11-28', closes: '02-15' },
      hours_note:
        '2026/27: opens Nov. 28 (12–8 pm). Fri 3–8 pm, Sat–Sun 12–8 pm; rentals end 15 minutes before close. Holiday break Dec. 18 – Jan. 4 daily 12–8 pm; Dec. 24 and 31 10 am–4 pm; closed Dec. 25 and Jan. 1; open Jan. 18 and Feb. 15 (tentative last day) 12–8 pm. Subject to weather and ice.',
      maintainer: 'city',
      phone: '330-971-8100',
      notes:
        'The city’s seasonal rink on the plaza by the Downtown Pavilion and Amphitheater. Hockey sticks, pucks and play are prohibited at all times. Parks and Recreation: 330-971-8225.',
      url: CF.url,
      sources: [CF],
      status: 'seasonal',
    },
    {
      id: 'us-oh-toledo-ottawa-park',
      name: 'Ottawa Park Outdoor Rink',
      address: '2015 Parkside Dr.',
      city: 'Toledo',
      q: '2015 Parkside Drive, Toledo, Ohio',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      skate_rental: true,
      pickup: true,
      cost: 'fee',
      cost_note: 'Public skating admission is sold online through the rink’s booking calendar. The pages read give no price.',
      hours_note: 'Sessions are scheduled on the online facility calendar; the pages read list no fixed hours. 2026-27 programming starts in December (adult league Mondays from Dec. 7).',
      // City park, run by Sylvania Tam-O-Shanter (Sylvania Recreation Corp).
      maintainer: 'private',
      phone: '419-885-1167',
      notes:
        'Billed as the only open-air ice rink in northwest Ohio and southeast Michigan, in historic Ottawa Park. Daily drop-in hockey (full gear required), adult league, free youth Toledo Ice Crew program, and public and freestyle sessions.',
      url: OTTAWA.url,
      sources: [OTTAWA, OTTAWA_PUBLIC, OTTAWA_DROPIN],
      status: 'seasonal',
    },
  ],
  pending: [],
};
