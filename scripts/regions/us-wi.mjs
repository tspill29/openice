// Wisconsin: every City of Madison skating park, plus Milwaukee County's
// downtown rink.
//
// Madison publishes the whole list and states plainly that the skating is free,
// so these records can say so. No street addresses are published on that page,
// so the geocoder gets the park name and `address` is left out rather than
// filled from a third-hand listing.
import { RETRIEVED } from '../sources.mjs';

const MADISON = {
  name: 'City of Madison Parks — Ice Skating',
  url: 'https://www.cityofmadison.com/parks/find-a-park/winter/ice-skating',
  retrieved: RETRIEVED,
};

const MKE = {
  name: 'Milwaukee County Parks — Slice of Ice at Red Arrow Park',
  url: 'https://county.milwaukee.gov/EN/Parks/Explore/Slice-of-Ice',
  retrieved: RETRIEVED,
};

const MKE_RELEASE = {
  name: 'Milwaukee County Parks — Slice of Ice opens for the season (press release)',
  url: 'https://urbanmilwaukee.com/pressrelease/milwaukee-county-parks-opens-slice-of-ice-at-red-arrow-park-for-2025-26-season/',
  retrieved: RETRIEVED,
};

const RENTAL_NOTE =
  'Skating is free. Rentals, where they are staffed, run $6 an hour for adults, $3 for 15 and under, $2 each extra hour, $3 for a hockey stick.';

const GENERAL_RINK =
  'A general skating rink. Madison Parks says hockey may be played on other rinks only if no other skaters are present — general rinks are meant for skating.';

const CLOSE_RULE =
  'Madison closes a rink as soon as meltwater shows, to keep the ice from being wrecked for the rest of the week. Check the status before you drive.';

/** A City of Madison skating park. `hockey` means the city lists a boarded hockey rink there. */
function madison({ slug, name, q, kind = 'flooded', sheets, hockey, rental, warming, lights, notes }) {
  return {
    id: `us-wi-madison-${slug}`,
    name,
    city: 'Madison',
    q: q ?? `${name}, Madison, Wisconsin`,
    kind,
    sheets,
    boards: hockey ? 'full' : 'none',
    ...(hockey ? { nets: true, pickup: true } : {}),
    ...(lights === undefined ? {} : { lights }),
    ...(warming === undefined ? {} : { warming_house: warming }),
    ...(rental === undefined ? {} : { skate_rental: rental }),
    cost: 'free',
    cost_note: rental ? RENTAL_NOTE : 'Free. No rentals listed at this one — bring your own.',
    maintainer: 'city',
    notes: notes ?? (hockey ? CLOSE_RULE : GENERAL_RINK),
    url: MADISON.url,
    sources: [MADISON],
    status: 'seasonal',
  };
}

