// New Hampshire. Concord Parks & Recreation publishes an unusually honest
// winter page: it names each skating area, says which one you may play hockey
// on, and states the rule it opens pond ice by.
//
// The ice is flooded by city staff — the page says so — so `kind` is not a
// guess here, unlike most of this dataset.
//
// Batch 2 (read 2026-11-22) adds Manchester, Nashua, Keene, Portsmouth and
// Laconia from each operator's own page. None of those pages describes boards,
// so the records say 'none' where a page is silent, as in us-ia, us-ct and us-wa.
//
// Batch 3 (read 2026-11-22) adds Lebanon's two Pat Walsh Park rinks from the
// city's own Ice Rinks and facility pages. North Conway, Hanover, Berlin and
// Jackson are recorded in scripts/places.mjs (closed or partial) instead.
const READ = '2026-11-21';
const READ2 = '2026-11-22';

const MANCHESTER = {
  name: 'City of Manchester Parks, Recreation & Cemetery — Ice Skating',
  url: 'https://www.manchesternh.gov/Mobile-App/Activities-Amenities/Item/16167',
  retrieved: READ2,
};
const DORRS = {
  name: 'City of Manchester — Dorrs Pond',
  url: 'https://www.manchesternh.gov/Mobile-App/City-Places/Item/16223',
  retrieved: READ2,
};
const NASHUA = {
  name: 'City of Nashua Parks & Recreation — Ice Skating Rink (Seasonal)',
  url: 'https://www.nashuanh.gov/1464/Ice-Skating-Rink--Seasonal',
  retrieved: READ2,
};
const NASHUA_RULES = {
  name: 'City of Nashua — New Rules for Outdoor Ice Rinks (Jan. 14, 2025 notice)',
  url: 'https://www.nashuanh.gov/CivicAlerts.aspx?AID=2393&ARC=3475',
  retrieved: READ2,
};
const NASHUA_FOUR_CORNERS = {
  name: 'City of Nashua Facilities — Four Corners',
  url: 'https://nashuanh.gov/facilities/facility/details/Four-Corners-11',
  retrieved: READ2,
};
const KEENE_MINUTES = {
  name: 'City of Keene — City Council minutes, Jan. 16, 2025',
  url: 'https://keenenh.gov/wp-content/uploads/2025/03/2025_01_16_City_Council_Minutes_Adopted.pdf',
  retrieved: READ2,
};
const VISITNH = {
  name: 'Visit NH (NH Division of Travel & Tourism) — Ice Skating',
  url: 'https://www.visitnh.gov/things-to-do/winter-activities/ice-skating',
  retrieved: READ2,
};
const BANKE = {
  name: 'Strawbery Banke Museum — Labrie Family Skate at Puddle Dock Pond',
  url: 'https://www.strawberybanke.org/skate',
  retrieved: READ2,
};
const BANKE_RATES = {
  name: 'Strawbery Banke Museum — Skating Rates',
  url: 'https://www.strawberybanke.org/skating-rates',
  retrieved: READ2,
};
const BANKE_SCHEDULE = {
  name: 'Strawbery Banke Museum — Ice Schedule',
  url: 'https://www.strawberybanke.org/ice-schedule',
  retrieved: READ2,
};
const LACONIA = {
  name: 'City of Laconia Parks & Recreation — Memorial Park',
  url: 'https://www.laconianh.gov/1041/Memorial-Park',
  retrieved: READ2,
};

const LEBANON = {
  name: 'City of Lebanon Recreation, Arts & Parks — Pat Walsh Ice Rinks',
  url: 'https://lebanonnh.gov/IceRinks',
  retrieved: READ2,
};
const LEBANON_FACILITY = {
  name: 'City of Lebanon Facilities — Pat Walsh Park (Ice Rinks)',
  url: 'https://lebanonnh.gov/Facilities/Facility/Details/Pat-Walsh-Park-Garden-Ice-Rinks-8',
  retrieved: READ2,
};

const LEBANON_ALL =
  'Two outdoor rinks side by side in Pat Walsh Park, with parking and lighting for evening skating, a warming hut and free loaner skates from Lebanon Recreation, Arts & Parks. For rink status text "icerinks" to 38276 or see LebanonNH.gov/Cancellations.';

