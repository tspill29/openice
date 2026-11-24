// Minnesota: the Minneapolis Park & Recreation Board's outdoor rinks and the
// City of Saint Paul's. Both publish a current list for the 2026-27 season.
// Batch 2 (read 2026-11-23) adds Bloomington, Edina, Eagan and St. Cloud from
// each city's own rink page.
//
// Neither page states an admission price, so `cost` is 'unknown' throughout
// rather than 'free'. These are almost certainly free, but almost certainly is
// not a source, and the app says "Nobody has said" instead of guessing.
import { RETRIEVED } from '../sources.mjs';

const MPRB = {
  name: 'Minneapolis Park & Recreation Board — Ice Rinks',
  url: 'https://www.minneapolisparks.org/activities-events/winter_activities/ice_rinks/',
  retrieved: RETRIEVED,
};

const STPAUL = {
  name: 'City of Saint Paul Parks and Recreation — Ice Rinks',
  url: 'https://www.stpaul.gov/departments/parks-and-recreation/activities-events/winter-activities-events/ice-rinks',
  retrieved: RETRIEVED,
};

const LIT = 'Every Minneapolis rink is lit daily 4:30–9 pm.';
const LIT_LATE = 'Lit daily 4:30–9 pm, and often to 10:15 pm because of the broomball rinks.';
const NATURAL =
  'Natural ice, not refrigerated, so a warm week takes it out. The Park Board updates a rink status map daily through the winter — check it before you drive.';

/**
 * A Minneapolis park rink. The Park Board publishes what each park offers
 * (hockey, pond hockey, broomball, skating) and nothing else per location, so
 * that is all these records claim.
 */
function mpls({ slug, name, q, kind = 'flooded', sheets, boards, pickup, notes = NATURAL, hours = LIT }) {
  return {
    id: `us-mn-minneapolis-${slug}`,
    name,
    city: 'Minneapolis',
    q: q ?? `${name}, Minneapolis, Minnesota`,
    kind,
    sheets,
    boards,
    ...(boards === 'full' ? { nets: true } : {}),
    ...(pickup === undefined ? {} : { pickup }),
    lights: true,
    cost: 'unknown',
    hours_note: hours,
    maintainer: 'district',
    notes,
    url: MPRB.url,
    sources: [MPRB],
    status: 'seasonal',
  };
}

/** A Saint Paul rec-center rink. The city's table gives rink types, lights, warming rooms and a phone. */
function stpaul({ slug, name, address, q, kind = 'flooded', sheets, boards, pickup, warming, phone, hours, notes }) {
  return {
    id: `us-mn-saint-paul-${slug}`,
    name,
    address,
    city: 'Saint Paul',
    q: q ?? `${address}, Saint Paul, MN`,
    kind,
    sheets,
    boards,
    // The city states plainly that all of its hockey rinks have boards and nets.
    ...(boards === 'full' ? { nets: true } : {}),
    ...(pickup === undefined ? {} : { pickup }),
    lights: true,
    warming_house: warming,
    cost: 'unknown',
    hours_note: hours,
    maintainer: 'city',
    phone,
    ...(notes ? { notes } : {}),
    url: STPAUL.url,
    sources: [STPAUL],
    status: 'seasonal',
  };
}

const minneapolis = [
  mpls({ slug: '40th-street', name: '40th Street Park', sheets: 2, boards: 'full', pickup: true }),
  mpls({
    slug: 'armatage',
    name: 'Armatage Park',
    sheets: 2,
    boards: 'none',
    pickup: true,
    notes: `Pond hockey rather than a boarded rink — bring a stick, expect no boards to bank a pass off. ${NATURAL}`,
  }),
  mpls({ slug: 'bohanon', name: 'Bohanon Park', sheets: 2, boards: 'full', pickup: true }),
  mpls({ slug: 'bryant-square', name: 'Bryant Square Park', sheets: 2, boards: 'full', pickup: true }),
  mpls({ slug: 'hiawatha-school', name: 'Hiawatha School Park', sheets: 2, boards: 'full', pickup: true }),
  mpls({
    slug: 'kenny',
    name: 'Kenny Park',
    sheets: 2,
    boards: 'none',
    pickup: true,
    notes: `Pond hockey rather than a boarded rink. ${NATURAL}`,
  }),
  mpls({ slug: 'lake-hiawatha', name: 'Lake Hiawatha Park', sheets: 2, boards: 'full', pickup: true }),
  mpls({
    slug: 'lake-of-the-isles',
    name: 'Lake of the Isles Park',
    kind: 'lake',
    sheets: 2,
    boards: 'full',
    pickup: true,
    notes:
      'The Park Board flags this one for lake-ice safety and points at the Minnesota DNR thickness guidelines. Lake ice is nobody’s promise: check it yourself, and never go out alone.',
  }),
  mpls({ slug: 'linden-hills', name: 'Linden Hills Park', sheets: 2, boards: 'full', pickup: true }),
  mpls({
    slug: 'logan',
    name: 'Logan Park',
    sheets: 3,
    boards: 'full',
    hours: LIT_LATE,
    notes: `Two broomball rinks and general skating. The Park Board lists no hockey rink here. ${NATURAL}`,
  }),
  mpls({
    slug: 'longfellow',
    name: 'Longfellow Park',
    sheets: 3,
    boards: 'full',
    pickup: true,
    hours: LIT_LATE,
    notes: `Broomball, hockey and general skating. ${NATURAL}`,
  }),
  mpls({
    slug: 'lyndale-farmstead',
    name: 'Lyndale Farmstead Park',
    sheets: 1,
    boards: 'none',
    notes: `Listed for general skating only — no hockey or broomball rink here. ${NATURAL}`,
  }),
  mpls({ slug: 'lynnhurst', name: 'Lynnhurst Park', sheets: 2, boards: 'full', pickup: true }),
  mpls({ slug: 'matthews', name: 'Matthews Park', sheets: 2, boards: 'full', pickup: true }),
  mpls({
    slug: 'mcrae',
    name: 'McRae Park',
    sheets: 2,
    boards: 'full',
    pickup: true,
    hours: LIT_LATE,
    notes: `Broomball and hockey; no separate general-skating rink is listed. ${NATURAL}`,
  }),
  mpls({ slug: 'north-commons', name: 'North Commons Park', sheets: 2, boards: 'full', pickup: true }),
  mpls({ slug: 'pearl', name: 'Pearl Park', sheets: 2, boards: 'full', pickup: true }),
  mpls({
    slug: 'powderhorn',
    name: 'Powderhorn Park',
    sheets: 1,
    boards: 'none',
    notes: `Listed for general skating only — no hockey rink here. ${NATURAL}`,
  }),
  mpls({
    slug: 'van-cleve',
    name: 'Van Cleve Park',
    sheets: 3,
    boards: 'full',
    pickup: true,
    hours: LIT_LATE,
    notes: `Broomball, hockey and general skating. ${NATURAL}`,
  }),
  mpls({ slug: 'webber', name: 'Webber Park', sheets: 1, boards: 'none', notes: `Listed for general skating only. ${NATURAL}` }),
  mpls({ slug: 'windom-northeast', name: 'Windom Northeast Park', sheets: 2, boards: 'full', pickup: true }),
];

const saintPaul = [
  stpaul({
    slug: 'battle-creek',
    name: 'Battle Creek Recreation Center',
    address: '75 Winthrop St. S.',
    // Winthrop Street South is long; the street midpoint is not the rink.
    q: 'Battle Creek Recreation Center, Saint Paul, Minnesota',
    sheets: 1,
    boards: 'none',
    warming: true,
    phone: '651-501-6347',
    hours: 'Lights off at 9 pm. Warming room M–F 9 am–8:30 pm, Sa–Su 9 am–6:30 pm.',
    notes: 'One general rink — the city lists no hockey rink here.',
  }),
  stpaul({
    slug: 'desnoyer',
    name: 'Desnoyer Park',
    address: '525 Pelham Blvd',
    sheets: 3,
    boards: 'full',
    pickup: true,
    warming: false,
    phone: '651-266-6400',
    hours: 'Lights off at 9 pm. No warming room at this one.',
    notes: 'A hockey rink, a mini rink and a skating oval. Nowhere indoors to warm up, so dress for it.',
  }),
  stpaul({
    slug: 'edgcumbe',
    name: 'Edgcumbe Recreation Center',
    address: '320 Griggs St. S.',
    sheets: 4,
    boards: 'full',
    pickup: true,
    warming: true,
    phone: '651-695-3711',
    hours: 'Lights off at 9 pm. Warming room M–Th 9 am–8:30 pm, Fr 9 am–5:30 pm.',
    notes: 'A general rink, a hockey rink, a mini rink and an oval.',
  }),
  stpaul({
    slug: 'groveland',
    name: 'Groveland Recreation Center',
    address: '2021 St. Clair Ave',
    sheets: 5,
    boards: 'full',
    pickup: true,
    warming: true,
    phone: '651-695-3714',
    hours: 'Hours are posted per day on the city’s rink page rather than fixed — call ahead.',
    notes: 'Two hockey rinks plus a general rink, an oval and a mini rink: the largest setup the city lists.',
  }),
  stpaul({
    slug: 'langford-park',
    name: 'Langford Park Recreation Center',
    address: '30 Langford Park',
    sheets: 3,
    boards: 'full',
    pickup: true,
    warming: true,
    phone: '651-298-5765',
    hours: 'Lights off at 9 pm. Warming room M–F 2–8:30 pm, Sa 12–8:30 pm, Su 12–5:30 pm.',
    notes: 'Two hockey rinks and a general rink.',
  }),
  stpaul({
    slug: 'north-dale',
    name: 'North Dale Recreation Center',
    address: '1414 St. Albans St. N.',
    kind: 'refrigerated',
    sheets: 2,
    boards: 'full',
    pickup: true,
    warming: true,
    phone: '651-558-2329',
    hours: 'Lights off at 9 pm. Warming room M–Th 9 am–8:30 pm, Fr 9–5:30 pm, Sa 12–8:30 pm, Su 10 am–3:30 pm.',
    notes:
      'A refrigerated hockey rink, so it holds up in a thaw when the flooded rinks are gone. The general rink beside it is flooded ice and does not.',
  }),
  stpaul({
    slug: 'palace',
    name: 'Palace Recreation Center',
    address: '781 Palace Ave.',
    kind: 'refrigerated',
    sheets: 1,
    boards: 'full',
    pickup: true,
    warming: true,
    phone: '651-298-5677',
    hours: 'Lights off at 9 pm. Warming room M–Th 2–8:30 pm, F 2–5:30 pm, Sa 9 am–1:30 pm, Su 11 am–4:30 pm.',
    notes: 'One refrigerated hockey rink — a safe bet in warm weather.',
  }),
  stpaul({
    slug: 'phalen',
    name: 'Phalen Recreation Center',
    address: '1000 E Wheelock Parkway',
    kind: 'refrigerated',
    sheets: 3,
    boards: 'full',
    pickup: true,
    warming: true,
    phone: '651-793-6600',
    hours:
      'Lights off at 10 pm Mon–Fri, 7 pm weekends. Warming room M–Th 2–8:30 pm, F 9 am–4:30 pm, Sa–Su 12–4:30 pm.',
    notes:
      'A refrigerated hockey rink plus a flooded hockey rink and a general rink. The refrigerated sheet is the one that survives a thaw.',
  }),
];