const records = [
  // The five parks where Madison lists a boarded hockey rink.
  madison({
    slug: 'elver',
    name: 'Elver Park',
    sheets: 2,
    hockey: true,
    rental: true,
    warming: true,
    notes: `A groomed hockey rink with boards plus a general rink, a staffed warming shelter and hockey sticks for rent. ${CLOSE_RULE}`,
  }),
  madison({
    slug: 'tenney',
    name: 'Tenney Park',
    sheets: 2,
    hockey: true,
    rental: true,
    warming: true,
    notes: `A groomed hockey rink with boards, plus the frozen lagoon beside it. Staffed warming shelter and stick rental. ${CLOSE_RULE}`,
  }),
  madison({
    slug: 'vilas',
    name: 'Vilas (Henry) Park',
    q: 'Vilas Park, Madison, Wisconsin',
    sheets: 3,
    hockey: true,
    rental: true,
    warming: true,
    notes: `Three surfaces: a boarded hockey rink, a general rink and the frozen lagoon. Staffed warming shelter and stick rental. ${CLOSE_RULE}`,
  }),
  madison({
    slug: 'westmorland',
    name: 'Westmorland Park',
    sheets: 2,
    hockey: true,
    rental: true,
    warming: true,
    notes: `A groomed hockey rink with boards and a general rink. Free loaner skates from inside the warming shelter. ${CLOSE_RULE}`,
  }),
  madison({
    slug: 'olbrich',
    name: 'Olbrich Park',
    sheets: 2,
    hockey: true,
    rental: true,
    warming: true,
    lights: true,
    notes: `Boards, nets and lights until 10 pm — the best bet in Madison for a late skate. Free loaner skates inside the shelter. ${CLOSE_RULE}`,
  }),

  // General skating only, by the city's own listing.
  madison({ slug: 'door-creek', name: 'Door Creek Park', sheets: 1, rental: true, warming: true }),
  madison({ slug: 'goodman', name: 'Goodman Park', q: 'Goodman Park, Madison, Wisconsin', sheets: 1 }),
  madison({ slug: 'heritage-heights', name: 'Heritage Heights Park', sheets: 1 }),
    // The city calls it a park; OSM has it as plain "Hillington Green".
  madison({ slug: 'hillington-green', name: 'Hillington Green Park', q: 'Hillington Green, Madison, Wisconsin', sheets: 1 }),
  madison({ slug: 'nakoma', name: 'Nakoma Park', sheets: 1 }),
  madison({
    slug: 'rennebohm',
    name: 'Rennebohm Park',
    sheets: 1,
    rental: true,
    warming: true,
    notes: `${GENERAL_RINK} Free loaner skates from inside the warming shelter.`,
  }),
  madison({ slug: 'sunset', name: 'Sunset Park', q: 'Sunset Park, Madison, Wisconsin', sheets: 1 }),
  madison({
    slug: 'warner',
    name: 'Warner Park',
    kind: 'pond',
    sheets: 1,
    rental: true,
    warming: true,
    notes:
      'A designated skating lagoon rather than a rink, with free loaner skates in the shelter. Lagoon ice is only skateable when the city says it is — check the status first.',
  }),
  madison({ slug: 'wexford', name: 'Wexford Park', sheets: 1 }),

  // Milwaukee.
  {
    id: 'us-wi-milwaukee-red-arrow',
    name: 'Slice of Ice at Red Arrow Park',
    city: 'Milwaukee',
    q: 'Red Arrow Park, Milwaukee, Wisconsin',
    kind: 'unknown',
    sheets: 1,
    boards: 'none',
    lights: true,
    skate_rental: true,
    cost: 'free',
    cost_note: 'Free if you bring your own skates. Rentals are extra.',
    maintainer: 'county',
    notes:
      'Milwaukee County’s downtown rink, in the plaza beside the Starbucks on Water Street. It is a public-skate rink, not a hockey rink: nothing published says whether sticks are allowed.',
    url: MKE.url,
    sources: [MKE, MKE_RELEASE],
    status: 'seasonal',
  },
];

// ---------------------------------------------------------------------------
// Batch 2 (2026-11-23): Green Bay, Appleton, Eau Claire, La Crosse, Wausau.
// Each from the operator's own page, read that day. Where a page is silent the
// field is unknown or left out.
const READ_2 = '2026-11-23';

const GB = {
  name: 'City of Green Bay Parks, Recreation & Forestry — Hockey & Ice Skating',
  url: 'https://www.greenbaywi.gov/333/Hockey-Ice-Skating',
  retrieved: READ_2,
};
const GB_FAQ = {
  name: 'City of Green Bay — Ice & Hockey Rinks FAQs',
  url: 'https://www.greenbaywi.gov/Faq.aspx?QID=393',
  retrieved: READ_2,
};
const gbFacility = (id, park) => ({
  name: `City of Green Bay — ${park} facility page`,
  url: `https://www.greenbaywi.gov/Facilities/Facility/Details/${id}`,
  retrieved: READ_2,
});

const APP_GUIDE = {
  name: 'Appleton Parks and Recreation — Fall/Winter 2026-2027 Activity Guide',
  url: 'https://cms2.revize.com/revize/appletonparkandrec/Documents/How%20Do%20I/View/Appleton%20Fall.Wiinter%20Activity%20Guide%2026-27%20FINAL.pdf',
  retrieved: READ_2,
};
const appPark = (r, park) => ({
  name: `Appleton Parks and Recreation — ${park}`,
  url: `https://parks.appletonwi.gov/business_detail_T12_R${r}.php`,
  retrieved: READ_2,
});

const EC = {
  name: 'City of Eau Claire — Outdoor Rinks | Winter Activities',
  url: 'https://www.eauclairewi.gov/511/Outdoor-Rinks-Winter-Activities',
  retrieved: READ_2,
};

