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

export const region = {
  file: 'us-mn',
  region: 'MN',
  country: 'US',
  timezone: 'America/Chicago',
  records: [...minneapolis, ...saintPaul, ...bloomington, ...edina, ...eagan, ...stCloud],
  pending: [],
};