// ── Batch 2: Bloomington, Edina, Eagan, St. Cloud ──────────────────────────

const READ_1123 = '2026-11-23';

const BLOOMINGTON = {
  name: 'City of Bloomington — Outdoor skating rinks and warming houses',
  url: 'https://www.bloomingtonmn.gov/rinks',
  retrieved: READ_1123,
};

const EDINA = {
  name: 'City of Edina Parks & Recreation — Outdoor Ice Rinks',
  url: 'https://www.edinamn.gov/1891/Outdoor-Ice-Rinks',
  retrieved: READ_1123,
};

const EAGAN = {
  name: 'City of Eagan Parks & Recreation — Outdoor Ice Rinks',
  url: 'https://cityofeagan.com/rinks',
  retrieved: READ_1123,
};

const STCLOUD = {
  name: 'City of St. Cloud Park & Recreation — Skating, Sledding, and Skiing',
  url: 'https://www.ci.stcloud.mn.us/781/Skating-Rinks-Sledding-Hills',
  retrieved: READ_1123,
};

const BLM_HOURS =
  'Lit daily 4:30–10 pm. Warming houses Mon–Thu 4–8 pm, Fri 4–9 pm, Sat 10 am–9 pm, Sun noon–8 pm; closed Dec. 24–25. Closed at −10°F, wind chill −20, over 2 in. of snow or soft ice. Ice line 952-563-8878, option 3.';
const BLM_NOTES =
  'The city builds these by flooding fields with fire hoses or a tank truck. Opens Dec. 14, 2026, weather permitting; the page gives Feb. 28, 2027 as the end but also says most rinks close mid-February.';

/** A Bloomington park: each of the nine has hockey and general skating, lit. */
function blmRink({ slug, name, address, q, hockey = 1 }) {
  return {
    id: `us-mn-bloomington-${slug}`,
    name: `${name} Park Rinks`,
    address,
    city: 'Bloomington',
    q: q ?? `${address}, Bloomington, MN`,
    kind: 'flooded',
    sheets: hockey + 1,
    boards: 'full',
    lights: true,
    cost: 'unknown',
    season: { opens: '12-14', closes: '02-28' },
    hours_note: BLM_HOURS,
    maintainer: 'city',
    phone: '952-563-8878',
    notes: `${hockey === 2 ? 'Two hockey rinks' : 'Hockey'} and general skating. ${BLM_NOTES}`,
    url: BLOOMINGTON.url,
    sources: [BLOOMINGTON],
    status: 'seasonal',
  };
}

const bloomington = [
  blmRink({ slug: 'brookside', name: 'Brookside', address: '10000 Xerxes Ave. S.' }),
  blmRink({ slug: 'bryant', name: 'Bryant', address: '1001 W. 85th St.', q: 'Bryant Park, Bloomington, Minnesota' }),
  blmRink({ slug: 'kelly', name: 'Kelly', address: '185 E. 102nd St.' }),
  blmRink({ slug: 'poplar-bridge', name: 'Poplar Bridge', address: '4600 W. 85th St.' }),
  blmRink({ slug: 'ridgeview', name: 'Ridgeview', address: '6001 W. 94th St.' }),
  blmRink({ slug: 'running', name: 'Running', address: '9501 12th Ave. S.', hockey: 2 }),
  blmRink({ slug: 'southwood', name: 'Southwood', address: '4800 Terracewood Dr.' }),
  blmRink({ slug: 'sunrise', name: 'Sunrise', address: '9401 Bloomington Ferry Rd.' }),
  blmRink({ slug: 'westwood', name: 'Westwood', address: '3490 W. 109th St.', hockey: 2 }),
];

const EDINA_HOURS =
  'Mon–Fri 4:30–9 pm, Sat 9 am–9:30 pm, Sun 1–8 pm (parks may vary). Edina Hockey Association practices on the hockey rinks Mon–Thu, leagues Wed evenings and Sat mornings; otherwise first come, first served. Closed at −10°F or wind chill −15. Text CLOSURES to 844-682-9232.';

/** An Edina neighborhood park: a leisure rink and a hockey rink, lit, with a warming house. */
function edinaRink(slug, name) {
  return {
    id: `us-mn-edina-${slug}`,
    name: `${name} Rinks`,
    city: 'Edina',
    q: `${name}, Edina, Minnesota`,
    kind: 'unknown',
    sheets: 2,
    boards: 'full',
    lights: true,
    warming_house: true,
    cost: 'unknown',
    season: { opens: '12-19', closes: '02-16' },
    hours_note: EDINA_HOURS,
    maintainer: 'city',
    phone: '952-826-0367',
    notes: 'A leisure skating rink and a hockey rink. Season Dec. 19, 2026 to Feb. 16, 2027, weather permitting.',
    url: EDINA.url,
    sources: [EDINA],
    status: 'seasonal',
  };
}

const edina = [
  ['arden', 'Arden Park'],
  ['cornelia-school', 'Cornelia School Park'],
  ['countryside', 'Countryside Park'],
  ['creek-valley', 'Creek Valley Park'],
  ['highlands', 'Highlands Park'],
  ['lewis', 'Lewis Park'],
  ['normandale', 'Normandale Park'],
  ['pamela', 'Pamela Park'],
  ['strachauer', 'Strachauer Park'],
  ['todd', 'Todd Park'],
  ['walnut-ridge', 'Walnut Ridge Park'],
  ['weber', 'Weber Park'],
].map(([slug, name]) => edinaRink(slug, name));

edina.push({
  id: 'us-mn-edina-wooddale',
  name: 'Wooddale Park Leisure Rink',
  address: '4500 W. 50th St.',
  city: 'Edina',
  q: 'Wooddale Park, Edina, Minnesota',
  kind: 'unknown',
  sheets: 1,
  boards: 'unknown',
  lights: false,
  restrooms: false,
  cost: 'unknown',
  hours_note: 'Daylight skating only.',
  maintainer: 'city',
  phone: '952-826-0367',
  notes: 'A leisure rink with no lighting or restrooms; the city says it does only limited maintenance here.',
  url: EDINA.url,
  sources: [EDINA],
  status: 'seasonal',
});

const EAGAN_CLOSE =
  'Closed at −10°F, wind chill −15, uncleared snow or a thaw; see the city Field and Rinks Status page. Hotline 651-675-5511, option 3.';

/** An Eagan park rink. Site classes differ, so each record passes what the page says. */
function eaganRink({ slug, name, address, sheets, boards, lights, warming, hours, notes, extra = {} }) {
  return {
    id: `us-mn-eagan-${slug}`,
    name,
    address,
    city: 'Eagan',
    q: `${address}, Eagan, MN`,
    kind: 'unknown',
    sheets,
    boards,
    ...(lights === undefined ? {} : { lights }),
    ...(warming === undefined ? {} : { warming_house: warming }),
    cost: 'unknown',
    season: { opens: '12-18' },
    hours_note: `${hours ? `${hours} ` : ''}${EAGAN_CLOSE}`,
    maintainer: 'city',
    phone: '651-675-5511',
    notes,
    url: EAGAN.url,
    sources: [EAGAN],
    status: 'seasonal',
    ...extra,
  };
}

const THREE =
  'Two hockey rinks and a pleasure rink, lit, with a warming house. No sticks on the pleasure rink. Targeting Dec. 18, 2026, weather permitting.';
const TWO =
  'A hockey rink and a pleasure rink with user-activated lights and no staff on site. No sticks on the pleasure rink. Targeting Dec. 18, 2026.';
const PLEASURE = 'A pleasure rink with no shelter building or staff on site. Targeting Dec. 18, 2026, weather permitting.';
const TIMED = 'Timed lights from a button on the pole by the rink, off at 9 pm.';