const LAX = {
  name: 'City of La Crosse Parks, Recreation & Forestry — Outdoor Ice Skating Rinks',
  url: 'https://www.cityoflacrosse.org/Your-Government/Departments/Parks-Recreation-Forestry/Recreation/Outdoor-Ice-Skating-Rinks',
  retrieved: READ_2,
};
const ROTARY = {
  name: 'Rotary Lights — Riverside Park',
  url: 'https://rotarylights.org',
  retrieved: READ_2,
};

const WAU = {
  name: 'Wausau & Marathon County Parks, Recreation & Forestry — Things to Do (Outdoor Ice Rinks)',
  url: 'https://www.marathoncounty.gov/recreation/things-to-do',
  retrieved: READ_2,
};
const WAU_400 = {
  name: 'Marathon County — 400 Block facility page',
  url: 'https://www.marathoncounty.gov/Home/Components/FacilityDirectory/FacilityDirectory/76/60',
  retrieved: READ_2,
};
const WAU_MP = {
  name: 'Marathon County — Marathon Park facility page',
  url: 'https://www.marathoncounty.gov/Home/Components/FacilityDirectory/FacilityDirectory/40/60',
  retrieved: READ_2,
};

/** A rink from batch 2. Everything not passed is unknown or absent. */
function wi({ city, slug, name, q, kind = 'unknown', sheets = 1, boards = 'unknown', cost = 'unknown', maintainer = 'city', sources, url, status = 'seasonal', ...rest }) {
  return {
    id: `us-wi-${city.toLowerCase().replace(/\s+/g, '-')}-${slug}`,
    name,
    city,
    q: q ?? `${name}, ${city}, Wisconsin`,
    kind,
    sheets,
    boards,
    cost,
    maintainer,
    url: url ?? sources[0].url,
    sources,
    status,
    ...rest,
  };
}

// Green Bay: page 333 lists six parks and stars the four with a hockey rink.
// It says the rinks are free, that there are no skate rentals, and that lights
// run 4–9:30 pm on a push button (Astor's come on automatically; Perkins has
// none). Its latest notice closed the rinks for 2025-26 on Feb. 16, 2026;
// nothing for 2026-27 was posted on 2026-11-23. Sheet counts come from each
// park's facility page ("Hockey Rinks: 1 Ice Rinks: 1").
const GB_HOURS = 'Rink power 4:00–9:30 pm: press the ON button at the rink. Weather-dependent; the ice takes 5–7 days to build.';
function gb({ slug, name, id, address, q, hockey, sheets, lights = true, notes }) {
  return wi({
    city: 'Green Bay',
    slug,
    name,
    q: q ?? `${name}, Green Bay, Wisconsin`,
    address,
    sheets,
    boards: hockey ? 'full' : 'unknown',
    cost: 'free',
    lights,
    skate_rental: false,
    hours_note: GB_HOURS,
    phone: '920-448-3365',
    notes,
    sources: [GB, gbFacility(id, name), GB_FAQ],
    url: GB.url,
  });
}

// Eau Claire: open Dec. 26, 2026 to Feb. 28, 2027, weather permitting. The
// page lists Pinehurst, Putnam Heights and Roosevelt as its boarded rinks, so
// the other three are general skating only.
const EC_HOURS =
  'Season Dec 26, 2026–Feb 28, 2027, weather permitting. Warming shelters Mon–Fri 4–7 pm, Sat–Sun 12–7 pm; closed Dec 24–25. Conditions on the Parks, Recreation & Forestry Facebook page.';
function ec({ slug, name, q, hockey, warming, notes }) {
  return wi({
    city: 'Eau Claire',
    slug,
    name,
    q,
    sheets: hockey ? 2 : 1,
    boards: hockey ? 'full' : 'none',
    ...(warming ? { warming_house: true } : {}),
    hours_note: EC_HOURS,
    phone: '715-839-5032',
    notes,
    sources: [EC],
  });
}

// Wausau: the joint city–county department lists three outdoor rinks, each
// with lighted skating areas and a warming house. No price, surface or boards
// for any of them; the fees on the page are for indoor open skate.
const WAU_HOURS =
  'Warming houses Mon–Fri 5–8 pm, Sat–Sun 10 am–8 pm; holidays Mon–Sat 1–8 pm, Sun 1–4:30 pm; Christmas Eve closes 8 pm, closed Christmas Day. Opened daily as conditions and staffing allow; usually through mid-February. Status is not posted online — check the department Facebook page.';