/** One of the two Pat Walsh Park rinks. The city does not say how the ice is made or describe boards. */
function lebanon(record) {
  return {
    city: 'Lebanon',
    address: 'Bank Street Extension',
    q: 'Pat Walsh Park, Lebanon, New Hampshire',
    kind: 'unknown',
    sheets: 1,
    boards: 'none',
    lights: true,
    warming_house: true,
    skate_rental: true,
    cost: 'free',
    cost_note: 'The city lists admission as free, or donate to Lebanon Recreation (603-448-5121). Loaner skates are free.',
    hours_note: 'When open, every day 8 am–10 pm.',
    maintainer: 'city',
    phone: '603-448-5121',
    url: LEBANON.url,
    sources: [LEBANON, LEBANON_FACILITY],
    status: 'seasonal',
    ...record,
    id: `us-nh-lebanon-${record.slug}`,
  };
}

const NASHUA_ALL =
  'Nashua says all its rinks are outdoor, no rentals are provided, and an open rink may close for a while in warm weather.';

/** A Nashua city rink. The page names the street, not the spot, and does not describe boards. */
function nashua(record) {
  return {
    city: 'Nashua',
    kind: 'unknown',
    sheets: 1,
    boards: 'none',
    cost: 'unknown',
    maintainer: 'city',
    phone: '603-589-3370',
    url: NASHUA.url,
    sources: [NASHUA],
    status: 'seasonal',
    ...record,
    id: `us-nh-nashua-${record.slug}`,
  };
}

const CONCORD = {
  name: 'City of Concord Parks & Recreation — Winter Activities',
  url: 'https://www.concordnh.gov/1410/Winter-Activities',
  retrieved: READ,
};

const THICKNESS =
  'Concord will not open pond ice until there is at least 5.5 inches of good ice, measured in several places — enough to hold 75 skaters and the tractor that floods it.';

const ORDER =
  'When it is cold enough, staff flood in the early morning, White Park first, then Rollins, then Beaver Meadow.';

function concord(record) {
  return {
    city: 'Concord',
    cost: 'unknown',
    maintainer: 'city',
    url: CONCORD.url,
    sources: [CONCORD],
    status: 'seasonal',
    ...record,
    id: `us-nh-concord-${record.slug}`,
  };
}