const eagan = [
  eaganRink({
    slug: 'goat-hill',
    name: 'Goat Hill Park Rinks',
    address: '4391 Lexington Ave',
    sheets: 2,
    boards: 'unknown',
    warming: true,
    hours:
      'Shelter staffed Mon–Fri 4–9 pm, Sat 9 am–9 pm, Sun 10 am–8 pm. Eagan Hockey Association has the refrigerated rink Mon–Thu 5:30–9 pm, Fri 5–9 pm, Sat 9 am–1 pm.',
    notes:
      'The south rink is covered and refrigerated, open Nov. 25, 2026 to Mar. 7, 2027; the north rink is uncovered and not refrigerated. Community-use time allows pickup hockey and broomball; leisure-skate time has no sticks or pucks.',
    extra: { kind: 'refrigerated', pickup: true, season: { opens: '11-25', closes: '03-07' } },
  }),
  eaganRink({
    slug: 'bridle-ridge', name: 'Bridle Ridge Park Rinks', address: '3990 Elrene Road',
    sheets: 3, boards: 'full', lights: true, warming: true,
    hours: 'Warming house Mon–Thu 4–8 pm, Fri 4–9 pm, Sat 10 am–9 pm, Sun 10 am–8 pm.', notes: THREE,
  }),
  eaganRink({
    slug: 'rahn', name: 'Rahn Park Rinks', address: '4425 Sandstone Drive',
    sheets: 3, boards: 'full', lights: true, warming: true,
    hours: 'Warming house Fri 4–9 pm, Sat 10 am–9 pm, Sun 10 am–8 pm.', notes: THREE,
  }),
  eaganRink({
    slug: 'sky-hill', name: 'Sky Hill Park Rinks', address: '3590 Blue Cross Road',
    sheets: 3, boards: 'full', lights: true, warming: true,
    hours: 'Warming house Fri 4–9 pm, Sat 10 am–9 pm, Sun 10 am–8 pm.', notes: THREE,
  }),
  eaganRink({ slug: 'carnelian', name: 'Carnelian Park Rinks', address: '1800 Carnelian Lane', sheets: 2, boards: 'full', lights: true, notes: TWO }),
  eaganRink({ slug: 'ridgecliff', name: 'Ridgecliff Park Rinks', address: '1750 Covington Lane', sheets: 2, boards: 'full', lights: true, notes: TWO }),
  eaganRink({
    slug: 'clearwater', name: 'Clearwater Park Family Skating Site', address: '4580 Pilot Knob Road',
    sheets: 1, boards: 'unknown', lights: true, hours: 'User-activated lights shut off at 9 pm.',
    notes: 'A large pleasure-skating surface only; no hockey sticks on the ice and no staff on site. Targeting Dec. 18, 2026.',
  }),
  eaganRink({
    slug: 'bur-oaks', name: 'Bur Oaks Park Rink', address: '3421 Rolling Hills Drive',
    sheets: 1, boards: 'unknown', lights: false, warming: false, notes: `${PLEASURE} No lights.`,
  }),
  eaganRink({
    slug: 'lexington', name: 'Lexington Park Rink', address: '1036 McKee Street',
    sheets: 1, boards: 'unknown', lights: true, warming: false, hours: TIMED, notes: PLEASURE,
  }),
  eaganRink({
    slug: 'pilot-knob', name: 'Pilot Knob Park Rink', address: '1475 Towerview Road',
    sheets: 1, boards: 'unknown', lights: true, warming: false, hours: TIMED, notes: PLEASURE,
  }),
];

const STC_HOURS = 'Lit 4–10 pm when open. Rinks open seasonally once the ice allows. Park & Recreation 320-257-5959.';
const STC_TYPE = {
  hockey: 'Listed by the city as a hockey rink.',
  leisure: 'Listed by the city for leisure skating.',
  both: 'Listed by the city for hockey and leisure skating.',
};

/** A St. Cloud park rink. The city's table gives a park, an address and a rink type. */
function stcRink({ slug, name, address, type, extra = {} }) {
  return {
    id: `us-mn-st-cloud-${slug}`,
    name,
    address,
    city: 'St. Cloud',
    q: `${address}, St. Cloud, MN`,
    kind: 'unknown',
    sheets: type === 'both' ? 2 : 1,
    boards: type === 'leisure' ? 'unknown' : 'full',
    lights: true,
    cost: 'unknown',
    hours_note: STC_HOURS,
    maintainer: 'city',
    phone: '320-257-5959',
    notes: STC_TYPE[type],
    url: STCLOUD.url,
    sources: [STCLOUD],
    status: 'seasonal',
    ...extra,
  };
}

const stCloud = [
  stcRink({ slug: 'centennial', name: 'Centennial Park Rinks', address: '1725 Centennial Dr', type: 'both' }),
  stcRink({ slug: 'haws', name: 'Haws Park Rink', address: '805 13th St S', type: 'hockey' }),
  stcRink({
    slug: 'lake-george',
    name: 'Lake George / Eastman Park',
    address: '425 East Lake Blvd',
    type: 'leisure',
    extra: {
      q: 'Eastman Park, St. Cloud, Minnesota',
      warming_house: true,
      skate_rental: true,
      hours_note:
        'Warming shelter Mon–Fri 4–8 pm, Sat–Sun 1–8 pm; closed Dec. 24, 25 and Jan. 1. Skates free to use during shelter hours. The shelter closes for bad weather or poor ice.',
      notes: 'Leisure skating. No one is allowed on the ice at Lake George until the city declares it safe.',
    },
  }),
  stcRink({ slug: 'northway', name: 'Northway Park Rink', address: '2450 15th St N', type: 'hockey' }),
  stcRink({ slug: 'raymond', name: 'Raymond Park Rinks', address: '324 Raymond Ave NE', type: 'both' }),
  stcRink({ slug: 'rolling-ridge', name: 'Rolling Ridge Park Rinks', address: '6630 Kenwood Rd', type: 'both' }),
  stcRink({ slug: 'rotary-west', name: 'Rotary West Park Rinks', address: '1507 Goettens Way', type: 'both' }),
  stcRink({ slug: 'schmidt', name: 'Schmidt Park Rink', address: '751 18th St S', type: 'hockey' }),
  stcRink({ slug: 'seberger', name: 'Seberger Park Rink', address: '2001 2nd St N', type: 'leisure' }),
  stcRink({
    slug: 'southwood-heights', name: 'Southwood Heights Rink', address: '3500 17th Ave S', type: 'leisure',
    extra: { q: 'Southwood Heights Park, St. Cloud, Minnesota' },
  }),
  stcRink({ slug: 'talahi', name: 'Talahi Rink', address: '1321 University Dr SE', type: 'hockey' }),
];

// ── Batch 3 (read 2026-11-23): Woodbury, Maple Grove, Brooklyn Park, Burnsville
// and Minnetonka, each from the city's own rink page. Plymouth's rink page has
// emptied its site list for the off-season and is in PARTIAL instead.

const WOODBURY = {
  name: 'City of Woodbury Parks and Recreation — Outdoor Public Skating and Warming Houses',
  url: 'https://www.woodburymn.gov/734/Outdoor-Public-Skating-and-Warming-Houses',
  retrieved: READ_1123,
};
const WOODBURY_FSC = {
  name: 'City of Woodbury — Fairview Sports Center Outdoor Rink',
  url: 'https://www.woodburymn.gov/934/Outdoor-Rink',
  retrieved: READ_1123,
};

const WB_HOURS =
  'Open the end of December through the end of February. Push-button lights 4:30–10 pm (each press lasts an hour). Warming houses closed Dec. 24–25. Weather line 651-714-3569.';
const WB_NOTE =
  'Warming houses are watched by a roaming supervisor, not staffed full time. Portable toilets on site. No organized practices or games without a city permit. The city page still showed last season’s closure notice when read.';

function wbRink({ slug, name, address, pleasure, warming, hours, notes = WB_NOTE }) {
  return {
    id: `us-mn-woodbury-${slug}`,
    name,
    address,
    city: 'Woodbury',
    q: `${address}, Woodbury, MN`,
    kind: 'unknown',
    sheets: pleasure ? 2 : 1,
    boards: 'full',
    lights: true,
    ...(warming === undefined ? {} : { warming_house: warming }),
    cost: 'unknown',
    hours_note: hours ? `${hours} ${WB_HOURS}` : WB_HOURS,
    maintainer: 'city',
    phone: '651-714-3569',
    notes: `${pleasure ? 'A hockey rink and a pleasure rink.' : 'A hockey rink only; no pleasure rink.'} ${notes}`,
    url: WOODBURY.url,
    sources: [WOODBURY],
    status: 'seasonal',
  };
}

const woodbury = [
  wbRink({
    slug: 'colby-lake', name: 'Colby Lake Park Rinks', address: '9715 Valley Creek Road', pleasure: true,
    notes: `The warming house was marked temporarily closed for renovations on the page as read. ${WB_NOTE}`,
  }),
  wbRink({
    slug: 'kargel', name: 'Kargel Park Rinks', address: '9301 Tamarack Road', pleasure: true, warming: true,
    hours: 'Warming house Mon–Fri 4–9 pm, Sat–Sun 1–9 pm.',
  }),
  wbRink({ slug: 'ojibway', name: 'Ojibway Park Hockey Rink', address: '2695 Ojibway Drive', pleasure: false, warming: false }),
  wbRink({
    slug: 'shawnee', name: 'Shawnee Park Rinks', address: '6515 Scheel Drive', pleasure: true, warming: true,
    hours: 'Warming house Mon–Fri 4–9 pm, Sat–Sun 1–9 pm.',
  }),
  {
    id: 'us-mn-woodbury-fairview-sports-center',
    name: 'Fairview Sports Center Outdoor Rink',
    address: '4125 Radio Drive',
    city: 'Woodbury',
    q: '4125 Radio Drive, Woodbury, MN',
    kind: 'unknown',
    sheets: 1,
    boards: 'unknown',
    skate_rental: true,
    cost: 'free',
    cost_note: 'Drop-in skating at no charge. Skate rental and sharpening $7 a pair.',
    hours_note:
      'Sun–Thu 9 am–4:30 pm, Fri–Sat 9 am–9 pm. Unavailable during private events and maintenance. Opens as conditions allow.',
    maintainer: 'city',
    phone: '651-714-3740',
    notes: 'A pleasure rink at the city sports center. No hockey sticks or pucks during open skating.',
    url: WOODBURY_FSC.url,
    sources: [WOODBURY_FSC, WOODBURY],
    status: 'seasonal',
  },
];

