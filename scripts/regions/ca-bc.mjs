// British Columbia. Started 2026-11-25 with the six largest cities on the list.
//
// Prince George is most of it. The city's skating page lists the community
// association rinks with addresses and says volunteers flood them; its rink
// dashboard says every one of them is free. Neither says which rinks have
// boards ("at requested locations") or lights, so those stay unknown.
//
// Penticton, Cranbrook, Nelson, Whistler, Revelstoke and Fernie came next. Of
// those only Penticton's rink has a stated refrigeration plant. Whistler's very
// likely is chilled too, but no current page that could be read says so.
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

const penticton = (name, slug) => ({
  name: `City of Penticton — ${name}`,
  url: `https://www.penticton.ca/city-hall/news-alerts/${slug}`,
  retrieved: READ,
});
const PENTICTON = {
  name: 'City of Penticton — Ice Skating (Outdoor Rink)',
  url: 'https://www.penticton.ca/parks-recreation/facility-hours-rates-bookings/ice-skating',
  retrieved: READ,
};
const PENTICTON_HERALD = {
  name: 'Penticton Herald — Outdoor rink no longer inclusive of hockey',
  url: 'https://www.pentictonherald.ca/news/article_5f3956fd-1cda-459b-9cd3-dec6a9e52009.html',
  retrieved: READ,
};
const WHISTLER = {
  name: 'Resort Municipality of Whistler — Outdoor Skating (updated Nov. 17, 2026)',
  url: 'https://www.whistler.ca/parks-recreation-culture/activities-and-schedules/outdoor-skating/',
  retrieved: READ,
};
const WHISTLER_TOURISM = {
  name: 'Tourism Whistler — Ice Skating in Whistler',
  url: 'https://www.whistler.com/activities/ice-skating/',
  retrieved: READ,
};
const cranbrook = (park, slug) => ({
  name: `City of Cranbrook — ${park}`,
  url: `https://cranbrook.ca/our-city/city-departments/leisure-services/parks-trails/parks/${slug}/`,
  retrieved: READ,
});
const CRANBROOK_TOURISM = {
  name: 'Visit Cranbrook — Ice Skating',
  url: 'https://www.cranbrookbc.com/things-to-do/winter-activities/ice-skating',
  retrieved: READ,
};
const CRANBROOK_JAN = {
  name: 'City of Cranbrook release, in e-KNOW — Idlewild Lake now reopen for skating (Jan. 15, 2025)',
  url: 'https://www.e-know.ca/?p=189281',
  retrieved: READ,
};
const CRANBROOK_FEB = {
  name: 'City of Cranbrook release, in e-KNOW — City keeping eye on condition of outdoor rinks (Feb. 22, 2025)',
  url: 'https://www.e-know.ca/?p=190394',
  retrieved: READ,
};
const WASA_RDEK = {
  name: 'Regional District of East Kootenay — Wasa Outdoor Rink Official Opening (Dec. 16, 2014)',
  url: 'https://www.rdek.bc.ca/news/entry/rinkopening',
  retrieved: READ,
};
const WASA_2022 = {
  name: 'Kimberley Bulletin — Wasa outdoor rink updated with assist from CBT (Mar. 15, 2022)',
  url: 'https://kimberleybulletin.com/2022/03/15/wasa-outdoor-rink-updated-with-assist-from-cbt/',
  retrieved: READ,
};
const NELSON = {
  name: 'City of Nelson — Parks',
  url: 'https://www.nelson.ca/320/Parks',
  retrieved: READ,
};
const NELSON_LIONS = {
  name: 'Nelson Lions Club — Club projects',
  url: 'https://e-clubhouse.org/sites/nelsonbc/projects.php',
  retrieved: READ,
};
const NELSON_TOURISM = {
  name: 'Nelson Kootenay Lake Tourism — Skating, Hockey and Curling',
  url: 'https://www.nelsonkootenaylake.com/skating-hockey-and-curling',
  retrieved: READ,
};
const NELSON_LISTING = {
  name: 'Nelson Kootenay Lake Tourism — Lions Uphill Park',
  url: 'https://www.nelsonkootenaylake.com/listing/lions-uphill-park',
  retrieved: READ,
};
const NELSON_STAR = {
  name: 'Nelson Star — Lions Park rink builds community spirit (Jan. 4, 2022)',
  url: 'https://nelsonstar.com/2022/01/04/lions-park-rink-builds-community-spirit/',
  retrieved: READ,
};
const CASTANET_2025 = {
  name: 'Castanet — Cold weather sends outdoor ice aficionados over the boards (Jan. 29, 2025)',
  url: 'https://www.castanetkamloops.net/news/Nelson/530282/Cold-weather-sends-outdoor-ice-aficionados-over-the-boards-for-a-brisk-skate',
  retrieved: READ,
};
const MORNING_RDCK = {
  name: 'Regional District of Central Kootenay — Morning Mountain Regional Park',
  url: 'https://www.rdck.ca/parks-and-recreation/parks/morning-mountain-regional-park/',
  retrieved: READ,
};
const MORNING_2022 = {
  name: 'The Nelson Daily — Ice Rink at Morning Mountain Regional Park is now Open (Dec. 13, 2022)',
  url: 'https://thenelsondaily.com/2022/12/ice-rink-morning-mountain-regional-park-now-open',
  retrieved: READ,
};
const MORNING_2026 = {
  name: 'Castanet — Society seeks support for permanent covered ice rink for former ski hill site (July 23, 2026)',
  url: 'https://www.castanetkamloops.net/news/Nelson/625735/Society-seeks-support-for-permanent-covered-ice-rink-for-former-ski-hill-site',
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

const PENTICTON_RINK = rink({
  city: 'Penticton',
  slug: 'outdoor-rink',
  name: 'Penticton Outdoor Rink',
  address: '107 Martin Street',
  // The address geocodes to a whole street; the city puts the rink at Gyro Park.
  q: 'Gyro Park, Penticton, British Columbia',
  sources: [
    PENTICTON,
    penticton('City taking over operations of outdoor rink (Sept. 16, 2025)', 'city-taking-over-operations-outdoor-rink'),
    penticton('Outdoor rink at Gyro Park now open for free public skating (Dec. 19, 2025)', 'outdoor-rink-gyro-park-now-open-free-public-skating'),
    penticton('City to remove boards at outdoor rink (June 23, 2026)', 'city-remove-boards-outdoor-rink-and-plan-future-community-use'),
    PENTICTON_HERALD,
  ],
  kind: 'refrigerated',
  skate_rental: false,
  // Last winter was shinny on even days and skating on odd ones. Council ended
  // that in June 2026; nothing read says the boards are actually down.
  pickup: false,
  stick_and_puck: false,
  cost: 'free',
  phone: '250-490-2500',
  hours_note: 'Closed on 2026-11-25; no 2026-27 opening date posted. In 2025-26 it ran daily 9 am–9 pm, mid-December to the end of February, weather permitting.',
  notes: 'Unsupervised. Council voted in June 2026 to take the boards off before this winter and run it for public skating only; the city’s page says no hockey, sticks or pucks, with more on winter use to follow. Until then shinny had alternate days. Nothing read confirms the boards are gone. No shoes on the ice.',
});

const WHISTLER_RINK = rink({
  city: 'Whistler',
  slug: 'olympic-plaza',
  name: 'Whistler Olympic Plaza Ice Rink',
  q: 'Whistler Olympic Plaza, Whistler, British Columbia',
  sources: [WHISTLER, WHISTLER_TOURISM],
  skate_rental: true,
  pickup: false,
  stick_and_puck: true,
  cost: 'fee',
  cost_note: 'Ages 3 and under free, 4–12 CA$3.75, 13–18 CA$5.25, 19+ CA$6.25, family CA$13.75. Skate rental CA$7.25; helmets and skate aids free.',
  phone: '604-935-7529',
  hours_note: 'Opens Nov 26, 2026, typically to mid-March. 11 am–1:30 pm, 2:30–5 pm and 6–8:30 pm; holiday hours differ. Closed Dec 2 from 5:45 pm.',
  notes: 'Hockey is not permitted, but a game zone for stick and puck may open Mon–Fri 11 am–1:30 pm and 2:30–5 pm, weather permitting; call 604-935-8199. Limited capacity, first come. Closes for heavy snow, rain or warmth: 604-935-PLAY, press 3. Ramp onto the ice.',
});

// Cranbrook. The Baker and Pop Price pages carry the same sentence about a lit
// rink and "a lunchtime game of shinny"; the 2025 releases say the city floods.
const cb = (rest) =>
  rink({
    city: 'Cranbrook',
    lights: true,
    pickup: true,
    timezone: 'America/Edmonton',
    phone: '250-489-0220',
    ...rest,
  });

const CRANBROOK = [
  cb({
    name: 'Baker Park',
    address: '1st Street S & 14th Avenue S',
    q: 'Baker Park, Cranbrook, British Columbia',
    sources: [cranbrook('Baker Park', 'baker-park'), CRANBROOK_TOURISM, CRANBROOK_JAN, CRANBROOK_FEB],
    sheets: 2,
    kind: 'flooded',
    hours_note: 'Lit until 10 pm. No 2026-27 dates posted on 2026-11-25.',
    notes: 'Two rinks, one for public skating and one for hockey, per Visit Cranbrook; the city’s page lists “outdoor skating rinks”. Flooded and looked after by the city, weather permitting. Pack out your garbage: crews have to clear it before they can flood.',
  }),
  cb({
    name: 'Pop Price Park',
    address: 'Briar Avenue NW',
    sources: [cranbrook('Pop Price Park', 'popprice-park'), CRANBROOK_TOURISM, CRANBROOK_JAN, CRANBROOK_FEB],
    kind: 'flooded',
    hours_note: 'Lit until 10 pm. No 2026-27 dates posted on 2026-11-25.',
    notes: 'Flooded and looked after by the city, weather permitting.',
  }),
  cb({
    name: 'Idlewild Lake',
    address: '34th Avenue & 9th Street S',
    q: 'Idlewild Lake, British Columbia',
    sources: [cranbrook('Idlewild Park', 'idlewild-park'), CRANBROOK_TOURISM, CRANBROOK_JAN, CRANBROOK_FEB],
    kind: 'lake',
    restrooms: true,
    hours_note: 'No 2026-27 dates posted on 2026-11-25.',
    notes: 'Skating on the old city reservoir in Idlewild Park. The city closes it when the ice is not safe, as it did in January 2025; heed barricades and signs. Sledding hill and playground in the park. The lights and pick-up hockey are from a January 2025 city release.',
  }),
  rink({
    city: 'Wasa',
    name: 'Pete Vereshagen Memorial Rink',
    address: 'Wasa School Road',
    sources: [WASA_RDEK, CRANBROOK_TOURISM, WASA_2022],
    boards: 'full',
    lights: true,
    pickup: true,
    cost: 'free',
    size_ft: { length: 168, width: 72 },
    maintainer: 'volunteer',
    timezone: 'America/Edmonton',
    hours_note: 'No 2026-27 dates found.',
    notes: 'Kept by Wasa and District Lions volunteers on a concrete pad; the size is the pad’s. Boards replaced in 2022. A change area with a fire pit is nearby. Free and lit, per the regional district at its 2014 opening.',
  }),
];

const NELSON_RINKS = [
  rink({
    city: 'Nelson',
    name: 'Lions Uphill Park',
    address: '298 Richards Street',
    q: "Lion's Park, Nelson, British Columbia",
    sources: [NELSON, NELSON_LIONS, NELSON_TOURISM, NELSON_LISTING, NELSON_STAR, CASTANET_2025],
    kind: 'flooded',
    lights: true,
    pickup: true,
    maintainer: 'volunteer',
    hours_note: 'Lit most nights until 10 pm (Castanet, Jan. 2025). No 2026-27 dates found.',
    notes: 'At Kootenay and Richards streets. The Nelson Lions Club and neighbours build and flood it each winter. A 2022 report has the club putting up boards, height not given. Freeze and thaw often break up the season. Park washrooms are seasonal; whether they open in winter is not stated.',
  }),
  rink({
    city: 'Blewett',
    slug: 'morning-mountain',
    name: 'Morning Mountain Regional Park',
    address: '2548 Blewett Ski Hill Road',
    // The park is not in OpenStreetMap and the road comes back whole. The
    // picnic shelter the rink is beside is there, under this name.
    q: 'Morning Mountain Gazebo, British Columbia',
    sources: [MORNING_RDCK, MORNING_2026, CASTANET_2025, MORNING_2022],
    kind: 'flooded',
    lights: true,
    restrooms: true,
    pickup: true,
    maintainer: 'volunteer',
    hours_note: 'Open at all hours while the ice lasts (2022 and 2025 reports). No 2026-27 dates found.',
    notes: 'About 4 km (2.5 mi) west of Nelson, up 1 km of gravel switchbacks. The Blewett Community Society runs it; weather dependent, says the regional district. Floodlights and seasonal boards are from a 2022 report; in July 2026 the society proposed permanent boards and refrigeration. Pin is the picnic shelter beside the rink.',
  }),
];

// Known, sourced and not placed.
const BLOCKED = {
  'ca-bc-prince-george-blackburn-park':
    'The park is not in OpenStreetMap, and "2451 Blackburn Rd" comes back as the whole road.',
  'ca-bc-cranbrook-pop-price-park':
    'The park is not in OpenStreetMap, and Briar Avenue NW comes back as the whole street.',
  'ca-bc-wasa-pete-vereshagen-memorial-rink':
    'The rink is not in OpenStreetMap, and Wasa School Road comes back as the whole road. No operator page since 2014 was found either; ask the Wasa and District Lions.',
};

const ALL = [VANCOUVER, ...PRINCE_GEORGE, KAMLOOPS_LOOP, VERNON_RINK, PENTICTON_RINK, WHISTLER_RINK, ...CRANBROOK, ...NELSON_RINKS];
const PARKED = ALL.filter((r) => BLOCKED[r.id]).map(({ q, ...r }) => ({ ...r, region: 'BC', country: 'CA', blocked_on: BLOCKED[r.id] }));

export const region = {
  file: 'ca-bc',
  region: 'BC',
  country: 'CA',
  timezone: 'America/Vancouver',
  records: ALL.filter((r) => !BLOCKED[r.id]),
  pending: PARKED,
};