export const region = {
  file: 'us-nh',
  region: 'NH',
  country: 'US',
  timezone: 'America/New_York',
  records: [
    concord({
      slug: 'white-park-rink',
      name: 'White Park Hockey Rink',
      q: 'White Park, Concord, New Hampshire',
      kind: 'flooded',
      sheets: 1,
      boards: 'full',
      pickup: true,
      lights: true,
      hours_note:
        'LED lights on a switch beside the rink. Flick it and they run for an hour, up to 11 pm.',
      notes: `The rink is for pick-up games and the city asks players to rotate as needed. ${ORDER}`,
    }),
    concord({
      slug: 'white-park-pond',
      name: 'White Park Pond',
      q: 'White Park, Concord, New Hampshire',
      kind: 'pond',
      sheets: 1,
      boards: 'none',
      // Not an omission: the city says so outright.
      pickup: false,
      notes: `No hockey on the pond — the city says to use the rink beside it, except during special events. ${THICKNESS}`,
    }),
    concord({
      slug: 'rollins-park',
      name: 'Rollins Park',
      q: 'Rollins Park, Concord, New Hampshire',
      kind: 'flooded',
      sheets: 1,
      boards: 'none',
      address: 'North side of Broadway Street',
      notes: `A flooded skating area rather than a rink; the city lists no hockey here. ${ORDER}`,
    }),
    concord({
      slug: 'beaver-meadow-pond',
      name: 'Beaver Meadow Pond',
      q: 'Beaver Meadow Golf Course, Concord, New Hampshire',
      kind: 'pond',
      sheets: 1,
      boards: 'none',
      notes: `Pond ice at the municipal golf course, last in line when staff flood. ${THICKNESS}`,
    }),
    {
      id: 'us-nh-manchester-dorrs-pond',
      name: 'Dorrs Pond',
      city: 'Manchester',
      address: '156 Hooksett Rd',
      q: 'Dorrs Pond, Manchester, New Hampshire',
      kind: 'pond',
      sheets: 1,
      boards: 'none',
      warming_house: true,
      // The city: patrons can use the restrooms in the warming hut.
      restrooms: true,
      cost: 'free',
      cost_note: 'The city says the pond is cleared for skating free of charge.',
      hours_note: 'Sunrise to sunset; the warming hut keeps seasonal hours.',
      maintainer: 'city',
      phone: '603-624-6444',
      notes:
        'In Livingston Park. Weather permitting, the city clears the snow off the pond; call Parks & Rec to ask whether the ice is "safe to skate on." Parking off Red Coat Lane; the warming hut has a wood stove.',
      url: MANCHESTER.url,
      sources: [MANCHESTER, DORRS],
      status: 'seasonal',
    },
    nashua({
      slug: 'roby-park',
      name: 'Roby Park Rink',
      address: 'Spit Brook Road',
      q: 'Roby Park, Nashua, New Hampshire',
      // Not an omission: the city bans hockey here at all times.
      pickup: false,
      hours_note: 'General skate 10 am–8 pm.',
      notes: `No ice hockey at this rink at any time, a rule the city brought in in January 2025 over hockey played outside posted hours. ${NASHUA_ALL}`,
      sources: [NASHUA, NASHUA_RULES],
    }),
    nashua({
      slug: 'labine-park',
      name: 'Labine Park Rink',
      address: 'Cleveland Street',
      q: 'Labine Park, Nashua, New Hampshire',
      hours_note: '11 am–10 pm.',
      notes: `Ice hockey only at this rink, per the city. ${NASHUA_ALL}`,
      sources: [NASHUA, NASHUA_RULES],
    }),
    nashua({
      slug: 'four-corners',
      name: 'Four Corners Rink',
      address: 'Sargent Avenue (behind Holman Stadium)',
      q: 'Holman Stadium, Nashua, New Hampshire',
      hours_note:
        'General skate 11 am–4:30 pm and 6–10 pm, no hockey. Hockey before 11 am and 4:30–6 pm.',
      notes: `Shared between general skating and hockey by posted hours; the city asks skaters to keep to them. ${NASHUA_ALL}`,
      sources: [NASHUA, NASHUA_FOUR_CORNERS],
    }),
    {
      id: 'us-nh-keene-robin-hood-park-pond',
      name: 'Robin Hood Park Pond',
      city: 'Keene',
      address: '55 Reservoir Street',
      q: 'Robin Hood Park, Keene, New Hampshire',
      kind: 'pond',
      sheets: 1,
      boards: 'none',
      cost: 'unknown',
      maintainer: 'city',
      notes:
        'The city opens the pond when it is cold enough and drills it daily to measure the ice; "thin ice" signs mean it is not safe. The newest city record of an opening is January 2025.',
      url: KEENE_MINUTES.url,
      sources: [KEENE_MINUTES, VISITNH],
      status: 'seasonal',
    },
    {
      id: 'us-nh-portsmouth-puddle-dock-pond',
      name: 'Labrie Family Skate at Puddle Dock Pond',
      city: 'Portsmouth',
      address: '14 Hancock Street',
      q: 'Strawbery Banke Museum, Portsmouth, New Hampshire',
      // The museum: "supported by a chilling system and Zamboni".
      kind: 'refrigerated',
      sheets: 1,
      boards: 'none',
      skate_rental: true,
      pickup: true,
      cost: 'fee',
      cost_note:
        'Public skating $16 for nonmembers 5 and up, $8 for members and active-duty military, under 5 free. Pick-up pond hockey $16 (16 and up, 20 players, 5-on-5). Skate rental $6. Tickets for the week go on sale Sundays at 5 pm.',
      hours_note:
        'Public sessions run 1.5–2 hours on the weekly schedule. Target opening Nov. 27, 2026, weather permitting.',
      maintainer: 'private',
      phone: '603-422-0600',
      notes:
        'An outdoor rink on the grounds of Strawbery Banke Museum; check in at the Yerdon Visitors Center. Daily public skating, adaptive ice time, lessons and pick-up pond hockey.',
      url: BANKE.url,
      sources: [BANKE, BANKE_RATES, BANKE_SCHEDULE],
      status: 'seasonal',
    },
    {
      id: 'us-nh-laconia-memorial-park',
      name: 'Memorial Park Ice Skating Rink',
      city: 'Laconia',
      q: 'Memorial Park, Laconia, New Hampshire',
      kind: 'unknown',
      sheets: 1,
      boards: 'none',
      cost: 'unknown',
      maintainer: 'city',
      phone: '603-524-5046',
      notes:
        'A city rink in Memorial Park on Laconia’s South End, beside a sledding hill. Read on 2026-11-22, the city page still said the rink was closed for the season, carried over from last winter; call Parks & Rec for ice conditions.',
      url: LACONIA.url,
      sources: [LACONIA],
      status: 'seasonal',
    },
    lebanon({
      slug: 'pat-walsh-park-learn-to-skate',
      name: 'Pat Walsh Park Rink (new and beginner skaters)',
      notes: `The city sets this rink aside for new and beginner skaters. ${LEBANON_ALL}`,
    }),
    lebanon({
      slug: 'pat-walsh-park-hockey',
      name: 'Pat Walsh Park Rink (pick-up hockey)',
      pickup: true,
      notes: `The city sets this rink aside for pick-up ice hockey and advanced skaters. ${LEBANON_ALL}`,
    }),
  ],
  pending: [],
};