const MAPLEGROVE = {
  name: 'City of Maple Grove — Outdoor skating rinks',
  url: 'https://www.maplegrovemn.gov/569/Outdoor-skating-rinks',
  retrieved: READ_1123,
};
const MG_CENTRAL = {
  name: 'City of Maple Grove — Central Park',
  url: 'https://www.maplegrovemn.gov/505/Central-Park',
  retrieved: READ_1123,
};

const MG_HOURS =
  'Open during park hours, 6 am–11 pm. Lights on daily 4:30–8:30 pm where fitted. Rink supervisors rotate between sites Mon–Fri 4–8:30 pm, weekends, holidays and non-school days noon–8:30 pm. Closed at −10°F or wind chill −20. Weather line 763-494-5959.';

function mgRink({ slug, name, address, lights = true }) {
  return {
    id: `us-mn-maple-grove-${slug}`,
    name,
    address,
    city: 'Maple Grove',
    q: `${address}, Maple Grove, MN`,
    kind: 'unknown',
    sheets: 2,
    boards: 'full',
    lights,
    restrooms: true,
    cost: 'unknown',
    hours_note: MG_HOURS,
    maintainer: 'city',
    phone: '763-494-6516',
    notes: `Hockey and pleasure rinks with a shelter${lights ? ' and lights' : ', no lights'}, per the city list. Benches and restrooms at each site. Ice rental available outside business hours. The city page still read "closed for the season" from last winter.`,
    url: MAPLEGROVE.url,
    sources: [MAPLEGROVE],
    status: 'seasonal',
  };
}

const mapleGrove = [
  mgRink({ slug: 'boundary-creek', name: 'Boundary Creek Park Rinks', address: '10122 104th Ave N' }),
  mgRink({ slug: 'cedar-island', name: 'Cedar Island Elementary Rinks', address: '6701 East Fish Lake Rd' }),
  mgRink({ slug: 'gleason-fields', name: 'Gleason Fields Rinks', address: '18815 67th Ave N' }),
  mgRink({ slug: 'kerber', name: 'Kerber Park Rinks', address: '9095 Elm Creek Blvd' }),
  mgRink({ slug: 'maple-grove-middle', name: 'Maple Grove Middle School Rinks', address: '7000 Hemlock Ln' }),
  mgRink({ slug: 'weaver-lake', name: 'Weaver Lake Park Rinks', address: '8401 Maple Grove Parkway' }),
  mgRink({ slug: 'thoresen', name: 'Thoresen Special Use Park Rinks', address: '6259 Eagle Lake Dr', lights: false }),
  {
    id: 'us-mn-maple-grove-central-park-loop',
    name: 'Central Park Skate Loop',
    address: '12000 Central Park Way',
    city: 'Maple Grove',
    q: '12000 Central Park Way, Maple Grove, MN',
    kind: 'refrigerated',
    sheets: 1,
    boards: 'unknown',
    pickup: false,
    warming_house: true,
    skate_rental: true,
    cost: 'unknown',
    cost_note: 'No reservations needed. Skate rental $9 a pair; sharpening $9 a pair.',
    season: { opens: '11-27' },
    hours_note:
      'Open daily 10 am–9 pm, resurfaced about every two hours. Phenow Pavilion warming house Mon–Fri 4–9 pm; weekends and District 279 non-school days 10 am–9 pm. Closed Thanksgiving and Christmas; Christmas Eve 10 am–noon. Closed at −10°F or wind chill −20. Opening Nov. 27, 2026 after warm weather pushed it back from Nov. 20.',
    maintainer: 'city',
    phone: '763-494-6474',
    notes: 'An 810-ft, 20-ft-wide refrigerated skating trail for leisure skating. No hockey sticks or pucks. PVC skating aids allowed and rentable.',
    url: MG_CENTRAL.url,
    sources: [MG_CENTRAL],
    status: 'seasonal',
  },
];

const BROOKLYNPARK = {
  name: 'City of Brooklyn Park — Outdoor Skating Rinks',
  url: 'https://www.brooklynpark.org/parks/outdoor-skating-rinks/',
  retrieved: READ_1123,
};

const BP_HOURS =
  'Typically late December through Presidents’ Day weekend, weather permitting. Lit rinks 4:45–10 pm. Closed at −10°F at opening or −30 with wind chill, and not opened after 5+ inches of snow until plowed.';

function bpRink({ slug, park, hockey, warming, lights }) {
  return {
    id: `us-mn-brooklyn-park-${slug}`,
    name: `${park} Park ${hockey ? 'Rinks' : 'Pleasure Rink'}`,
    city: 'Brooklyn Park',
    q: `${park} Park, Brooklyn Park, Minnesota`,
    kind: 'unknown',
    sheets: hockey ? 2 : 1,
    boards: hockey ? 'full' : 'unknown',
    ...(lights ? { lights: true } : {}),
    ...(warming ? { warming_house: true } : {}),
    cost: 'unknown',
    hours_note: lights ? `${BP_HOURS} Push-button lights stay on until 10 pm.` : BP_HOURS,
    maintainer: 'city',
    phone: '763-493-8333',
    notes: `${hockey ? 'One boarded hockey rink and a pleasure rink.' : 'A pleasure rink.'} No hockey in pleasure areas. Not every rink is staffed.`,
    url: BROOKLYNPARK.url,
    sources: [BROOKLYNPARK],
    status: 'seasonal',
  };
}

const brooklynPark = [
  bpRink({ slug: 'brookdale', park: 'Brookdale', hockey: true, warming: true }),
  bpRink({ slug: 'central', park: 'Central', hockey: true, warming: true }),
  bpRink({ slug: 'norwood', park: 'Norwood', hockey: true, warming: true, lights: true }),
  bpRink({ slug: 'willowstone', park: 'Willowstone', hockey: true, warming: true, lights: true }),
  bpRink({ slug: 'college', park: 'College' }),
  bpRink({ slug: 'edinbrook', park: 'Edinbrook' }),
  bpRink({ slug: 'jewell', park: 'Jewell', warming: true }),
  bpRink({ slug: 'monroe', park: 'Monroe', warming: true }),
];

const BURNSVILLE = {
  name: 'City of Burnsville Parks & Recreation — Outdoor Ice Rinks',
  url: 'https://burnsvillemn.gov/455/Outdoor-Ice-Rinks',
  retrieved: READ_1123,
};

const BV_STAFF = {
  full: 'Staffed evenings and weekends: Mon–Fri 4–9 pm, Sat–Sun noon–9 pm; also MLK Day and Presidents Day noon–9 pm.',
  weekend: 'Staffed weekends only (Sat–Sun noon–9 pm). On weeknights the warming house is closed and push-button lights are available.',
  none: 'Unstaffed. Push-button lights take about 10 minutes to come on and stay on until 9 pm.',
};

function bvRink({ slug, name, address, facility, staff, boards = 'unknown' }) {
  const source = {
    name: `City of Burnsville — ${name.replace(/ Rink$/, '')}`,
    url: `https://burnsvillemn.gov/Facilities/Facility/Details/${facility}`,
    retrieved: READ_1123,
  };
  return {
    id: `us-mn-burnsville-${slug}`,
    name,
    address,
    city: 'Burnsville',
    q: `${address}, Burnsville, MN`,
    kind: 'unknown',
    sheets: 1,
    boards,
    ...(staff === 'full' ? {} : { lights: true }),
    warming_house: true,
    cost: 'unknown',
    hours_note: `${BV_STAFF[staff]} Staffed rinks close on weekends after an inch of snow. Weather hotline 952-895-4505.`,
    maintainer: 'city',
    phone: '952-895-4514',
    notes:
      'Wednesday nights are open-hockey nights; no hockey or broomball games otherwise unless posted. The city page still carried last season’s closure notice when read; the park page lists an outdoor skating rink and a warming house. Number of sheets not stated.',
    url: BURNSVILLE.url,
    sources: [BURNSVILLE, source],
    status: 'seasonal',
  };
}

const burnsville = [
  bvRink({ slug: 'neill', name: 'Neill Park Rink', address: '13501 Upton Avenue', facility: 'Neill-Park-59', staff: 'full' }),
  bvRink({ slug: 'north-river-hills', name: 'North River Hills Park Rink', address: '11501 19th Avenue', facility: 'North-River-Hills-Park-32', staff: 'full' }),
  bvRink({ slug: 'paha-sapa', name: 'Paha Sapa Park Rink', address: '15016 Chicago Avenue South', facility: 'Paha-Sapa-Park-36', staff: 'full', boards: 'full' }),
  bvRink({ slug: 'northview', name: 'Northview Park Rink', address: '14831 Deerwood Drive', facility: 'Northview-Park-33', staff: 'weekend' }),
  bvRink({ slug: 'red-oak', name: 'Red Oak Park Rink', address: '12100 River Hills Drive', facility: 'Red-Oak-Park-38', staff: 'weekend' }),
  bvRink({ slug: 'timberland', name: 'Timberland Knolls Rink', address: '205 Harold Drive', facility: 'Timberland-Knolls-49', staff: 'weekend' }),
  bvRink({ slug: 'terrace-oaks-east', name: 'Terrace Oaks East Rink', address: '12650 Parc Drive', facility: 'Terrace-Oaks-East-47', staff: 'weekend' }),
  bvRink({ slug: 'vista-view', name: 'Vista View Park Rink', address: '1501 Circle Lane', facility: 'Vista-View-53', staff: 'weekend' }),
  bvRink({ slug: 'highland-forest', name: 'Highland Forest Park Rink', address: '12920 Upton Avenue', facility: 'Highland-Forest-Park-19', staff: 'none' }),
  bvRink({ slug: 'knob-hill', name: 'Knob Hill Park Rink', address: '1317 Knob Hill Lane', facility: 'Knob-Hill-Park-25', staff: 'none' }),
  bvRink({ slug: 'south-river-hills', name: 'South River Hills Park Rink', address: '11514 River Hills Drive', facility: 'South-River-Hills-Park-42', staff: 'none' }),
];

