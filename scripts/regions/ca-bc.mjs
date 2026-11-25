// British Columbia. Started 2026-11-25 with the six largest cities on the list.
//
// Prince George is most of it. The city's skating page lists the community
// association rinks with addresses and says volunteers flood them; its rink
// dashboard says every one of them is free. Neither says which rinks have
// boards ("at requested locations") or lights, so those stay unknown.
const READ = '2026-11-25';

const ROBSON = {
  name: 'Robson Square — Ice rink',
  url: 'https://www.robsonsquare.com/',
  retrieved: READ,
};
const ROBSON_ABOUT = {
  name: 'Robson Square — About us',
  url: 'https://www.robsonsquare.com/about-us/',
  retrieved: READ,
};
const ROBSON_CONTACT = {
  name: 'Robson Square — Contact us',
  url: 'https://www.robsonsquare.com/contact-us/',
  retrieved: READ,
};
const ROBSON_2025 = {
  name: 'Government of B.C. — Robson Square ice rink opens for holiday season (Nov. 28, 2025)',
  url: 'https://news.gov.bc.ca/releases/2025CITZ0014-001179',
  retrieved: READ,
};
const ROBSON_2024 = {
  name: 'Government of B.C. — Robson Square ice rink opens for the season (Nov. 29, 2024)',
  url: 'https://news.gov.bc.ca/releases/2024CITZ0024-001606',
  retrieved: READ,
};
const PG = {
  name: 'City of Prince George — Arenas & Skating (outdoor public skating)',
  url: 'https://www.princegeorge.ca/parks-recreation/arenas-skating',
  retrieved: READ,
};
const PG_MAP = {
  name: 'City of Prince George — Community Outdoor Ice Rinks (dashboard)',
  url: 'https://gishub.princegeorge.ca/portal/apps/dashboards/7364be1f864b4d1899c8820a7ce0c39e',
  retrieved: READ,
};
const PG_ASSOC = {
  name: 'City of Prince George — Community associations',
  url: 'https://www.princegeorge.ca/community-culture/your-community/community-associations',
  retrieved: READ,
};
const oval = (name, page) => ({
  name: `Prince George Outdoor Ice Oval — ${name}`,
  url: `https://www.pgoval.ca/${page}`,
  retrieved: READ,
});
const KAMLOOPS = {
  name: 'City of Kamloops — Riverside Park Outdoor Skating and Multi-Use Loop',
  url: 'https://www.kamloops.ca/recreation-culture/parks-sports-fields/riverside-park-outdoor-skating-facility',
  retrieved: READ,
};
const KAMLOOPS_NEWS = {
  name: 'City of Kamloops — City unveils opening date for Riverside Park outdoor skating facility',
  url: 'https://www.kamloops.ca/our-community/news-events/news-releases/city-unveils-opening-date-riverside-park-outdoor-skating',
  retrieved: READ,
};
const KAMLOOPS_TOURISM = {
  name: 'Tourism Kamloops — Ice skating',
  url: 'https://www.tourismkamloops.com/things-to-do/ice-skating/',
  retrieved: READ,
};
const VERNON = {
  name: 'City of Vernon — Centennial Outdoor Rink',
  url: 'https://www.vernon.ca/parks-recreation/recreation-facilities/centennial-outdoor-rink',
  retrieved: READ,
};
const VERNON_SCHEDULE = {
  name: 'City of Vernon — Drop-In Hockey & Skating Schedule',
  url: 'https://www.vernon.ca/parks-recreation/programs-schedules/skating-schedule-rates',
  retrieved: READ,
};
const VERNON_NEWS = {
  name: 'City of Vernon — Centennial Outdoor Rink opens December 1 (Nov. 28, 2024)',
  url: 'https://www.vernon.ca/activities-events/news-events/news-archive/centennial-outdoor-rink-opens-december-1',
  retrieved: READ,
};