function wau({ slug, name, address, q, sources, notes }) {
  return wi({
    city: 'Wausau',
    slug,
    name,
    ...(address ? { address } : {}),
    q,
    lights: true,
    warming_house: true,
    maintainer: 'county',
    hours_note: WAU_HOURS,
    phone: '715-261-1550',
    notes,
    sources,
    url: WAU.url,
  });
}

const BATCH_2 = [
  gb({ slug: 'astor', name: 'Astor Park', id: 86, address: '1100 Porlier Street', hockey: false, sheets: 1, notes: 'A skating rink; the city does not list a hockey rink here. Lights come on automatically. Enclosed park shelter.' }),
  gb({ slug: 'colburn', name: 'Enos Colburn Park', id: 96, address: '901 S Fisk Street', q: 'Colburn Park, Green Bay, Wisconsin', hockey: true, sheets: 2, notes: 'A hockey rink and a skating rink. Enclosed park shelter.' }),
  gb({ slug: 'edison', name: 'Edison Park', id: 61, address: '442 Alpine Drive', hockey: true, sheets: 1, notes: 'A hockey rink. The facility page counts no separate skating rink.' }),
  gb({ slug: 'macarthur', name: 'MacArthur Family Park', id: 105, address: '1331 Hobart Drive', q: '1331 Hobart Drive, Green Bay, WI', hockey: true, sheets: 2, notes: 'A hockey rink and a skating rink. Open shelter only.' }),
  gb({
    slug: 'perkins',
    name: 'Perkins Park',
    id: 165,
    address: '600 N Fisk Street',
    hockey: false,
    sheets: 2,
    lights: false,
    notes: 'The facility page counts a hockey rink and a skating rink, but the city rink page does not mark Perkins as having a hockey rink, so boards are unknown. No lights.',
  }),
  gb({ slug: 'red-smith', name: 'Red Smith Park', id: 167, address: '2820 Durham Road', hockey: true, sheets: 2, notes: 'A hockey rink and a skating rink.' }),

  wi({
    city: 'Appleton',
    slug: 'jones',
    name: 'Jones Park',
    address: '301 W Lawrence St',
    sheets: 2,
    boards: 'full',
    warming_house: true,
    restrooms: true,
    skate_rental: true,
    cost_note: 'No admission price published. Skate rental at The Goaltender is $3, cash only, limited sizes.',
    hours_note:
      'Main rink open park hours 5 am–11 pm. Family Skate (no hockey) Fri 5:30–8:30 pm, Sat–Sun 11 am–2 pm. The Goaltender warming house Mon–Fri 5:30–8:30 pm, Sat–Sun 11 am–7 pm. Season opens around Dec 26, weather permitting.',
    phone: '920-832-5905',
    notes: 'Seasonal hockey and family ice rinks downtown; the pavilion (The Goaltender) is a supervised warming shelter with restrooms and cash-only concessions.',
    sources: [appPark(14, 'Jones Park'), APP_GUIDE],
  }),
  wi({
    city: 'Appleton',
    slug: 'pierce',
    name: 'Pierce Park',
    address: '1035 W Prospect Ave',
    phone: '920-832-5905',
    notes: 'The park page says "seasonal ice rinks" and lists Hockey and Ice Skating among its amenities, but does not say how many sheets or call one a hockey rink.',
    sources: [appPark(22, 'Pierce Park')],
  }),
  wi({
    city: 'Appleton',
    slug: 'erb',
    name: 'Erb Park',
    address: '1800 N Morrison St',
    phone: '920-832-5905',
    notes: 'An ice rink and a sled hill in winter. Nothing published on boards, lights or a warming house.',
    sources: [appPark(9, 'Erb Park')],
  }),
  wi({
    city: 'Appleton',
    slug: 'colony-oaks',
    name: 'Colony Oaks Park',
    address: '801 N Briarcliff Dr',
    q: '801 N Briarcliff Dr, Appleton, WI',
    phone: '920-832-5905',
    notes: 'An ice skating rink "when winter conditions allow". Nothing published on boards, lights or a warming house.',
    sources: [appPark(5, 'Colony Oaks Park')],
  }),
  wi({
    city: 'Appleton',
    slug: 'highview',
    name: 'Highview Park',
    phone: '920-832-5905',
    notes: 'A skating rink in winter. The park page gives 110 E Wayfarer Ln and the activity guide 110 W Wayfarer Ln, so no address is recorded.',
    sources: [appPark(11, 'Highview Park')],
  }),

  ec({ slug: 'pinehurst', name: 'Pinehurst Park', q: 'Pinehurst Park, Eau Claire, Wisconsin', hockey: true, warming: true, notes: 'A boarded hockey rink and a general skating rink, plus a crokicurl rink, sledding and a gear share. The warming shelter opens Dec 15.' }),
  ec({ slug: 'putnam-heights', name: 'Putnam Heights Elementary', q: 'Putnam Heights Elementary School, Eau Claire, Wisconsin', hockey: true, warming: true, notes: 'A boarded hockey rink and a general skating rink, with a warming shelter.' }),
  ec({ slug: 'roosevelt', name: 'Roosevelt Elementary', q: 'Roosevelt Elementary School, Eau Claire, Wisconsin', hockey: true, warming: true, notes: 'A boarded hockey rink and a general skating rink, with a warming shelter.' }),
  ec({ slug: 'boyd', name: 'Boyd Park', q: 'Boyd Park, Eau Claire, Wisconsin', hockey: false, warming: true, notes: 'General skating with a warming shelter; not one of the city’s boarded rinks.' }),
  ec({ slug: 'sam-davey', name: 'Sam Davey', q: 'Sam Davey Park, Eau Claire, Wisconsin', hockey: false, warming: false, notes: 'General skating, weather dependent. No warming shelter listed.' }),
  ec({ slug: 'mitscher', name: 'Mitscher', q: 'Mitscher Park, Eau Claire, Wisconsin', hockey: false, warming: false, notes: 'General skating, weather dependent. No warming shelter listed.' }),

  wi({
    city: 'La Crosse',
    slug: 'copeland',
    name: 'Copeland Park Outdoor Ice Rink',
    address: '1130 Copeland Park Dr',
    q: 'Copeland Park, La Crosse, Wisconsin',
    phone: '608-789-7533',
    hours_note: 'Available daily, dependent on ice conditions.',
    notes: 'An open-air rink by the Oktoberfest Shelter; it can be rented for events. Nothing published on boards, surface or price.',
    sources: [LAX],
  }),
  wi({
    city: 'La Crosse',
    slug: 'riverside',
    name: 'Riverside Park Ice Rink',
    address: '220 Veterans Memorial Dr E',
    q: 'Riverside Park, La Crosse, Wisconsin',
    skate_rental: true,
    phone: '608-784-9993',
    hours_note: 'Open with the Rotary Lights display (Nov 27–Dec 31, 2026, 5–10 pm) when the weather allows; the city points to Rotary Lights for rink hours.',
    cost_note: 'Rotary Lights says skate rental is free. No rink admission price published.',
    notes: 'An open-air rink inside the Rotary Lights holiday display. Rotary Lights lists the display at 410 Veterans Memorial Drive; the city gives 220.',
    sources: [LAX, ROTARY],
  }),

  wau({ slug: '400-block', name: '400 Block', address: '401 North Third Street', q: '400 Block, Wausau, Wisconsin', sources: [WAU, WAU_400], notes: 'A downtown outdoor rink with a warming house and lighted skating area.' }),
  wau({
    slug: 'marathon-park',
    name: 'Marathon Park',
    address: '1201 Stewart Avenue',
    q: 'Marathon Park, Wausau, Wisconsin',
    sources: [WAU, WAU_MP],
    notes: 'The outdoor rink, with a warming house and lights. Not the indoor ice in the park’s Multi-Purpose Buildings, which is paid open skate.',
  }),
  wau({ slug: 'thom-field', name: 'Thom Field', q: 'Thom Field, Wausau, Wisconsin', sources: [WAU], notes: 'An outdoor rink with a warming house and lights. The department publishes no address for it.' }),
];

