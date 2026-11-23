// Montana. Three operator pages carry this state: Bozeman Parks and Recreation,
// Helena Parks, Recreation & Open Lands, and Butte-Silver Bow Parks and
// Recreation each list their rinks, and Anaconda-Deer Lodge County lists The
// Common. Missoula's one city-page rink is Pineview,
// which volunteers build.
//
// Not here, and why:
//   - Billings: the parks site's Veterans Park page lists no rink; the only
//     description of the rink found was a KTVQ story from November 2022.
//   - Great Falls: the city FAQ says it has not made ice at Gibson Park "for
//     some time now".
//
// `kind` is 'unknown' except where the page says how the ice is made: Helena
// says its unattended rinks are flooded each morning, and Missoula calls
// Pineview a natural ice rink. `boards` is 'unknown' throughout — no page calls
// any of these a hockey rink.
const READ = '2026-11-21';

const BOZEMAN = {
  name: 'City of Bozeman Parks and Recreation — Ice Rinks',
  url: 'https://www.bozemanmt.gov/departments/parks-and-recreation/parks/ice-rinks',
  retrieved: READ,
};

const HELENA = {
  name: 'City of Helena Parks, Recreation & Open Lands — Memorial Park Ice Rink and Free City Ice Rinks',
  url: 'https://www.helenamt.gov/Departments/Parks-Recreation-and-Open-Lands/Recreation-Activities',
  retrieved: READ,
};

const MISSOULA = {
  name: 'City of Missoula Parks & Recreation — Pineview Park',
  url: 'https://www.ci.missoula.mt.us/182/Pineview-Park',
  retrieved: READ,
};

const ANACONDA = {
  name: 'Anaconda-Deer Lodge County Parks & Recreation — The Common',
  url: 'https://www.adlc.us/Facilities/Facility/Details/The-Common-5',
  retrieved: '2026-11-22',
};

const BUTTE = {
  name: 'Butte-Silver Bow Parks & Recreation — Ice Skating Rinks',
  url: 'https://www.bsbmt.gov/809/Ice-Skating-Rinks',
  retrieved: READ,
};

const BOZEMAN_HOURS = 'Mon–Fri noon–10 pm, Sat–Sun 10 am–10 pm. Closed when the ice is soft.';
const BOZEMAN_STALE =
  'The city builds these as the weather allows and sets no open or close date. When read in November 2026 the page still said every rink was closed for the 2025/2026 season.';

/** A Bozeman city rink. */
function bzn({ slug, name, address, q, sheets = 1, pickup, notes }) {
  return {
    id: `us-mt-bozeman-${slug}`,
    name,
    address,
    city: 'Bozeman',
    q: q ?? `${address}, Bozeman, MT`,
    kind: 'unknown',
    sheets,
    boards: 'unknown',
    pickup,
    cost: 'unknown',
    hours_note: BOZEMAN_HOURS,
    maintainer: 'city',
    phone: '406-582-2300',
    notes: notes ? `${notes} ${BOZEMAN_STALE}` : BOZEMAN_STALE,
    url: BOZEMAN.url,
    sources: [BOZEMAN],
    status: 'seasonal',
  };
}

/** A Butte-Silver Bow rink. The page gives cross-streets, not addresses. */
function butte({ slug, name, address, q, city = 'Butte', lights, notes }) {
  return {
    id: `us-mt-${city.toLowerCase()}-${slug}`,
    name,
    address,
    city,
    q,
    kind: 'unknown',
    sheets: 1,
    boards: 'unknown',
    lights,
    cost: 'unknown',
    maintainer: 'city',
    phone: '406-497-6565',
    notes: notes ?? 'Butte-Silver Bow Parks and Recreation keeps this rink in the winter months.',
    url: BUTTE.url,
    sources: [BUTTE],
    status: 'seasonal',
  };
}

