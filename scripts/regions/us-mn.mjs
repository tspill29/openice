// Minnesota: the Minneapolis Park & Recreation Board's outdoor rinks and the
// City of Saint Paul's. Both publish a current list for the 2026-27 season.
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

export const region = {
  file: 'us-mn',
  region: 'MN',
  country: 'US',
  timezone: 'America/Chicago',
  records: [...minneapolis, ...saintPaul],
  pending: [],
};