// ---------------------------------------------------------------------------
// Batch 3 (2026-11-23): Superior and Stevens Point, each from the city's own
// page read that day. Kenosha and Sheboygan city sites sat behind a bot
// challenge; Racine and Janesville publish no outdoor rink. See places.mjs.
const READ_3 = '2026-11-23';

const SUP = {
  name: 'City of Superior Parks, Recreation & Forestry — Outdoor Skating Rinks & Warming Sheds',
  url: 'https://www.superiorwi.gov/220/Outdoor-Skating-Rinks',
  retrieved: READ_3,
};

const SP = {
  name: 'City of Stevens Point Parks, Recreation & Forestry — Outdoor Ice Skating & Hockey Rinks',
  url: 'https://stevenspoint.com/164/Outdoor-Ice-Rinks',
  retrieved: READ_3,
};
const SP_WSA = {
  name: 'City of Stevens Point — Iverson Park Winter Sports Area',
  url: 'https://stevenspoint.com/163/Winter-Sports-Area',
  retrieved: READ_3,
};

// Superior: the page lists seven rinks, each tab an image card with the
// address and warming-shed phone. It says the city floods them ("flood days"),
// staffs every warming shed (each with a portable toilet or an indoor
// bathroom) and lends donated skates free at all rinks. It does not say which
// rinks are hockey rinks, so boards stay unknown; no price is published.
const SUP_HOURS =
  'Warming sheds staffed Mon–Fri 4–9 pm, Sat–Sun noon–8 pm once the season opens. The rinks may be used outside those hours, but stay off during flood days and posted closures. Closed at a wind chill of -25°F.';