const MINNETONKA = {
  name: 'City of Minnetonka — Outdoor Ice Rinks',
  url: 'https://www.minnetonkamn.gov/our-city/recreation-facilities-and-amenities/outdoor-ice-rinks',
  retrieved: READ_1123,
};

const MTKA_HOURS =
  'Sun noon–7 pm, Mon–Fri 4:30–9 pm, Sat noon–9 pm. Winter break (Dec. 26–Jan. 2) weekdays noon–9 pm; Dec. 24 and 31 noon–5 pm; closed Dec. 25 and Jan. 1; MLK Day and Presidents Day noon–9 pm. Closed below −10°F or wind chill −25. Weather hotline 952-939-8355.';

function mtkaRink(slug, name, address) {
  return {
    id: `us-mn-minnetonka-${slug}`,
    name,
    address,
    city: 'Minnetonka',
    q: `${address}, Minnetonka, MN`,
    kind: 'unknown',
    sheets: 1,
    boards: 'unknown',
    warming_house: true,
    cost: 'unknown',
    season: { opens: '12-19' },
    hours_note: `2026-27 season opens Dec. 19, weather permitting. ${MTKA_HOURS}`,
    maintainer: 'city',
    phone: '952-939-8203',
    notes: 'A city skating rink with a warming house. The page does not say which sites have hockey rinks or how many sheets.',
    url: MINNETONKA.url,
    sources: [MINNETONKA],
    status: 'seasonal',
  };
}

const minnetonka = [
  mtkaRink('boulder-creek', 'Boulder Creek Park Rink', '5948 Stoneybrook Road'),
  mtkaRink('covington', 'Covington Park Rink', '18920 Manchester St.'),
  mtkaRink('gro-tonka', 'Gro Tonka Park Rink', '17003 Prospect Place'),
  mtkaRink('mckenzie', 'McKenzie Park Rink', '14950 McKenzie Blvd.'),
  mtkaRink('meadow', 'Meadow Park Rink', '2725 Oakland Road'),
  mtkaRink('spring-hill', 'Spring Hill Park Rink', '16714 Seymour Drive'),
  mtkaRink('gatewood', 'Gatewood Elementary Rink', '14900 Gatewood Drive'),
  mtkaRink('glen-lake', 'Glen Lake Elementary Rink', '4801 Woodridge Road'),
];

// ---- Batch 4 (read 2026-11-23): Hopkins, Roseville, White Bear Lake, Moorhead, Hibbing.

const HOPKINS = {
  name: 'City of Hopkins — Ice Skating Rinks',
  url: 'https://www.hopkinsmn.com/400/Ice-Skating-Rinks',
  retrieved: READ_1123,
};

// Hopkins and Minnetonka run their rinks jointly; the Minnetonka page lists the
// six Hopkins sites with the shared 2026-27 opening date and hours. The Hopkins
// page itself still says "closed for the season" and gives no hours.
function hopkinsRink(slug, park, address, hockey) {
  return {
    id: `us-mn-hopkins-${slug}`,
    name: `${park} Park ${hockey ? 'Rinks' : 'Skating Rink'}`,
    address,
    city: 'Hopkins',
    q: `${address}, Hopkins, MN`,
    kind: 'unknown',
    sheets: hockey ? 2 : 1,
    boards: hockey ? 'full' : 'unknown',
    warming_house: true,
    cost: 'unknown',
    season: { opens: '12-19' },
    hours_note: `Joint Hopkins–Minnetonka program: 2026-27 season opens Dec. 19, weather permitting. ${MTKA_HOURS}`,
    maintainer: 'city',
    phone: '952-548-6379',
    notes: hockey
      ? 'An open skating rink and a hockey rink, with a warming house.'
      : 'An open skating rink with a warming house; the city lists no hockey rink here.',
    url: HOPKINS.url,
    sources: [HOPKINS, MINNETONKA],
    status: 'seasonal',
  };
}

const hopkins = [
  hopkinsRink('burnes', 'Burnes', '301 2nd Street North', false),
  hopkinsRink('central', 'Central', '11000 Excelsior Boulevard', true),
  hopkinsRink('harley-hopkins', 'Harley Hopkins', '108 Jackson Avenue South', true),
  hopkinsRink('interlachen', 'Interlachen', '230 Homedale Road', true),
  hopkinsRink('oakes', 'Oakes', '900 Lake Street Northeast', false),
  hopkinsRink('valley', 'Valley', '700 8th Street South', true),
];

const ROSEVILLE_RINKS = {
  name: 'City of Roseville — Neighborhood Ice Rinks',
  url: 'https://www.cityofroseville.com/1433/Neighborhood-Ice-Rinks',
  retrieved: READ_1123,
};
const ROSEVILLE_OVAL = {
  name: 'City of Roseville — John Rose MN OVAL',
  url: 'https://www.cityofroseville.com/3560/John-Rose-MN-OVAL',
  retrieved: READ_1123,
};
const ROSEVILLE_PR = {
  name: 'City of Roseville — Parks & Recreation (OVAL opening notice)',
  url: 'https://www.cityofroseville.com/3762/Parks-Recreation',
  retrieved: READ_1123,
};

function rvRink({ slug, park, address, weekdays, hockeyLabel = 'hockey rink' }) {
  return {
    id: `us-mn-roseville-${slug}`,
    name: `${park} Park Rinks`,
    address,
    city: 'Roseville',
    q: `${address}, Roseville, MN`,
    kind: 'unknown',
    sheets: 2,
    boards: 'full',
    lights: true,
    warming_house: true,
    cost: 'unknown',
    hours_note: `Warming house, as posted for last season (the page still carries the Feb. 13 closure): holidays Dec. 20–Jan. 4 noon–8 pm (noon–4 pm Dec. 31; closed Dec. 24, 25 and Jan. 1); then ${weekdays}, Sat noon–8 pm, Sun 1–7 pm. Closed in blizzard warnings, at −15°F or wind chill −25.`,
    maintainer: 'city',
    phone: '651-792-7006',
    notes: `A ${hockeyLabel} and a pleasure rink with a warming house. User-operated push-button rink lights.`,
    url: ROSEVILLE_RINKS.url,
    sources: [ROSEVILLE_RINKS],
    status: 'seasonal',
  };
}

const roseville = [
  {
    id: 'us-mn-roseville-john-rose-oval',
    name: 'John Rose MN OVAL',
    address: '2661 Civic Center Drive',
    city: 'Roseville',
    q: '2661 Civic Center Drive, Roseville, MN',
    kind: 'refrigerated',
    sheets: 1,
    boards: 'unknown',
    skate_rental: true,
    cost: 'fee',
    cost_note: 'Public skating $9; 10-session punch card $70; skate rental $5; sharpening $6.',
    season: { opens: '11-14' },
    hours_note: 'Refrigerated ice November to March. Opens for 2026-27 at 7:30 pm Nov. 14. Weather hotline 651-792-7191.',
    maintainer: 'city',
    phone: '651-792-7007',
    notes: '110,000 square feet of refrigerated outdoor ice at the Roseville Skating Center.',
    url: ROSEVILLE_OVAL.url,
    sources: [ROSEVILLE_OVAL, ROSEVILLE_PR],
    status: 'seasonal',
  },
  rvRink({ slug: 'acorn', park: 'Acorn', address: '286 West County Road C', weekdays: 'Mon, Wed, Fri 4:30–8:30 pm' }),
  rvRink({ slug: 'autumn-grove', park: 'Autumn Grove', address: '1395 Lydia Avenue West', weekdays: 'Mon, Thu, Fri 4:30–8:30 pm' }),
  rvRink({ slug: 'lexington', park: 'Lexington', address: '2131 Lexington Avenue North', weekdays: 'Mon, Tue, Thu, Fri 4:30–8:30 pm', hockeyLabel: 'hockey/broomball rink' }),
  rvRink({ slug: 'sandcastle', park: 'Sandcastle', address: '3060 Patton Road', weekdays: 'Mon, Tue, Fri 4:30–8:30 pm' }),
  rvRink({ slug: 'villa', park: 'Villa', address: '2055 Cohansey Boulevard', weekdays: 'Tue, Wed, Fri 4:30–8:30 pm' }),
];

const ISD624 = {
  name: 'White Bear Lake Area Schools Community Services — Outdoor Ice Information',
  url: 'https://communityed.isd624.org/facility-use/outdoor-ice-information',
  retrieved: READ_1123,
};

const whiteBearLake = [
  {
    id: 'us-mn-white-bear-lake-mariner',
    name: 'Mariner Middle School Rink',
    address: '551 McKnight Road',
    city: 'White Bear Lake',
    q: '551 McKnight Road, White Bear Lake, MN',
    kind: 'unknown',
    sheets: 1,
    boards: 'unknown',
    warming_house: true,
    cost: 'unknown',
    hours_note: 'Mon–Fri 5–8 pm, Sat–Sun noon–6 pm, non-school days noon–8 pm. Closed at wind chill −15 or colder.',
    maintainer: 'district',
    notes: 'A school-district rink with a warming house. The district page gives 551 McKnight Road; the school itself geocodes at 3551 McKnight Road North.',
    url: ISD624.url,
    sources: [ISD624],
    status: 'seasonal',
  },
];

const MOORHEAD = {
  name: 'City of Moorhead Parks & Rec — Winter Activities',
  url: 'https://www.moorheadmn.gov/parks-rec/winter-activities/',
  retrieved: READ_1123,
};

const MHD_HOURS =
  'Mon–Fri 4–8 pm, Sat–Sun 1–8 pm; Dec. 23–31, Jan. 18 and Feb. 15 1–8 pm; closed Dec. 24, 25 and Jan. 1. Closed at −10°F, wind chill −30, or unsafe ice.';