export const region = {
  file: 'us-mt',
  region: 'MT',
  country: 'US',
  timezone: 'America/Denver',
  records: [
    // ── Bozeman ────────────────────────────────────────────────────────────
    bzn({
      slug: 'southside',
      name: 'Southside Park',
      address: 'Fifth Avenue and College Street',
      q: 'Southside Park, Bozeman, Montana',
      sheets: 2,
      pickup: true,
      notes: 'Two rinks: the upper (tennis court) rink, where drop-in informal hockey is allowed, and the lower (field) rink.',
    }),
    bzn({
      slug: 'beall',
      name: 'Beall Park',
      address: 'Villard Street and Black Avenue',
      q: 'Beall Park, Bozeman, Montana',
    }),
    bzn({
      slug: 'bogert',
      name: 'Anderson Pavilion at Bogert Park',
      address: '325 S. Church Ave.',
      // Church Avenue is long; the park is its own feature.
      q: 'Bogert Park, Bozeman, Montana',
      notes: 'Closed to the public Tuesdays and Thursdays 4–6 pm for skating lessons, weather permitting.',
    }),

    // ── Helena ─────────────────────────────────────────────────────────────
    {
      id: 'us-mt-helena-memorial-park',
      name: 'Memorial Park Ice Rink',
      city: 'Helena',
      q: 'Memorial Park, Helena, Montana',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      skate_rental: true,
      cost: 'fee',
      cost_note: 'Daily admission, skate rental included: ages 0–3 free, 4–17 $2.00, 18+ $2.50.',
      season: { opens: '12-15', closes: '02-28' },
      hours_note:
        'Wed–Fri 4–8 pm, Sat 11 am–8 pm, Sun noon–6 pm; daily 11 am–8 pm over the Helena school winter break. Weather dependent — if the west gate is locked the rink is closed for maintenance.',
      maintainer: 'city',
      phone: '406-443-8774',
      notes:
        'The staffed city rink, open mid-December through February. Skates and concessions are handed out through the building windows; larger rental sizes are limited.',
      url: HELENA.url,
      sources: [HELENA],
      status: 'seasonal',
    },
    {
      id: 'us-mt-helena-cunningham-park',
      name: 'Cunningham Park',
      address: '1234 Floweree St.',
      city: 'Helena',
      q: 'Cunningham Park, Helena, Montana',
      kind: 'flooded',
      sheets: 1,
      boards: 'unknown',
      skate_rental: false,
      cost: 'free',
      hours_note: 'Dawn to dusk. Flooded in the mornings, weather permitting — stay off while it freezes.',
      maintainer: 'city',
      notes: 'An unattended city rink: bring your own gear and share the ice.',
      url: HELENA.url,
      sources: [HELENA],
      status: 'seasonal',
    },
    {
      id: 'us-mt-helena-lincoln-park',
      name: 'Lincoln Park',
      address: '1800 N. Roberts St.',
      city: 'Helena',
      q: 'Lincoln Park, Helena, Montana',
      kind: 'flooded',
      sheets: 1,
      boards: 'unknown',
      skate_rental: false,
      cost: 'free',
      hours_note: 'Dawn to dusk. Flooded in the mornings, weather permitting — stay off while it freezes.',
      maintainer: 'city',
      notes: 'An unattended city rink: bring your own gear and share the ice.',
      url: HELENA.url,
      sources: [HELENA],
      status: 'seasonal',
    },

    // ── Missoula ───────────────────────────────────────────────────────────
    {
      id: 'us-mt-missoula-pineview',
      name: 'Pineview Park Ice Rink',
      city: 'Missoula',
      q: 'Pineview Park, Missoula, Montana',
      kind: 'natural',
      sheets: 1,
      boards: 'unknown',
      cost: 'unknown',
      season: { opens: '12-15', closes: '02-15' },
      hours_note:
        'Public skate 9 am–10 pm unless closed for maintenance. Reserved for volunteers weekdays 4–6 pm and weekends 9–11 am. The Children’s Corner is always open.',
      maintainer: 'volunteer',
      notes:
        'A small natural rink volunteers have built every winter since 1975. The city has no condition updates — check the signs at the rink shed.',
      url: MISSOULA.url,
      sources: [MISSOULA],
      status: 'seasonal',
    },

    // ── Butte-Silver Bow ───────────────────────────────────────────────────
    butte({
      slug: 'clark-park',
      name: 'Clark Park',
      address: 'Wall Street and Texas Avenue',
      q: 'Clark Park, Butte, Montana',
      lights: true,
      notes: 'Lighted. Just east of the Butte Community Ice Center.',
    }),
    butte({
      slug: 'racetrack-park',
      name: 'Racetrack Park',
      address: 'Farragut and Grand avenues',
      q: 'Racetrack Park, Butte, Montana',
      lights: true,
      notes: 'Lighted. Just south of the Racetrack fire hall.',
    }),
    butte({
      slug: 'peoples-park',
      name: 'People’s Park',
      address: 'Silver and Girard streets',
      q: 'Silver Street & Girard Street, Butte, Montana',
      lights: true,
      notes: 'Lighted. One block west of Excelsior Avenue.',
    }),
    butte({
      slug: 'sesame-street-park',
      name: 'Sesame Street Park',
      address: 'South Arizona Street and Sesame Street',
      q: 'Sesame Street Park, Butte, Montana',
      notes: 'A few blocks west of Harrison Avenue.',
    }),
    butte({
      slug: 'centerville-park',
      name: 'Centerville Park',
      address: 'North Main and Mullin streets',
      q: 'North Main Street & Mullin Street, Butte, Montana',
    }),
    butte({
      slug: 'stodden-park-ribbon',
      name: 'The Ribbon at Stodden Park',
      q: 'Stodden Park, Butte, Montana',
      notes: 'Listed by Butte-Silver Bow as "The Ribbon at Stodden Park"; the page says nothing more about it.',
    }),
    butte({
      slug: 'ramsay-rink',
      name: 'Ramsay Rink',
      city: 'Ramsay',
      address: 'South of Ramsay School',
      q: 'Ramsay School, Ramsay, Montana',
    }),

    // ── Anaconda ───────────────────────────────────────────────────────────
    {
      id: 'us-mt-anaconda-the-common',
      name: 'The Common',
      address: '301 Main Street',
      city: 'Anaconda',
      q: '301 Main Street, Anaconda, MT',
      kind: 'unknown',
      sheets: 1,
      boards: 'unknown',
      cost: 'unknown',
      maintainer: 'county',
      phone: '406-563-3409',
      notes:
        'A circular downtown plaza that Anaconda-Deer Lodge County turns into a public ice skating rink in winter, with a giant evergreen decorated for the holidays. The county page gives no hours, season dates or prices.',
      url: ANACONDA.url,
      sources: [ANACONDA],
      status: 'seasonal',
    },
  ],
  pending: [],
};