const SUP_NOTE =
  'A city-flooded rink with a staffed warming shed (portable toilet or indoor bathroom). Hockey helmets are required on the city’s hockey rinks for skaters 16 and under, and skaters under 18 need a guardian-signed emergency form. The page does not say whether this rink is a hockey rink.';
function sup({ slug, name, address, q, phone }) {
  return wi({
    city: 'Superior',
    slug,
    name,
    address,
    q: q ?? `${address}, Superior, Wisconsin`,
    kind: 'flooded',
    warming_house: true,
    restrooms: true,
    skate_rental: true,
    cost_note: 'No skating price published. Donated hockey and figure skates are lent free at every rink; call the warming shed for sizes.',
    hours_note: SUP_HOURS,
    phone,
    notes: SUP_NOTE,
    sources: [SUP],
  });
}

const BATCH_3 = [
  sup({ slug: 'allouez', name: 'Allouez Skating Rink', address: '3631 East 2nd Street', phone: '218-391-8694' }),
  sup({ slug: 'billings-park', name: 'Billings Park Skating Rink', address: '18th Street & New York Avenue', q: 'Billings Park, Superior, Wisconsin', phone: '218-391-6979' }),
  sup({ slug: 'carl-gullo', name: 'Carl Gullo Skating Rink', address: '510 26th Avenue East', phone: '218-391-2210' }),
  sup({ slug: 'pattison', name: 'Pattison Skating Rink', address: '1016 Faxon Street', phone: '218-390-2368' }),
  sup({ slug: 'red-barn', name: 'Red Barn Skating Rink', address: '901 E 6th Street', phone: '218-390-2365' }),
  sup({ slug: 'south-end', name: 'South End Skating Rink', address: '5902 Weeks Avenue', phone: '218-390-2371' }),
  sup({ slug: 'wade-bowl', name: 'Wade Bowl Skating Rink', address: '1228 Clough Avenue', phone: '218-391-6978' }),

  // Stevens Point: page 164's table gives lights and staffing per rink; only
  // Goerke gets detail. No addresses are published, so the geocoder gets the
  // park name. No price published. The "Downtown" rink is left out: the city
  // page names no location for it.
  wi({
    city: 'Stevens Point',
    slug: 'goerke',
    name: 'Goerke Park',
    sheets: 2,
    boards: 'full',
    lights: true,
    warming_house: true,
    restrooms: true,
    phone: '715-346-1531',
    hours_note:
      'Lighted until 9 pm, weather permitting. Warming house supervised Mon–Fri 6–9 pm, Sat noon–8 pm, Sun noon–5 pm. Season runs roughly the second week of December through February.',
    notes: 'A lighted outdoor hockey rink and a lighted recreational skating area, with restrooms and a warming house.',
    sources: [SP],
  }),
  wi({
    city: 'Stevens Point',
    slug: 'iverson',
    name: 'Iverson Park',
    lights: true,
    warming_house: true,
    phone: '715-346-1531',
    hours_note:
      'Park open sunrise to 11 pm when conditions allow. Staff on site, lodge open and lights on Fri 6–9 pm, Sat noon–8 pm, Sun noon–5 pm. Closes at an air temperature or wind chill of -15°F.',
    notes: 'An outdoor lighted recreational rink in the Iverson Park Winter Sports Area, beside the sled runs and toboggan slides, with a warming lodge.',
    sources: [SP, SP_WSA],
  }),
  wi({
    city: 'Stevens Point',
    slug: 'east-oaks',
    name: 'East Oaks Park',
    lights: false,
    phone: '715-346-1531',
    notes: 'An unlit, unstaffed outdoor rink, weather permitting. Daylight skating only.',
    sources: [SP],
  }),
];