function mhdRink({ slug, park, q, warming = false, lights, hockey = false, note }) {
  return {
    id: `us-mn-moorhead-${slug}`,
    name: `${park} Rink${hockey ? 's' : ''}`,
    city: 'Moorhead',
    q: q ?? `${park}, Moorhead, Minnesota`,
    kind: 'unknown',
    sheets: hockey ? 2 : 1,
    boards: hockey ? 'full' : 'unknown',
    ...(lights ? { lights: true } : {}),
    ...(warming ? { warming_house: true } : {}),
    cost: 'unknown',
    hours_note: `2026-27 rink${warming ? ' and warming house' : ''} hours: ${MHD_HOURS}`,
    maintainer: 'city',
    phone: '218-299-5340',
    notes: note,
    url: MOORHEAD.url,
    sources: [MOORHEAD],
    status: 'seasonal',
  };
}

const MHD_WH = 'An outdoor rink with a warming house and lights. The city does not say which are hockey rinks.';
const moorhead = [
  mhdRink({ slug: 'hansmann', park: 'Hansmann Park', warming: true, lights: true, note: MHD_WH }),
  mhdRink({ slug: 'lamb', park: 'Lamb Park', warming: true, lights: true, note: MHD_WH }),
  mhdRink({ slug: 'morningside', park: 'Morningside Park', warming: true, lights: true, note: MHD_WH }),
  mhdRink({ slug: 'ridgewood', park: 'Ridgewood Park', warming: true, lights: true, note: MHD_WH }),
  mhdRink({ slug: 'riverview-estates', park: 'Riverview Estates Park', warming: true, lights: true, note: MHD_WH }),
  mhdRink({ slug: 'village-green', park: 'Village Green Park', q: '2601 Village Green Boulevard, Moorhead, MN', warming: true, lights: true, note: MHD_WH }),
  mhdRink({ slug: 'south', park: 'South Park', warming: true, lights: true, note: MHD_WH }),
  mhdRink({ slug: 'alm', park: 'Alm Park', lights: true, note: 'A lighted general skating rink; no warming house listed.' }),
  mhdRink({ slug: 'voll', park: 'Voll Park', note: 'A general skating rink; no warming house listed.' }),
  mhdRink({ slug: 'stonemill', park: 'Trails at Stonemill Park', lights: true, hockey: true, note: 'A lighted general rink and a hockey rink; no warming house listed.' }),
  mhdRink({ slug: 'davy-memorial', park: 'Davy Memorial Park', q: 'W.H. Davy Memorial Park, Moorhead, Minnesota', note: 'A general skating rink. The cabin is used as a warming house for events only.' }),
];

const HIBBING = {
  name: 'City of Hibbing Parks & Recreation — Winter',
  url: 'https://hibbingmn.gov/472/Winter',
  retrieved: READ_1123,
};
const HIBBING_GREENHAVEN = {
  name: 'City of Hibbing — Greenhaven Playground facility page',
  url: 'https://hibbingmn.gov/Facilities/Facility/Details/Greenhaven-Playground-8',
  retrieved: READ_1123,
};

function hibRink({ slug, name, address, q, sheets = 1, boards = 'unknown', warming, note, sources = [HIBBING] }) {
  return {
    id: `us-mn-hibbing-${slug}`,
    name,
    address,
    city: 'Hibbing',
    q: q ?? `${address}, Hibbing, MN`,
    kind: 'unknown',
    sheets,
    boards,
    ...(warming === undefined ? {} : { warming_house: warming }),
    cost: 'free',
    hours_note: 'Maintained and open to the public November–March.',
    maintainer: 'city',
    notes: note,
    url: HIBBING.url,
    sources,
    status: 'seasonal',
  };
}

const hibbing = [
  hibRink({
    slug: 'greenhaven',
    name: 'Greenhaven Rinks',
    address: '625 E 37th St',
    sheets: 3,
    boards: 'full',
    warming: true,
    note: 'Two hockey rinks and an open skating area. Warming shack Mon–Fri 3–9 pm, Sat–Sun noon–9 pm; concessions.',
    sources: [HIBBING, HIBBING_GREENHAVEN],
  }),
  hibRink({
    slug: 'bryan-lake',
    name: 'Bryan Lake (Jefferson) Rink',
    address: '19th Ave E & 28th St',
    q: '19th Avenue East & 28th Street, Hibbing, MN',
    note: 'A small staffed building for putting on skates; no concessions.',
  }),
  hibRink({
    slug: 'brooklyn',
    name: 'Brooklyn Rink',
    address: '14th Ave E & 16th St',
    q: '14th Avenue East & 16th Street, Hibbing, MN',
    warming: false,
    note: 'No building access or concessions at this site.',
  }),
];

// Batch 5 (read 2026-11-23): Mankato, Winona and Stillwater from each city's
// own parks page, and Eveleth's one rink, parked because the city gives no
// address. Bemidji's rink page is a 404 and Grand Rapids publishes no list;
// both are in PARTIAL in scripts/places.mjs.
const MANKATO = {
  name: 'City of Mankato — Parks, Trails, and Recreation (Ice Rinks)',
  url: 'https://www.mankatomn.gov/about-mankato/parks-trails-and-recreation',
  retrieved: READ_1123,
};

function mkoRink(slug, park, address) {
  return {
    id: `us-mn-mankato-${slug}`,
    name: `${park} Ice Rink`,
    address,
    city: 'Mankato',
    q: `${address}, Mankato, MN`,
    kind: 'unknown',
    sheets: 1,
    boards: 'unknown',
    cost: 'unknown',
    hours_note:
      'The city aims to open the rinks by area schools’ winter break; it needs about two weeks of temperatures around zero to build six inches of base ice first.',
    maintainer: 'city',
    phone: '507-387-8600',
    notes: 'One of four public winter ice rinks in city parks. The city page gives no sheet count, boards or hours.',
    url: MANKATO.url,
    sources: [MANKATO],
    status: 'seasonal',
  };
}

const mankato = [
  mkoRink('alexander', 'Alexander Park', '900 East Main Street'),
  mkoRink('dotson', 'Dotson Park', '101 Oak Knoll Boulevard'),
  mkoRink('thomas', 'Thomas Park', '100 Thomas Park Court'),
  mkoRink('stoltzman', 'Stoltzman Park', '521 West Pleasant Street'),
];

const WINONA = {
  name: 'City of Winona Parks & Recreation — Outdoor Recreation (Ice Rinks)',
  url: 'https://www.winonamn.gov/780/Outdoor-Recreation',
  retrieved: READ_1123,
};
const WIN_HOURS = 'Most city rinks are lit dusk to 9:30 pm and are not staffed.';
const WIN_UNDATED =
  'The city page is undated; it says the city "intends to maintain ten sheets of ice at seven locations this winter".';

function winRink({ slug, name, address, sheets = 1, boards = 'unknown', nets, lights, cost = 'free', extra = {}, notes, hours = WIN_HOURS }) {
  return {
    id: `us-mn-winona-${slug}`,
    name,
    address,
    city: 'Winona',
    q: `${address}, Winona, MN`,
    kind: 'unknown',
    sheets,
    boards,
    ...(nets ? { nets: true } : {}),
    ...(lights ? { lights: true } : {}),
    cost,
    hours_note: hours,
    maintainer: 'city',
    phone: '507-457-8234',
    notes: `${notes} ${WIN_UNDATED}`,
    url: WINONA.url,
    sources: [WINONA],
    status: 'seasonal',
    ...extra,
  };
}

const winona = [
  winRink({
    slug: 'bud-king-outdoor',
    name: 'Bud King Ice Arena — outdoor sheet',
    address: '670 East Front Street',
    cost: 'fee',
    extra: {
      kind: 'refrigerated',
      skate_rental: true,
      cost_note: 'Public skate and hockey $3; skate rental $2; sharpening $5/$10/$25.',
    },
    hours: 'Scheduled by the Winona Area Youth Hockey Association; see the calendar at winonahockey.com.',
    notes:
      'The arena has indoor and outdoor sheets of refrigerated ice with resurfacing; this record is the outdoor sheet. Maintained by the city, programmed by the youth hockey association.',
  }),
  winRink({
    slug: 'lake-lodge',
    name: 'Lake Lodge Rinks',
    address: '113 Lake Park Drive',
    sheets: 3,
    extra: { skate_rental: true },
    notes: 'Three rinks: open skating, hockey and broomball. Skates, snowshoes and hockey and broomball sticks for rent at the lodge.',
  }),
  winRink({ slug: 'tillman', name: 'Tillman Park Rink', address: '549 Kerry Drive', boards: 'full', nets: true, lights: true, notes: 'A neighborhood rink with hockey boards, goals and lights.' }),
  winRink({ slug: 'knopp-valley', name: 'Knopp Valley Park Rink', address: '300 Knopp Valley Drive', nets: true, notes: 'A plowed neighborhood rink with goals.' }),
  winRink({ slug: 'wincrest', name: 'Wincrest Park Rink', address: '1342 Woodpark Road', nets: true, notes: 'A large plowed neighborhood rink with goals.' }),
  winRink({
    slug: 'gilmore-valley',
    name: 'Gilmore Valley Park Rink',
    address: '175 Jay Bee Drive',
    boards: 'full',
    nets: true,
    lights: true,
    notes: 'A neighborhood rink with hockey boards, ice resurfacing, goals and lights.',
  }),
  winRink({ slug: 'valley-oaks', name: 'Valley Oaks Park Rink', address: '260 Valley Oaks Drive', boards: 'full', nets: true, lights: true, notes: 'A neighborhood rink with newly donated hockey boards, goals and lights.' }),
];