const slugify = (s) =>
  s
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[’'.]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** Everything not passed is unknown or absent. */
function rink({ city, slug, name, address, q, sources, url, sheets = 1, boards = 'unknown', kind = 'unknown', cost = 'unknown', maintainer = 'city', ...rest }) {
  return {
    id: `ca-bc-${slugify(city)}-${slug ?? slugify(name)}`,
    name,
    ...(address ? { address } : {}),
    city,
    q: q ?? `${address}, ${city}, British Columbia`,
    kind,
    sheets,
    boards,
    cost,
    maintainer,
    url: url ?? sources[0].url,
    sources,
    status: 'seasonal',
    ...rest,
  };
}

// ---------------------------------------------------------------------------
// Prince George. `place` is the name as the city lists it. The skating page
// calls its list tentative; the dashboard is headed "Current Rink Locations"
// and differs from it by three rinks, which each carry a note. `q` is the venue
// where the street address geocodes to the whole street.
function pg(place, association, address, { onMap = true, onPage = true, ...rest } = {}) {
  const notes = [
    association ? `Listed under the ${association} Community Association; volunteers flood and clear it.` : 'Volunteers flood and clear it.',
    'Unsupervised; conditions depend on weather and volunteer time. Keep off freshly flooded or melting ice.',
    onMap ? '' : 'On the city’s tentative list but not on its current-locations dashboard on 2026-11-25; check before going.',
    onPage ? '' : 'On the city’s current-locations dashboard but not on its skating page list, and no address given.',
  ]
    .filter(Boolean)
    .join(' ');
  return rink({
    city: 'Prince George',
    slug: slugify(place),
    name: `${place} Outdoor Rink`,
    address,
    sources: [...(onPage ? [PG] : []), PG_MAP, PG_ASSOC],
    url: onPage ? PG.url : PG_MAP.url,
    kind: 'flooded',
    cost: 'free',
    maintainer: 'volunteer',
    notes,
    ...rest,
  });
}

const PRINCE_GEORGE = [
  pg('Blackburn Park', 'Blackburn', '2451 Blackburn Rd'),
  pg('Clearwood Park', 'Hart', '3495 Bellamy Road'),
  pg('Ridgeview Park', 'Hart', '2992 Ridgeview Dr'),
  pg('Eaglesnest Park', 'West Bowl', '4343 Eaglenest Cres'),
  pg('École Lac de Bois', 'West Bowl', '4131 Rainbow Dr'),
  pg('Edgewood Elementary', 'West Bowl', '4440 Craig Dr'),
  pg('Fairburn Park', 'West Bowl', '4990 Meadowbrook Rd'),
  pg('Harry Loder Park', 'West Bowl', '3655 Rainbow Dr', { onMap: false, q: 'Harry Loder Park, Prince George, British Columbia' }),
  pg('Quinson Elementary', 'West Bowl', '251 Ogilvie St'),
  pg('Zimmaro Park', 'West Bowl', '4750 1st Ave', { q: 'Zimmaro Park, Prince George, British Columbia' }),
  pg('Duchess Park', 'Crescents', '2435 Ross Cres', { q: 'Duchess Park, Prince George, British Columbia' }),
  pg('Charella Park', 'South Bowl', '3034 Charella Dr'),
  pg('Peden Hill Elementary', 'South Bowl', '3500 Westwood Dr'),
  pg('Pinecone Park', 'South Bowl', '3640 Forest Ave', { onMap: false, q: 'Pinecone Park, Prince George, British Columbia' }),
  pg('Pinewood Elementary', 'South Bowl', '4140 Campbell Ave'),
  pg('Ron Brent Elementary', 'South Bowl', '1401 17th Ave'),
  pg('Starlane Park', 'South Bowl', '2748 Starlane Dr'),
  pg('Van Bien Elementary', 'South Bowl', '311 Wilson Cres'),
  pg('Westwood Elementary', 'South Bowl', '2633 Vanier Dr'),
  pg('College Heights Secondary', 'College Heights', '6180 Domano Blvd'),
  pg('Malaspina Park', 'College Heights', '8008 Malaspina Ave', { q: 'Malaspina Park, Prince George, British Columbia' }),
  pg('North College Park', 'College Heights', '5355 Eton Ave', { q: 'North College Park, Prince George, British Columbia' }),
  pg('Southridge Park', 'College Heights', '7043 Southridge Ave'),
  pg('St Mary Park', 'College Heights', '7540 St Mary Cres'),
  pg('Vanway Elementary', 'College Heights', '4509 Hwy 16 W', { q: 'Vanway Elementary, Prince George, British Columbia' }),
  pg('Nusdeh Yoh Elementary', null, undefined, { onPage: false, q: 'Nusdeh Yoh Elementary, Prince George, British Columbia' }),
  rink({
    city: 'Prince George',
    slug: 'outdoor-ice-oval',
    name: 'Prince George Outdoor Ice Oval',
    address: '4249 18th Avenue',
    // Not in OpenStreetMap; the oval says it is behind the CN Centre, which is.
    q: 'CN Centre, Prince George, British Columbia',
    sources: [
      oval('About', 'about.html'),
      oval('Admission fees & membership', 'admission-fees--membership.html'),
      oval('Rules & regulations', 'rules--regulations.html'),
      oval('Skate rental', 'skate-rental.html'),
      PG,
      PG_MAP,
    ],
    kind: 'flooded',
    cost: 'fee',
    cost_note: 'CA$2 per person or CA$5 per family a visit. Membership CA$25 per person, CA$60 per family. Skate rental CA$5 for two hours.',
    maintainer: 'volunteer',
    skate_rental: true,
    pickup: false,
    stick_and_puck: false,
    hours_note: 'Open or closed for weather is posted on the oval’s home page. Rentals noon–4 pm weekends, volunteers permitting.',
    notes: 'A 400-metre (about 1,310 ft) natural-ice oval behind the CN Centre, for recreational and long track speed skating. No hockey sticks, pucks or nets. Some hours are kept for long blades.',
  }),
];

const VANCOUVER = rink({
  city: 'Vancouver',
  slug: 'robson-square',
  name: 'Robson Square Ice Rink',
  address: '800 Robson Street',
  q: 'Robson Square Ice Rink, Vancouver, British Columbia',
  sources: [ROBSON, ROBSON_ABOUT, ROBSON_CONTACT, ROBSON_2025, ROBSON_2024],
  // Refrigerated: the About page says a new ice plant went in before 2010.
  kind: 'refrigerated',
  // The Province runs it. The schema has no such value; this is what New York's
  // state-run Empire State Plaza uses.
  maintainer: 'district',
  skate_rental: true,
  cost: 'free',
  cost_note: 'Free with your own skates; rentals CA$5 including helmet (2024-25 prices, the latest found).',
  phone: '604-646-3554',
  hours_note: 'Reopening planned for December 2026; dates not posted on 2026-11-25. In 2025-26 it ran daily 9 am–9 pm from Nov 28 to Feb 28, weather permitting.',
  notes: 'A provincial rink, which the Province calls Vancouver’s only outdoor public skating rink. The pages read do not mention hockey either way.',
});

const KAMLOOPS_LOOP = rink({
  city: 'Kamloops',
  slug: 'riverside-park-loop',
  name: 'Riverside Park Skating Loop',
  q: 'Riverside Park Skating Loop, Kamloops, British Columbia',
  sources: [KAMLOOPS, KAMLOOPS_NEWS, KAMLOOPS_TOURISM],
  kind: 'refrigerated',
  boards: 'none',
  lights: true,
  restrooms: true,
  skate_rental: true,
  pickup: false,
  stick_and_puck: false,
  cost: 'free',
  hours_note: 'Opens Nov 27, 2026 at 10 am, weather permitting. Sun–Thu 10 am–9 pm, Fri–Sat 10 am–10 pm. Season is typically December through March.',
  notes: 'A refrigerated skating loop with a curbless edge rather than a rink. Leisure skating only: no sticks, pucks or rings. Unsupervised. Holds ice below about 8°C (46°F). Year-round washroom and change room building in the park.',
});

const VERNON_RINK = rink({
  city: 'Vernon',
  slug: 'centennial-outdoor-rink',
  name: 'Centennial Outdoor Rink',
  address: '3409 35 Ave',
  // The address geocodes to a stretch of 35 Avenue across town.
  q: 'Vernon Recreation Centre, Vernon, British Columbia',
  sources: [VERNON, VERNON_SCHEDULE, VERNON_NEWS],
  kind: 'refrigerated',
  skate_rental: false,
  pickup: true,
  cost: 'free',
  hours_note: 'Closed for 2025-26; the city says it returns in December 2026. Scheduled sessions, weather permitting; a cancelled one is marked CANCELLED on the city’s schedule.',
  notes: 'Public skating, parent and tot, shinny and school use share the ice; no sticks in public skating. Shinny needs helmet, stick and gloves; under-18s need a waiver and tape from the Recreation Centre desk. Weather dependent even though refrigerated.',
});

// Known, sourced and not placed.
const BLOCKED = {
  'ca-bc-prince-george-blackburn-park':
    'The park is not in OpenStreetMap, and "2451 Blackburn Rd" comes back as the whole road.',
};

const ALL = [VANCOUVER, ...PRINCE_GEORGE, KAMLOOPS_LOOP, VERNON_RINK];
const PARKED = ALL.filter((r) => BLOCKED[r.id]).map(({ q, ...r }) => ({ ...r, region: 'BC', country: 'CA', blocked_on: BLOCKED[r.id] }));

export const region = {
  file: 'ca-bc',
  region: 'BC',
  country: 'CA',
  timezone: 'America/Vancouver',
  records: ALL.filter((r) => !BLOCKED[r.id]),
  pending: PARKED,
};