// ---------------------------------------------------------------------------
// Batch 4 (2026-11-23): Waukesha, Rhinelander, Hayward, Middleton and Sun
// Prairie, each from the operator's own page read that day. Fond du Lac's only
// outdoor rink is synthetic ice (see places.mjs CLOSED).
const READ_4 = '2026-11-23';

const WAUK = {
  name: 'City of Waukesha Parks, Recreation & Forestry — Ice Skating Rinks',
  url: 'https://www.waukesha-wi.gov/government/departments/ice-skating-rinks.php',
  retrieved: READ_4,
};
const WAUK_LOWELL = {
  name: 'City of Waukesha — Lowell Park',
  url: 'https://www.waukesha-wi.gov/_T10_R43.php',
  retrieved: READ_4,
};
const WAUK_BUCHNER = {
  name: 'City of Waukesha — Buchner Park',
  url: 'https://www.waukesha-wi.gov/_T10_R23.php',
  retrieved: READ_4,
};
const RHI_ORP = {
  name: 'City of Rhinelander — Comprehensive Outdoor Recreation Plan 2023-2027 (Pioneer Park and Historical Complex)',
  url: 'https://cms3.revize.com/revize/rhinelander/document_center/Parks%20Buildings%20&%20Grounds/2-Rhinelander_ORP_2023-2027-ADOPTED-Online.pdf',
  retrieved: READ_4,
};
const HAY = {
  name: 'City of Hayward — Parks (Tot Lot)',
  url: 'https://cityofhaywardwi.gov/parks/',
  retrieved: READ_4,
};
const MID = {
  name: 'City of Middleton — Parks, Facilities & Trails (Ice Rinks)',
  url: 'https://cityofmiddleton.us/734/Parks-Facilities-Trails',
  retrieved: READ_4,
};
const SPR = {
  name: 'City of Sun Prairie Parks, Recreation & Forestry — Winter Recreation',
  url: 'https://rec.cityofsunprairie.com/1893/Winter-Recreation',
  retrieved: READ_4,
};
const SPR_RANGERS = {
  name: 'City of Sun Prairie — Rink Rangers',
  url: 'https://rec.cityofsunprairie.com/1933/Rink-Rangers',
  retrieved: READ_4,
};

const WAUK_NOTE =
  'Weather permitting; the rinks are not monitored. When read, the city page still said the rinks were "closed for the season", with no date, which looks like last winter’s notice. Nothing published on boards, lights, surface or price.';
const MID_NOTE =
  'Flooded and cleared by the city as the weather permits. No restrooms and no skate rental at any Middleton rink. Nothing published on boards, hockey, a warming house or price.';
const SPR_HOURS =
  'Weather permitting, 10 am–9 pm; lights on until 9 pm. Conditions and closures are posted on the department’s Facebook page and Statusfy.';

function mid({ slug, name, address, q, lights }) {
  return wi({
    city: 'Middleton',
    slug,
    name,
    ...(address ? { address } : {}),
    q,
    kind: 'flooded',
    lights,
    restrooms: false,
    skate_rental: false,
    hours_note: 'Park hours 5 am–10 pm. No rink hours or season dates published.',
    notes: MID_NOTE,
    sources: [MID],
  });
}