const STILLWATER = {
  name: 'City of Stillwater — Parks (Skating Rinks)',
  url: 'https://www.stillwatermn.gov/216/Parks',
  retrieved: READ_1123,
};

function swRink({ slug, name, q, kind = 'unknown', notes }) {
  return {
    id: `us-mn-stillwater-${slug}`,
    name,
    city: 'Stillwater',
    q,
    kind,
    sheets: 1,
    boards: 'unknown',
    cost: 'unknown',
    maintainer: 'city',
    phone: '651-430-8800',
    notes:
      notes ??
      'One of the city’s outdoor winter skating rinks. The city page names the location only: no address, hours, boards or price.',
    url: STILLWATER.url,
    sources: [STILLWATER],
    status: 'seasonal',
  };
}

const stillwater = [
  swRink({ slug: 'bergmann', name: 'Bergmann Park Rink', q: 'Bergmann Park, Stillwater, Minnesota' }),
  swRink({
    slug: 'lily-lake',
    name: 'Lily Lake Park Rink',
    q: 'Lily Lake Park, Stillwater, Minnesota',
    kind: 'lake',
    notes: 'An outdoor rink on Lily Lake itself, per the city. The page gives no hours, boards or price, and lake ice needs its own safety check.',
  }),
  swRink({ slug: 'northland', name: 'Northland Park Rink', q: 'Northland Park, Stillwater, Minnesota' }),
  swRink({ slug: 'old-athletic-field', name: 'Old Athletic Field Rink', q: 'Old Athletic Field, Stillwater, Minnesota' }),
  swRink({
    slug: 'st-croix-rec-center',
    name: 'St. Croix Rec Center Outdoor Rink',
    q: '1675 Market Drive, Stillwater, MN',
    notes:
      'An outdoor rink at the St. Croix Valley Rec Center (1675 Market Dr., the address the same page gives the Rec Center). The page gives no hours, boards or price; the indoor arena sheets are not this record.',
  }),
];

const EVELETH = {
  name: 'City of Eveleth Parks and Recreation — Northside Skating Shack',
  url: 'https://eveleth.gov/index.asp?SEC=12B905C1-1100-4ECA-8CE3-E5B02871E130&DE=5AC0FE8A-EB2D-48C0-A450-17FAABAADCA0',
  retrieved: READ_1123,
};

const eveleth = [
  {
    id: 'us-mn-eveleth-northside',
    name: 'Northside Skating Rink',
    city: 'Eveleth',
    q: 'Northside Skating Rink, Eveleth, Minnesota',
    kind: 'unknown',
    sheets: 1,
    boards: 'unknown',
    cost: 'unknown',
    hours_note: 'Mon–Fri 4–9 pm, Sat–Sun noon–8 pm; subject to change with weather and use of the rinks.',
    maintainer: 'city',
    phone: '218-744-7444',
    notes: 'A city rink with a skating shack. The page says "rinks" but gives no count, address or price.',
    url: EVELETH.url,
    sources: [EVELETH],
    status: 'seasonal',
  },
];

// Batch 6 (read 2026-11-23): Shoreview, Apple Valley, Blaine and Richfield
// from each city's own rink page. Richfield's rink page links to a facility
// list that loads dynamically, so its rinks come from the Park Amenities page.
const SHOREVIEW = {
  name: 'City of Shoreview — Outdoor skating rinks',
  url: 'https://www.shoreviewmn.gov/Parks-rec/Parks/Outdoor-skating-rinks',
  retrieved: READ_1123,
};
const SHV_HOURS =
  'Warming houses Mon–Fri 4:30–8:30 pm, Sat–Sun and District 621 school-out days noon–8:30 pm; closed Christmas Eve and Day. The city says rinks open Dec. 20 – Feb. 22, weather permitting (the page still carries last season’s Feb. 17 closure notice). Weather hotline 651-490-4765.';

function shvRink({ slug, park, address, hockey = true }) {
  return {
    id: `us-mn-shoreview-${slug}`,
    name: `${park} Rink${hockey ? 's' : ''}`,
    address,
    city: 'Shoreview',
    q: `${address}, Shoreview, MN`,
    kind: 'unknown',
    sheets: hockey ? 2 : 1,
    boards: hockey ? 'full' : 'unknown',
    lights: true,
    warming_house: true,
    cost: 'unknown',
    hours_note: SHV_HOURS,
    maintainer: 'city',
    notes: hockey
      ? 'A lighted hockey rink and a general skating rink with a staffed warming house.'
      : 'A lighted rink for open skating only, no hockey, with a staffed warming house.',
    url: SHOREVIEW.url,
    sources: [SHOREVIEW],
    status: 'seasonal',
  };
}

const shoreview = [
  shvRink({ slug: 'bucher', park: 'Bucher Park', address: '5900 Mackubin Street' }),
  shvRink({ slug: 'mccullough', park: 'McCullough Park', address: '915 County Road I' }),
  shvRink({ slug: 'shamrock', park: 'Shamrock Park', address: '5623 Snelling Avenue' }),
  shvRink({ slug: 'shoreview-commons', park: 'Shoreview Commons', address: '4580 Victoria Street North', hockey: false }),
  shvRink({ slug: 'sitzer', park: 'Sitzer Park', address: '4344 Hodgson Road' }),
  shvRink({ slug: 'wilson', park: 'Wilson Park', address: '815 County Road F' }),
  shvRink({ slug: 'bobby-theisen', park: 'Bobby Theisen Park', address: '3575 Vivian Avenue' }),
];

const APPLE_VALLEY = {
  name: 'City of Apple Valley — Outdoor Rinks',
  url: 'https://www.applevalleymn.gov/1228/Outdoor-Rinks',
  retrieved: READ_1123,
};

function avRink({ slug, park, address, warming, lights, hockey }) {
  return {
    id: `us-mn-apple-valley-${slug}`,
    name: `${park} Rinks`,
    address,
    city: 'Apple Valley',
    q: `${address}, Apple Valley, MN`,
    kind: 'unknown',
    sheets: hockey + 1,
    boards: 'full',
    ...(lights ? { lights: true } : {}),
    warming_house: warming,
    cost: 'unknown',
    hours_note: warming
      ? 'Rinks and warming houses open as ice-making conditions allow. Last season’s warming house hours were Mon–Fri 4–9 pm, Sat 10:30 am–9 pm, Sun noon–9 pm; 2026-27 hours not yet posted. Weather hotline 952-953-2399, option 5.'
      : 'Open as ice-making conditions allow. Weather hotline 952-953-2399, option 5.',
    maintainer: 'city',
    notes: `${hockey === 2 ? 'Two hockey rinks' : 'A hockey rink'} and a pleasure rink${lights ? ', with user-activated lights' : ''}${warming ? ', and a warming house' : '; no warming house'}.`,
    url: APPLE_VALLEY.url,
    sources: [APPLE_VALLEY],
    status: 'seasonal',
  };
}

const appleValley = [
  avRink({ slug: 'johnny-cake-ridge', park: 'Johnny Cake Ridge Park', address: '14255 Johnny Cake Ridge Road', warming: true, lights: false, hockey: 2 }),
  avRink({ slug: 'galaxie', park: 'Galaxie Park', address: '13900 Galaxie Avenue', warming: true, lights: false, hockey: 1 }),
  avRink({ slug: 'apple-valley-east', park: 'Apple Valley East Park', address: '15335 Dodd Boulevard', warming: true, lights: true, hockey: 1 }),
  avRink({ slug: 'huntington', park: 'Huntington Park', address: '12960 Diamond Path', warming: false, lights: true, hockey: 1 }),
  avRink({ slug: 'hagemeister', park: 'Hagemeister Park', address: '13000 Johnny Cake Ridge Road', warming: false, lights: true, hockey: 1 }),
  avRink({ slug: 'valley-middle', park: 'Valley Middle Park', address: '900 Garden View Drive', warming: false, lights: true, hockey: 1 }),
  avRink({ slug: 'delaney', park: 'Delaney Park', address: '4745 147th Street West', warming: false, lights: true, hockey: 1 }),
];

const BLAINE = {
  name: 'City of Blaine Parks & Recreation — Ice Skating Rinks',
  url: 'https://www.blainemn.gov/429/Ice-Skating-Rinks',
  retrieved: READ_1123,
};
const BLN_SEASON = 'Typically open late December to mid-February, weather permitting.';
const BLN_WH_HOURS = `${BLN_SEASON} Warming house Mon–Fri 4–9 pm, Sat noon–9 pm, Sun noon–7 pm; closed Christmas Eve and Day; New Year’s Eve and Day noon–5 pm.`;

function blnRink({ slug, park, address, q, sheets = 1, hockey = true, lights, warming, hours, notes }) {
  return {
    id: `us-mn-blaine-${slug}`,
    name: `${park} Rink${sheets > 1 ? 's' : ''}`,
    address,
    city: 'Blaine',
    q: q ?? `${address}, Blaine, MN`,
    kind: 'unknown',
    sheets,
    boards: hockey ? 'full' : 'unknown',
    lights,
    warming_house: warming,
    cost: 'unknown',
    hours_note: hours,
    maintainer: 'city',
    phone: '763-785-6164',
    notes,
    url: BLAINE.url,
    sources: [BLAINE],
    status: 'seasonal',
  };
}