const BATCH_4 = [
  wi({
    city: 'Waukesha',
    slug: 'lowell',
    name: 'Lowell Park',
    address: '2201 Michigan Avenue',
    q: 'Lowell Park, Waukesha, Wisconsin',
    skate_rental: false,
    phone: '262-522-9356',
    hours_note: 'Park hours 6 am–10 pm. Weather closures on 262-522-9356.',
    notes: `${WAUK_NOTE} Parking at Lowell Elementary.`,
    sources: [WAUK, WAUK_LOWELL],
  }),
  wi({
    city: 'Waukesha',
    slug: 'buchner',
    name: 'Buchner Park',
    q: 'Buchner Park, Waukesha, Wisconsin',
    skate_rental: false,
    phone: '262-522-9356',
    hours_note: 'Park hours 6 am–10 pm. Weather closures on 262-522-9356.',
    notes: `${WAUK_NOTE} The rink page gives 231 Oakland Avenue and the park page 223, so no address is recorded.`,
    sources: [WAUK, WAUK_BUCHNER],
  }),

  wi({
    city: 'Rhinelander',
    slug: 'pioneer-park',
    name: 'Pioneer Park',
    q: 'Pioneer Park, Rhinelander, Wisconsin',
    warming_house: true,
    restrooms: true,
    phone: '715-490-6841',
    notes:
      'A winter skating rink with a restroom/warming room, in the Pioneer Park and Historical Complex on Oneida Avenue. The only city source is the adopted 2023-2027 outdoor recreation plan; no current-season page, hours or price.',
    sources: [RHI_ORP],
  }),

  mid({ slug: 'parkside-heights', name: 'Parkside Heights Park', address: '3300 Northbrook Drive', q: 'Parkside Heights Park, Middleton, Wisconsin', lights: true }),
  mid({ slug: 'meadows', name: 'Meadows Park', address: '6415 South Avenue', q: '6415 South Avenue, Middleton, Wisconsin', lights: true }),
  mid({ slug: 'stricker-pond', name: 'Stricker Pond', address: '7605 Voss Parkway', q: 'Stricker Pond, Middleton, Wisconsin', lights: false }),
  mid({ slug: 'tiedeman-pond', name: 'Tiedeman Pond', address: '1500 N Gammon Road', q: 'Tiedeman Pond, Middleton, Wisconsin', lights: false }),
  mid({ slug: 'middleton-hills-pond', name: 'Middleton Hills Pond', address: '6867 Frank Lloyd Wright Avenue', q: '6867 Frank Lloyd Wright Avenue, Middleton, Wisconsin', lights: false }),
  mid({ slug: 'esser-pond', name: 'Esser Pond', q: 'Esser Pond, Middleton, Wisconsin', lights: false }),

  wi({
    city: 'Sun Prairie',
    slug: 'renstone',
    name: 'Renstone Park',
    address: '1695 Steven Street',
    q: 'Renstone Park, Sun Prairie, Wisconsin',
    lights: true,
    phone: '608-837-3449',
    hours_note: SPR_HOURS,
    notes: 'A free-skate rink (not a hockey rink) on a liner system. Nothing published on price, restrooms or rentals.',
    sources: [SPR, SPR_RANGERS],
  }),
  wi({
    city: 'Sun Prairie',
    slug: 'wetmore-east',
    name: 'Wetmore Park Hockey Rink (East)',
    address: '555 North Street',
    q: 'Wetmore Park, Sun Prairie, Wisconsin',
    boards: 'full',
    lights: true,
    warming_house: true,
    phone: '608-837-3449',
    hours_note: `${SPR_HOURS} The Wetmore Park East shelter is a warming house in January and February, Wed–Fri 4–8 pm, Sat–Sun noon–4 pm, once the ice is skateable.`,
    notes: 'The city’s hockey rink. One Wetmore rink is lined and one is flooded bare ground; the city does not say which. No price published.',
    sources: [SPR, SPR_RANGERS],
  }),
  wi({
    city: 'Sun Prairie',
    slug: 'wetmore-west',
    name: 'Wetmore Park Free-Skate Rink (West)',
    address: '555 North Street',
    q: 'Wetmore Park, Sun Prairie, Wisconsin',
    lights: true,
    phone: '608-837-3449',
    hours_note: `${SPR_HOURS} The warming house is the Wetmore Park East shelter in January and February.`,
    notes: 'A free-skate rink (not the hockey rink). One Wetmore rink is lined and one is flooded bare ground; the city does not say which. No price published.',
    sources: [SPR, SPR_RANGERS],
  }),
];

export const region = {
  file: 'us-wi',
  region: 'WI',
  country: 'US',
  timezone: 'America/Chicago',
  records: [...records, ...BATCH_2, ...BATCH_3, ...BATCH_4],
  pending: [
    {
      id: 'us-wi-hayward-tot-lot',
      name: 'Tot Lot Skating Rink',
      city: 'Hayward',
      region: 'WI',
      country: 'US',
      kind: 'flooded',
      blocked_on:
        'Not in OpenStreetMap under any name tried ("Tot Lot, Hayward, Wisconsin", "Tot Lot Park, Hayward", "Tot Lot, Hayward, WI"). The city gives only a corner, Fourth Street and Minnesota Avenue, which the geocoder cannot resolve. Needs a geocodable name or a street address.',
      notes:
        'The city floods the Tot Lot field each winter for public skating. Nothing published on boards, lights, a warming house, hours or price. City Hall 715-634-2311.',
      sources: [HAY],
    },
  ],
};