const BLN_WH = 'A lighted hockey/general rink with a staffed warming house. Scheduled hockey-association use and rentals take priority.';
const BLN_VAC = ' School vacation days noon–9 pm.';
const blaine = [
  blnRink({ slug: 'aurelia', park: 'Aurelia Park', address: '91st Avenue at Jefferson Street', q: 'Aurelia Park, Blaine, Minnesota', lights: true, warming: true, hours: BLN_WH_HOURS, notes: BLN_WH }),
  blnRink({
    slug: 'happy-acres',
    park: 'Happy Acres Park',
    address: '119th Avenue and 7th Street',
    q: 'Happy Acres Park, Blaine, Minnesota',
    sheets: 3,
    lights: true,
    warming: true,
    hours: BLN_WH_HOURS + BLN_VAC,
    notes: 'Three lighted hockey/general rinks with a staffed warming house. Scheduled hockey-association use and rentals take priority.',
  }),
  blnRink({ slug: 'lexington', park: 'Lexington Athletic Complex', address: '4286 121st Avenue', lights: true, warming: true, hours: BLN_WH_HOURS + BLN_VAC, notes: BLN_WH }),
  blnRink({ slug: 'ostmans', park: 'Ostmans Park', address: '130th Avenue and Buchanan Street', q: 'Ostmans Park, Blaine, Minnesota', lights: true, warming: true, hours: BLN_WH_HOURS, notes: BLN_WH }),
  blnRink({ slug: 'jim-peterson', park: 'Jim Peterson Athletic Complex', address: '12302 Cloud Drive', lights: true, warming: true, hours: BLN_WH_HOURS, notes: BLN_WH }),
  blnRink({ slug: 'quincy', park: 'Quincy Park', address: '10601 Quincy Boulevard', lights: true, warming: false, hours: BLN_SEASON, notes: 'A lighted hockey/general rink with no warming house or staff.' }),
  blnRink({ slug: 'carrara-east', park: 'Carrara East Park', address: '13129 Eldorado Street NE', hockey: false, lights: false, warming: false, hours: BLN_SEASON, notes: 'A general rink without lights or a warming house.' }),
  blnRink({ slug: 'xylite', park: 'Xylite Park', address: '9033 Xylite Street NE', hockey: false, lights: false, warming: false, hours: BLN_SEASON, notes: 'A general rink without lights or a warming house.' }),
];

const RICHFIELD = {
  name: 'City of Richfield — Park Amenities',
  url: 'https://www.richfieldmn.gov/631/Park-Amenities',
  retrieved: READ_1123,
};
const RICHFIELD_RINKS = {
  name: 'City of Richfield — Outdoor Ice Rinks / Warming Houses',
  url: 'https://www.richfieldmn.gov/622/Outdoor-Ice-Rinks-Warming-Houses',
  retrieved: READ_1123,
};
const RCH_HOURS =
  'Ice is built by city water trucks over about ten days once it is cold enough, and maintained Mon–Fri, weather permitting. The city page does not say which parks have warming houses or lights.';

function rchRink({ slug, park, address, hockey = 0 }) {
  return {
    id: `us-mn-richfield-${slug}`,
    name: `${park} Park Rink${hockey ? 's' : ''}`,
    address,
    city: 'Richfield',
    q: `${address}, Richfield, MN`,
    kind: 'unknown',
    sheets: hockey + 1,
    boards: hockey ? 'full' : 'unknown',
    cost: 'unknown',
    hours_note: RCH_HOURS,
    maintainer: 'city',
    notes: hockey
      ? `${hockey === 2 ? 'Two hockey rinks' : 'A hockey rink'} and a pleasure rink. Hockey and broomball are not allowed on the pleasure rink; rink reservations 612-861-9396.`
      : 'A pleasure rink; hockey and broomball are not allowed.',
    url: RICHFIELD_RINKS.url,
    sources: [RICHFIELD, RICHFIELD_RINKS],
    status: 'seasonal',
  };
}

const richfield = [
  rchRink({ slug: 'augsburg', park: 'Augsburg', address: '7145 Wentworth Avenue', hockey: 1 }),
  rchRink({ slug: 'christian', park: 'Christian', address: '6900 Bloomington Avenue', hockey: 1 }),
  rchRink({ slug: 'donaldson', park: 'Donaldson', address: '7434 Humboldt Avenue', hockey: 2 }),
  rchRink({ slug: 'fremont', park: 'Fremont', address: '7445 Fremont Avenue' }),
  rchRink({ slug: 'jefferson', park: 'Jefferson', address: '6700 Thomas Avenue' }),
  rchRink({ slug: 'madison', park: 'Madison', address: '6244 Knox Avenue' }),
  rchRink({ slug: 'taft', park: 'Taft', address: '1800 East 63rd Street', hockey: 1 }),
];

// Where the house number only got the street back (or nothing), ask for the
// park by name instead. A street midpoint on a long road is not a rink.
const BY_NAME = {
  'us-mn-woodbury-ojibway': 'Ojibway Park, Woodbury, Minnesota',
  'us-mn-woodbury-shawnee': 'Shawnee Park, Woodbury, Minnesota',
  'us-mn-maple-grove-kerber': 'Kerber Park, Maple Grove, Minnesota',
  'us-mn-burnsville-paha-sapa': 'Paha Sapa Park, Burnsville, Minnesota',
  'us-mn-minnetonka-covington': 'Covington Park, Minnetonka, Minnesota',
  'us-mn-hopkins-burnes': 'Burnes Park, Hopkins, Minnesota',
  'us-mn-hopkins-harley-hopkins': 'Harley Hopkins Park, Hopkins, Minnesota',
  'us-mn-hopkins-valley': 'Valley Park, Hopkins, Minnesota',
  'us-mn-roseville-acorn': 'Acorn Park, Roseville, Minnesota',
  'us-mn-white-bear-lake-mariner': 'Mariner Middle School, White Bear Lake, Minnesota',
  'us-mn-moorhead-village-green': 'Village Green Park, Moorhead, Minnesota',
  'us-mn-moorhead-riverview-estates': 'Riverview Estates Park, Moorhead',
  'us-mn-moorhead-voll': 'Voll Park, Moorhead',
  'us-mn-moorhead-davy-memorial': 'Davy Memorial Park, Moorhead',
  'us-mn-hibbing-bryan-lake': 'Bryan Lake, Hibbing, Minnesota',
  'us-mn-mankato-thomas': 'Thomas Park, Mankato, Minnesota',
  'us-mn-winona-lake-lodge': 'Lake Lodge, Winona, Minnesota',
  'us-mn-blaine-jim-peterson': 'Jim Peterson Athletic Complex, Blaine, Minnesota',
  'us-mn-richfield-augsburg': 'Augsburg Park, Richfield, Minnesota',
  'us-mn-richfield-madison': 'Madison Park, Richfield, Minnesota',
};
for (const r of [...woodbury, ...mapleGrove, ...burnsville, ...minnetonka, ...hopkins, ...roseville, ...whiteBearLake, ...moorhead, ...hibbing, ...mankato, ...winona, ...stillwater, ...shoreview, ...appleValley, ...blaine, ...richfield]) if (BY_NAME[r.id]) r.q = BY_NAME[r.id];

// Sourced, but nothing the geocoder returns is the rink. Parked, not guessed.
const PARKED = {
  'us-mn-burnsville-terrace-oaks-east':
    'The address "12650 Parc Drive, Burnsville" returns only the Parc Drive midpoint; "Terrace Oaks East Park" returns nothing; "Terrace Oaks East" returns a trail ("Main Loop") inside a large nature park, not the rink. Needs the rink’s spot in the park.',
  'us-mn-moorhead-riverview-estates':
    'The city page gives no address, only a map pin. "Riverview Estates Park, Moorhead, Minnesota" and "Riverview Estates Park, Moorhead" both return nothing.',
  'us-mn-moorhead-voll':
    'The city page gives no address, only a map pin. "Voll Park, Moorhead, Minnesota" and "Voll Park, Moorhead" both return nothing.',
  'us-mn-moorhead-davy-memorial':
    'The city page gives no address, only a map pin. "W.H. Davy Memorial Park, Moorhead, Minnesota" and "Davy Memorial Park, Moorhead" both return nothing.',
  'us-mn-hibbing-bryan-lake':
    'The city gives only an intersection, "19th Ave E & 28th St"; that returns nothing. "Bryan Lake, Hibbing" returns the centroid of the lake, which is not necessarily where the rink is.',
  'us-mn-hibbing-brooklyn':
    'The city gives only an intersection, "14th Ave E & 16th St"; that returns the East 16th Street midpoint, not the rink.',
  'us-mn-hibbing-greenhaven':
    'The two city pages disagree on where it is: the Winter page lists "Greenhaven Rink, 625 E 37th St" (the address the 2025 rec guide gives Cobb Cook Park), while the Greenhaven Playground facility page gives 400 East 23rd Street. Needs the city to say which site has the rinks.',
  'us-mn-eveleth-northside':
    'The city page names the rink and gives hours but no address or park; "Northside" is a part of town, not a place the geocoder can find. Needs the rink’s location from the city (218-744-7444).',
  'us-mn-minnetonka-boulder-creek':
    'The address "5948 Stoneybrook Road, Minnetonka" returns nothing; "Boulder Creek Park" returns nothing; "Boulder Creek, Minnetonka" returns Boulder Creek Drive, a street, not the park.',
};
const parkedOut = (list) => list.filter((r) => !PARKED[r.id]);
const pending = [...burnsville, ...minnetonka, ...hopkins, ...roseville, ...whiteBearLake, ...moorhead, ...hibbing, ...eveleth]
  .filter((r) => PARKED[r.id])
  .map(({ q, url, status, ...r }) => ({ ...r, region: 'MN', country: 'US', blocked_on: PARKED[r.id] }));

export const region = {
  file: 'us-mn',
  region: 'MN',
  country: 'US',
  timezone: 'America/Chicago',
  records: [
    ...minneapolis, ...saintPaul, ...bloomington, ...edina, ...eagan, ...stCloud,
    ...woodbury, ...mapleGrove, ...brooklynPark, ...parkedOut(burnsville), ...parkedOut(minnetonka),
    ...parkedOut(hopkins), ...parkedOut(roseville), ...parkedOut(whiteBearLake), ...parkedOut(moorhead), ...parkedOut(hibbing),
    ...mankato, ...winona, ...stillwater,
    ...shoreview, ...appleValley, ...blaine, ...richfield,
  ],
  pending,
};
