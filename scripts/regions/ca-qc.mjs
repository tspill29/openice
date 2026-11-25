// Québec. Started 2026-11-25 with the six largest cities on the list.
//
// Every list here is the city's own, read in French. `kind` is 'flooded' where
// the city describes making the ice with water (arrosage, inonder, "fabriquer
// une glace naturelle") and 'refrigerated' only where it says réfrigérée.
// Longueuil never says, so its rinks are 'unknown'.
//
// Two cities list "Patinoire" and "Surface glacée" (Québec) or "Patinoire" and
// "Étang glacé" (Longueuil) without saying which have boards: boards 'unknown'
// unless another line on the city's page says so. "Sans bandes" is 'none',
// "minibande" and "petites bandes de bois" are 'low', "avec bandes" is 'full'.
const READ = '2026-11-25';

const src = (name, url) => ({ name, url, retrieved: READ });

const MTL_LIST = src('Ville de Montréal — Conditions des patinoires extérieures', 'https://montreal.ca/conditions-des-patinoires-exterieures');
const MTL_WHERE = src('Ville de Montréal — Où patiner à Montréal', 'https://montreal.ca/articles/ou-patiner-les-meilleures-patinoires-montreal-3299');
const MTL_HOW = src('Ville de Montréal — Patinoires extérieures : la construction et l’entretien démystifiés', 'https://montreal.ca/articles/patinoires-exterieures-la-construction-et-lentretien-demystifies-22384');
const MTL_ANJOU = src('Ville de Montréal — Patiner à Anjou', 'https://montreal.ca/articles/patiner-anjou-3937');
const MTL_VSP = src('Ville de Montréal — Où patiner cet hiver à VSP?', 'https://montreal.ca/articles/ou-patiner-cet-hiver-vsp-61354');
const MTL_NORD = src('Ville de Montréal — Jouer dehors cet hiver à Montréal-Nord', 'https://montreal.ca/articles/jouer-dehors-cet-hiver-montreal-nord-25132');
const MTL_VM = src('Ville de Montréal — Loisirs et installations sportives dans Ville-Marie', 'https://montreal.ca/articles/loisirs-et-installations-sportives-dans-ville-marie-15001');
const MTL_LIEU = (name, slug) => src(`Ville de Montréal — ${name}`, `https://montreal.ca/lieux/${slug}`);
const JEAN_DRAPEAU = src('Parc Jean-Drapeau — Sentier des patineurs', 'https://www.parcjeandrapeau.com/fr/sentier-des-patineurs-patinoire-patin-glace-activite-hiver-montreal/');

const QC_INDEX = src('Ville de Québec — Patinoires', 'https://www.ville.quebec.qc.ca/citoyens/loisirs_sports/installations_sportives/patinoires/');
const QC_FICHE = (borough, n) =>
  src(`Ville de Québec — Liste des patinoires extérieures, ${borough}`, `https://www.ville.quebec.qc.ca/nous_joindre/311/banque-info/info.aspx?NoFiche=AC-${n}`);

const LAVAL = src('Ville de Laval — Patinoires extérieures', 'https://www.laval.ca/sports-loisirs/sports/patinoires-arenas/patinoires-exterieures/');
const LAVAL_PIEX = src('Ville de Laval — Parc Pie-X', 'https://www.laval.ca/carte-interactive/parc-pie-x/');

const GAT = 'https://www.gatineau.ca/portail/default.aspx?p=activites_evenements_idees_sorties/activites_sport_loisir/activites_exterieures/patinage_glace';
const GAT_MAIN = src('Ville de Gatineau — Patinage sur glace', GAT);
const GAT_BANDES = src('Ville de Gatineau — Patinoires avec ou sans bandes', `${GAT}/patinoires_avec_sans_bandes`);
const GAT_REFRIG = src('Ville de Gatineau — Patinoire réfrigérée', `${GAT}/patinoires_refrigerees`);
const GAT_PUBLIC = src('Ville de Gatineau — Patinoires grand public', `${GAT}/patinoires_grand_public`);
const GAT_ANNEAUX = src('Ville de Gatineau — Anneaux et allées glacés', `${GAT}/anneaux_allees_glaces`);
const GAT_COMM = src('Ville de Gatineau — Patinoires communautaires', `${GAT}/patinoires_communautaires`);
const GAT_PROX = src('Ville de Gatineau — Patinoires de proximité (avec ou sans bandes)', `${GAT}/patinoires_proximite`);

const LONG_WINTER = src('Ville de Longueuil — Installations sportives extérieures hivernales', 'https://longueuil.quebec/fr/installations-sportives-exterieures-hiver');
const LONG_STATE = src('Ville de Longueuil — État des équipements hivernaux', 'https://portailgeo.longueuil.quebec/portal/apps/dashboards/d0f8882d8fee4922bb129b3949014973');
const LONG_ICE = src('Ville de Longueuil — Arénas et patinoires', 'https://longueuil.quebec/fr/services/sports-et-saines-habitudes-de-vie/arenas-et-patinage-libre');
const LONG_DJ = src('Ville de Longueuil — Patinoire extérieure Daniel-Johnson', 'https://www.longueuil.quebec/fr/patinoire-exterieure-daniel-johnson');

const SHER = src('Ville de Sherbrooke — Patinoires extérieures', 'https://www.sherbrooke.ca/fr/culture-sports-et-loisirs/sports-et-installations-sportives/arenas-et-patinoires/patinoires-exterieures');
const SHER_BANDES = src('Ville de Sherbrooke — Patinoires avec bandes (liste)', 'https://cartes.ville.sherbrooke.qc.ca/Hyperliens/ListeSportLoisir/patinoiresbandes.html');
const SHER_SANS = src('Ville de Sherbrooke — Surfaces glacées (liste)', 'https://cartes.ville.sherbrooke.qc.ca/Hyperliens/ListeSportLoisir/patinoiressansbandes.html');

const slugify = (s) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[’'.]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** Everything not passed is unknown or absent. */
function rink({ city, slug, name, address, q, sources, url, sheets = 1, boards = 'unknown', kind = 'unknown', cost = 'unknown', maintainer = 'city', ...rest }) {
  return {
    id: `ca-qc-${slugify(city)}-${slug ?? slugify(name)}`,
    name,
    ...(address ? { address } : {}),
    city,
    q: q ?? `${address}, ${city}, Québec`,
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

const join = (...parts) => parts.filter(Boolean).join(' ');

// ---------------------------------------------------------------------------
// Montréal. The conditions page runs to 232 entries at 154 places and is the
// face of the city's open data feed, so it is not taken whole. These are the
// places the city writes about on a page of its own; the conditions page gives
// the address and the sheets.
const mtl = ({ name, page, sources = [], kind = 'flooded', ...rest }) =>
  rink({
    city: 'Montréal',
    name,
    kind,
    sources: [...(page ? [page] : []), ...sources, MTL_LIST, ...(kind === 'flooded' ? [MTL_HOW] : [])],
    ...rest,
  });

const bbb = ({ park, name, page, ring, ...rest }) =>
  mtl({
    slug: `bbb-${slugify(park)}`,
    name,
    page,
    sources: [MTL_WHERE],
    kind: 'refrigerated',
    notes: join(ring, rest.more),
    ...Object.fromEntries(Object.entries(rest).filter(([k]) => k !== 'more')),
  });

const ANJOU_HOURS = 'Mon-Fri 4-10 pm, Sat-Sun 10 am-10 pm (2025-26).';
const anjou = (name, address, { boarded = true, notes, ...rest } = {}) =>
  mtl({
    name,
    address,
    page: MTL_ANJOU,
    boards: boarded ? 'full' : 'none',
    ...(boarded ? { pickup: true } : {}),
    cost: 'free',
    hours_note: ANJOU_HOURS,
    notes: join(notes, 'Free skating and pickup hockey, supervised while the chalet is open.'),
    ...rest,
  });

const MONTREAL = [
  bbb({
    park: 'willibrord',
    name: 'Patinoire Bleu Blanc Bouge du parc Willibrord',
    address: '800, rue Willibrord',
    page: MTL_LIEU('Patinoire Bleu Blanc Bouge du parc Willibrord', 'patinoire-bleu-blanc-bouge-du-parc-willibrord'),
    warming_house: true,
    ring: 'There is also an ice ring for free skating.',
    more: 'Skates can be borrowed at the park chalet with ID.',
    hours_note: 'The city expects to open about Dec 20, 2026; a schedule of permitted activities is posted each week.',
  }),
  bbb({
    park: 'hayward',
    name: 'Patinoire Bleu Blanc Bouge du parc Hayward',
    address: 'Avenue Orchard',
    q: 'Parc Hayward, Montréal, Québec',
    page: MTL_LIEU('Patinoire réfrigérée Bleu Blanc Bouge du parc Hayward', 'patinoire-exterieure-refrigeree-bleu-blanc-bouge-du-parc-hayward'),
    pickup: true,
    warming_house: true,
    restrooms: true,
    ring: 'There is also an ice ring.',
    more: 'Free equipment loan with ID. In LaSalle.',
    hours_note: 'Separate free-skate and hockey sessions, posted by the city.',
  }),
  bbb({
    park: 'confederation',
    name: 'Patinoire Bleu Blanc Bouge du parc de la Confédération',
    address: '6262, avenue Fielding',
    page: MTL_LIEU('Patinoire réfrigérée Bleu Blanc Bouge de CDN-NDG', 'patinoire-refrigeree-bleu-blanc-bouge-de-cdn-ndg'),
    pickup: true,
    restrooms: true,
    cost: 'free',
    more: 'Hockey needs online registration: 40 skaters at most, with helmet, full face protection, neck guard and gloves. Ringette sessions too.',
    hours_note: 'Separate free-skate, hockey and ringette sessions, posted by the city.',
  }),
  bbb({
    park: 'de-mesy',
    name: 'Patinoire Bleu Blanc Bouge du parc De Mésy',
    address: '12110, rue Grenet',
    page: MTL_LIEU('Patinoire réfrigérée Bleu Blanc Bouge du parc De Mésy', 'patinoire-refrigeree-bleu-blanc-bouge-du-parc-de-mesy'),
    pickup: true,
    warming_house: true,
    restrooms: true,
    more: 'Free-skate and hockey sessions. Booked by schools and groups on weekdays 9 am-3:30 pm; unbooked time from noon is open to the public.',
    hours_note: 'Late December to mid-March.',
  }),
  bbb({
    park: 'francois-perrault',
    name: 'Patinoire Bleu Blanc Bouge du parc François-Perrault',
    address: '7525, rue François-Perrault',
    page: MTL_LIEU('Patinoire réfrigérée Bleu Blanc Bouge du parc François-Perrault', 'patinoire-refrigeree-bleu-blanc-bouge-du-parc-francois-perrault'),
    pickup: true,
    warming_house: true,
    restrooms: true,
    cost: 'free',
    ring: 'There is also an ice ring.',
    more: 'Reserved for schools on weekdays 8 am-5 pm.',
    hours_note: 'Separate free-skate and hockey sessions, posted by the city.',
  }),
  bbb({
    park: 'le-carignan',
    name: 'Patinoire Bleu Blanc Bouge du parc Le Carignan',
    address: '11481, avenue P.-M.-Favier',
    page: MTL_LIEU('Patinoire réfrigérée Bleu Blanc Bouge du parc Le Carignan', 'patinoire-refrigeree-bleu-blanc-bouge-du-parc-le-carignan'),
    restrooms: true,
    cost: 'free',
    ring: 'There is also an ice ring.',
    more: 'No equipment loan. In Montréal-Nord. Expected back in December 2026.',
  }),
  mtl({
    name: 'Patinoire du parc du Mont-Royal (lac aux Castors)',
    slug: 'mont-royal',
    address: '2000, chemin Remembrance',
    q: 'Pavillon du Lac-aux-Castors, Montréal, Québec',
    kind: 'refrigerated',
    page: MTL_WHERE,
    sources: [MTL_LIEU('Parc du Mont-Royal', 'parc-du-mont-royal'), MTL_VM],
    restrooms: true,
    skate_rental: true,
    notes: 'A 2,500 m² (about 27,000 sq ft) sheet. Skates are rented by Les Amis de la montagne at the lake pavilion.',
  }),
  rink({
    city: 'Montréal',
    name: 'Patinoire de l’esplanade Tranquille',
    slug: 'esplanade-tranquille',
    q: 'Esplanade Tranquille, Montréal, Québec',
    kind: 'refrigerated',
    sources: [MTL_WHERE, MTL_VM],
    notes: 'In the Quartier des spectacles. Holds up to 400 skaters, with projections.',
  }),
  rink({
    city: 'Montréal',
    name: 'Patinoire de la place du Village',
    slug: 'place-du-village',
    address: '1114, rue Sainte-Catherine Est',
    kind: 'refrigerated',
    sources: [MTL_LIEU('Place du Village', 'place-du-village-0'), MTL_VM, MTL_LIST],
    restrooms: true,
    hours_note: 'The square is open daily 6 am-11 pm.',
  }),
  rink({
    city: 'Montréal',
    name: 'Patinoire de la TOHU',
    slug: 'tohu',
    q: 'TOHU, Montréal, Québec',
    kind: 'refrigerated',
    cost: 'free',
    maintainer: 'private',
    sources: [MTL_VSP],
    notes: 'A refrigerated outdoor rink, described by the borough as brand new in 2025-26. TOHU’s own rink page did not load in full, so hours are not given.',
  }),
  rink({
    city: 'Montréal',
    name: 'Sentier des patineurs du parc Jean-Drapeau',
    slug: 'jean-drapeau',
    q: 'Espace 67, Montréal, Québec',
    kind: 'refrigerated',
    sheets: 2,
    boards: 'unknown',
    cost: 'free',
    cost_note: 'Parking is extra.',
    lights: true,
    warming_house: true,
    restrooms: true,
    skate_rental: true,
    phone: '514 872-6120',
    sources: [JEAN_DRAPEAU, MTL_WHERE],
    season: { opens: '12-19' },
    hours_note: 'Daily 10 am-11 pm from Dec 19, 2026. Ice work before 10 am, at noon and about 3 pm.',
    notes: 'A refrigerated skating trail (457 x 3 m, about 1,500 x 10 ft), not a hockey rink, with a natural 32 x 18 m (105 x 60 ft) rink beside it. Heated tent and lockers. The map point is Espace 67, about 250 m east of where the park puts the ice.',
  }),
  mtl({
    name: 'Parc Maisonneuve',
    address: '4601, rue Sherbrooke Est',
    page: MTL_WHERE,
    sources: [MTL_LIEU('Parc Maisonneuve', 'parc-maisonneuve')],
    boards: 'none',
    lights: true,
    warming_house: true,
    restrooms: true,
    hours_note: 'Mon-Thu 3-10 pm, Fri-Sun 10 am-10 pm (Dec 14, 2025 to Mar 21, 2026).',
    notes: 'A very large ring for free skating, not a hockey rink, below the Olympic Stadium. Paid parking.',
  }),
  mtl({
    name: 'Parc Jarry',
    address: '205, rue Gary-Carter',
    page: MTL_WHERE,
    sources: [MTL_VSP, MTL_LIEU('Parc Jarry', 'parc-jarry')],
    sheets: 3,
    boards: 'full',
    lights: true,
    warming_house: true,
    restrooms: true,
    hours_note: 'Skaters’ cabin Mon-Thu 9 am-8 pm, Fri-Sun 9 am-4:30 pm (2025-26).',
    notes: 'Two boarded rinks (north and south) and a free-skating rink, which is the one the city says is lit.',
  }),
  mtl({
    name: 'Parc La Fontaine',
    address: '3819, avenue Calixa-Lavallée',
    page: MTL_WHERE,
    sources: [MTL_LIEU('Parc La Fontaine', 'parc-la-fontaine')],
    sheets: 4,
    boards: 'full',
    pickup: true,
    lights: true,
    skate_rental: true,
    notes: 'A large and a small boarded rink, a free-skating rink by the restaurant and one on the pond, with music and coloured lights. Boarded ice can be reserved free for hockey Mon-Thu 9-10 pm. Rental by Patin Patin.',
  }),
  mtl({
    name: 'Parc Sir-Wilfrid-Laurier',
    address: '1115, avenue Laurier Est',
    page: MTL_WHERE,
    sources: [MTL_LIEU('Parc La Fontaine', 'parc-la-fontaine')],
    sheets: 3,
    boards: 'full',
    pickup: true,
    notes: 'A large and a small boarded rink and a free-skating rink that runs among old trees. Boarded ice can be reserved free for hockey Mon-Thu 9-10 pm.',
  }),
  mtl({
    name: 'Parc Jeanne-Mance',
    address: '4422, avenue de l’Esplanade',
    page: MTL_WHERE,
    sources: [MTL_LIEU('Parc La Fontaine', 'parc-la-fontaine')],
    sheets: 2,
    boards: 'full',
    pickup: true,
    notes: 'A boarded rink and a free-skating rink, below Mount Royal. Boarded ice can be reserved free for hockey Mon-Thu 9-10 pm.',
  }),
  mtl({
    name: 'Parc Molson',
    address: '2473, rue Beaubien Est',
    page: MTL_WHERE,
    notes: 'Free skating, with music.',
  }),
  anjou('Parc des Roseraies', '7070, avenue de la Nantaise', { notes: 'A boarded rink, with a skating trail.' }),
  anjou('Parc Lucie-Bruneau', '7051, avenue de l’Alsace', { notes: 'A boarded rink, with a 400 m (about 1,310 ft) ice ring.' }),
  anjou('Parc Roger-Rousseau', '7501, avenue Rondeau'),
  anjou('Parc de Spalding', '7901, avenue Spalding'),
  mtl({
    name: 'Parc de Talcy',
    address: '8151, avenue de Talcy',
    page: MTL_ANJOU,
    boards: 'none',
    cost: 'free',
    hours_note: ANJOU_HOURS,
    notes: 'An ice ring rather than a hockey rink.',
  }),
  mtl({ name: 'Parc Howard', address: '8505, avenue De L’Épée', page: MTL_VSP, notes: 'Free skating only.' }),
  mtl({ name: 'Parc De Normanville', address: '7480, rue De Normanville', page: MTL_VSP, sheets: 2, boards: 'full', notes: 'A boarded rink and a free-skating rink.' }),
  mtl({ name: 'Parc Le Prévost', address: '7275, avenue Christophe-Colomb', page: MTL_VSP, boards: 'full' }),
  mtl({ name: 'Parc Nicolas-Tillemont', address: '7833, avenue des Érables', page: MTL_VSP, sheets: 2, boards: 'full', notes: 'A boarded rink and a free-skating rink.' }),
  mtl({ name: 'Parc Champdoré', address: '2400, rue Champdoré', page: MTL_VSP, boards: 'full' }),
  mtl({ name: 'Parc Ovila-Légaré', address: '9275, boulevard Pie-IX', page: MTL_VSP, notes: 'Free skating only.' }),
  mtl({ name: 'Parc Sainte-Lucie', address: '9093, 16e Avenue', page: MTL_VSP, boards: 'none', notes: 'An ice ring for free skating, not a hockey rink.' }),
  mtl({ name: 'Parc Lacordaire', address: '12576, boulevard Lacordaire', page: MTL_NORD, notes: 'Free skating only. The chalet was closed in 2025-26.' }),
  mtl({ name: 'Parc Oscar', address: '10660, boulevard Saint-Michel', page: MTL_NORD, boards: 'full', restrooms: true, notes: 'A boarded rink. The chalet and its washrooms were open in 2025-26.' }),
  mtl({ name: 'Parc Charleroi', address: '10985, avenue Alfred', page: MTL_NORD, sheets: 2, boards: 'full', restrooms: true, notes: 'A boarded rink and a free-skating rink. The chalet and its washrooms were open in 2025-26.' }),
  mtl({ name: 'Parc Sauvé', address: '11440, avenue Éthier', page: MTL_NORD, sheets: 2, boards: 'full', restrooms: true, notes: 'A boarded rink and a free-skating rink. The chalet and its washrooms were open in 2025-26.' }),
  mtl({ name: 'Parc des Faubourgs', address: '1872, rue Dorion', page: MTL_VM, notes: 'Free skating only. Papineau métro.' }),
  mtl({ name: 'Espace Faubourg Québec', address: '12, rue de la Porte-de-Québec', page: MTL_VM, notes: 'Free skating only, under the Notre-Dame Est viaduct.' }),
  mtl({ name: 'Parc Toussaint-Louverture', address: '127, boulevard De Maisonneuve Est', page: MTL_VM, sheets: 2, boards: 'full', notes: 'A boarded rink and a free-skating rink. Saint-Laurent métro.' }),
  mtl({ name: 'Parc des Vétérans', address: '1655, avenue Papineau', page: MTL_VM, boards: 'full', notes: 'Papineau métro.' }),
  mtl({ name: 'Parc Walter-Stewart', address: '2455, rue Larivière', page: MTL_VM, sheets: 2, boards: 'full', notes: 'A boarded rink and a free-skating rink. Frontenac métro.' }),
];

// ---------------------------------------------------------------------------
// Québec. Six borough lists, each dated October 2026 and naming 2027 dates. The
// equipment column is transcribed: P = patinoire, S = surface glacée, A = anneau
// de glace, T = sentier glacé; P2 is two patinoires.
const QC_WEEK = {
  std: 'Mon-Thu 5-9:30 pm, Fri 5-10 pm, Sat 10 am-10 pm, Sun 10 am-9:30 pm, weather permitting.',
  daily: 'Daily from 10 am: to 9:30 pm Sun-Thu, 10 pm Fri-Sat, weather permitting.',
  late: 'Mon-Fri 6:30-9:30 pm, Sat 10 am-10 pm, Sun 10 am-9:30 pm, weather permitting.',
  chs: 'Mon-Thu 6-9:30 pm, Fri 6-10 pm, Sat 10 am-10 pm, Sun 10 am-9:30 pm, weather permitting.',
};

const qcity = (fiche) => (name, address, gear, phone, { hours = 'std', book, kind = 'flooded', more, hours_note, sources, ...rest } = {}) => {
  const parts = gear.split(' ');
  const p = parts.includes('P2') ? 2 : parts.includes('P') ? 1 : 0;
  const s = parts.includes('S') ? 1 : 0;
  const extras = [parts.includes('A') && 'an ice ring', parts.includes('T') && 'a skating trail'].filter(Boolean).join(' and ');
  const sheets = p + s;
  const listed = [p === 2 && 'two rinks (patinoires)', p === 1 && 'a rink (patinoire)', s && 'an ice surface (surface glacée)'].filter(Boolean).join(' and ');
  const what = sheets
    ? `The city lists ${listed}${extras ? `, plus ${extras}` : ''}.`
    : `${extras[0].toUpperCase()}${extras.slice(1)} rather than a hockey rink.`;
  return rink({
    city: 'Québec',
    name,
    address,
    sheets: Math.max(sheets, 1),
    boards: sheets ? 'unknown' : 'none',
    kind,
    cost: 'free',
    phone,
    hours_note: hours_note ?? (hours ? `Mid-December to mid-March. ${QC_WEEK[hours]}` : 'Mid-December to mid-March, weather permitting; the borough list gives no hours.'),
    notes: join(what, book && 'Can be reserved for an hour or so on some mornings and late evenings.', more),
    sources: sources ?? [fiche, QC_INDEX],
    ...rest,
  });
};

const cl = qcity(QC_FICHE('La Cité-Limoilou', '000682'));
const sf = qcity(QC_FICHE('Sainte-Foy–Sillery–Cap-Rouge', '000873'));
const cb = qcity(QC_FICHE('Charlesbourg', '000655'));
const bp = qcity(QC_FICHE('Beauport', '000652'));
const rv = qcity(QC_FICHE('Les Rivières', '000906'));
const hs = qcity(QC_FICHE('La Haute-Saint-Charles', '000907'));

const COVERED =
  'A covered, refrigerated outdoor rink. Stick and puck, free hockey and ringette must be reserved on Amilia; everything is free.';

const QUEBEC = [
  cl('Parc-école Sainte-Odile', '255, rue des Peupliers Ouest', 'P S', '418 623-8769', { hours: null, book: true }),
  cl('Parc Gérard-Marchand', '2740, 2e Avenue', 'P', '418 624-7227', { hours: null }),
  cl('Domaine de Maizerets', '2000, boulevard Montmorency', 'T', '418 641-6335', { hours: null }),
  cl('Parc Bardy', '2025, rue Adjutor-Rivard', 'P S', '418 661-7766', { hours: null }),
  cl('Anneau de glace des plaines d’Abraham', undefined, 'A', '581 777-0700', {
    q: 'Anneau de glace des plaines d’Abraham, Québec',
    slug: 'plaines-dabraham',
    kind: 'refrigerated',
    hours_note: 'Opens in December, at a fixed date.',
    more: 'The city lists it among its refrigerated rinks.',
  }),
  cl('Patinoire Bleu Blanc Bouge du parc Victoria', '6, rue Robert-Rumilly', 'P', '367 997-7456', {
    slug: 'bbb-parc-victoria',
    kind: 'refrigerated',
    pickup: true,
    stick_and_puck: true,
    hours_note: 'Opens in November, at a fixed date.',
    more: COVERED,
  }),
  cl('Parc de la Pointe-aux-Lièvres', '51, rue de la Pointe-aux-Lièvres', 'T', '418 691-5767', { hours: null }),
  cl('Parc des Saints-Martyrs', '860, rue Père-Marquette', 'P S', '418 691-6731', { hours: null }),
  cl('Parc de Saint-Sacrement', '1360, boulevard de l’Entente', 'P S', '418 691-6733', { hours: null }),
  cl('Parc Dollard-Des Ormeaux', '380, rue Verdun', 'P S', '418 691-4670', { hours: null, book: true }),
  cl('Parc du Patro Laval', '145, rue Bigaouette', 'P', '418 525-2005', { hours: null }),
  cl('Parc Durocher', '396, rue Saint-Vallier Ouest', 'A', '418 522-5681', { hours: null }),
  cl('Parc Roger-Lemelin', '548, rue Montmagny', 'P', '418 641-6100', { hours: null }),
  cl('Parc de l’Anse-à-Cartier', '45, rue Jacques-Cartier', 'P', '418 691-5775', { hours: null }),
  cl('Parc Ferland', '1600, 8e Avenue', 'P S', '418 641-6116', { hours: null }),
  cl('Parc de l’Esplanade', '60, rue d’Auteuil', 'P', '418 641-6101', { hours: null }),
  cl('Parc Notre-Dame-de-la-Garde', '305, boulevard Champlain', 'P', '418 641-6100', { hours: null }),
  cl('Parc du Musée', '255, Grande Allée Ouest', 'P', '418 691-6733', { hours: 'daily' }),
  cl('Place D’Youville', '995, place D’Youville', 'S', '418 691-3966', {
    kind: 'refrigerated',
    hours_note: 'Opens in November, at a fixed date.',
  }),

  sf('Centre de glisse Myrand', '2150, avenue Chapdelaine', 'P', '418 688-3046', { hours: 'daily' }),
  sf('Parc de la Chaudière', '961, boulevard de la Chaudière', 'P A', '418 877-0083'),
  sf('Parc des Sources', '1140, rue du Capitaine-Bernier', 'P A', '418 877-2577'),
  sf('Parc du Plateau', '4575, rue de la Promenade-des-Soeurs', 'P A', '418 650-7783'),
  sf('Parc Provancher', '4170, rue Michel-Hervé', 'P', '418 650-7775'),
  sf('Parc Notre-Dame-de-Foy', '771, rue Jacques-Berthiaume', 'P S', '418 654-4287'),
  sf('Parc Saint-Denys', '2770, rue de la Picardie', 'P S', '418 569-4187', { book: true }),
  sf('Parc Saint-Jean-Baptiste-De La Salle', '2608, rue Biencourt', 'P', '418 654-4687'),
  sf('Parc Claude-Germain', '200, rue Huot', 'P S', '418 877-6832', { book: true }),
  sf('Parc de Bélair', '3110, avenue Notre-Dame', 'P', '418 877-2142'),
  sf('Parc des Primevères', '1459, rue Félix-Antoine-Savard', 'P', '418 877-2201'),
  sf('Parc des Trois-Saisons', '1469, rue Buffon', 'P A', '418 877-2187'),
  sf('Parc Fénélon', '1260, rue Fénelon', 'P', '418 877-2169'),
  sf('Parc Le May', '1455, rue Le May', 'P S', '418 877-6375'),
  sf('Parc Saint-Ange', '1545, rang Saint-Ange', 'P T', '418 877-2154'),
  sf('Parc Raymond-De Rosa', '3224, rue Armand-Hamelin', 'P S', '418 654-4088'),
  sf('Parc Saint-Benoît', '3454, rue Rochambeau', 'P S', '418 654-4305'),
  sf('Parc Sainte-Geneviève', '3200, avenue D’Amours', 'P S', '418 641-6301'),
  sf('Parc Saint-Mathieu', '1000, rue de Bar-le-Duc', 'P', '418 654-4304'),
  sf('Parc Saint-Louis-de-France', '1591, rue de Sieur-D’Argenteuil', 'P S', '418 654-4271'),
  sf('Parc Saint-Yves', '2530, rue Anthony-Law', 'P S', '418 654-4290', { book: true }),
  sf('Parc Du Buisson', '2140, rue Marie-Victorin', 'A', '418 643-0040'),
  sf('Parc Ross', '1290, avenue Ernest-Lavigne', 'P S', '418 684-2133'),
  sf('Parc Saint-Charles-Garnier', '1229, avenue Chanoine-Morel', 'P S', '418 684-2181'),

  cb('Parc Maria-Goretti', '7475, avenue Paul-Comtois', 'P S', '418 624-7775', { hours: 'daily' }),
  cb('Parc Bourg-Royal', '1435, boulevard Louis-XIV', 'P S', '418 624-7765'),
  cb('Parc Saint-Viateur', '705, rue Saint-Viateur', 'P S', '418 624-7232'),
  cb('Parc Guillaume-Mathieu', '720, avenue de Gironde', 'P S A', '418 624-7899'),
  cb('Parc Saint-Jérôme', '585, 64e Rue Est', 'P S', '418 624-7771'),
  cb('Parc Terrasse-du-Bon-Air', '1085, 60e Rue Est', 'P A', '418 624-7776', { book: true }),
  cb('Parc Bon-Pasteur', '395, rue du Bienheureux-Jean-XXIII', 'P S', '418 849-3263', {
    kind: 'unknown',
    pickup: true,
    stick_and_puck: true,
    more: 'The city’s rink page also names a covered, refrigerated Remparts de Québec rink at Bon-Pasteur, open from November; hockey, stick and puck and ringette there must be reserved. It does not say which listed sheet that is.',
  }),
  cb('Parc Notre-Dame-des-Laurentides', '90, rue du Vallon', 'P A', '418 849-3985'),
  cb('Parc Chabot', '1641, avenue Colmar', 'P S', '418 624-7766'),
  cb('Parc Lyonnais', '1158, rue Lyonnais', 'P S', '418 624-7768'),
  cb('Parc Saint-Pierre', '5485, avenue des Platanes', 'P2 A', '418 624-7969'),
  cb('Parc Henri-Casault', '5395, 4e Avenue', 'P S', '418 624-7774'),
  cb('Parc Maurice-Lortie', '130, 50e Rue Est', 'P S', '418 624-7773', { book: true }),
  cb('Parc Maurice-Dorion', '8815, avenue Jean-Paquin', 'P S', '418 624-7749'),

  bp('Parc Jean-Guyon', '153, avenue des Sablonnières', 'P A', '418 666-2195', { hours: 'daily', book: true }),
  bp('Centre de plein air de Beauport', '95, rue de la Sérénité', 'T', '418 641-6112', { hours: 'daily' }),
  bp('Parc Montmorency', '4551, boulevard Sainte-Anne', 'P S A', '418 666-2371'),
  bp('Parc Vachon', '55, rue Vachon', 'P S', '418 666-2139', { book: true }),
  bp('Parc Cambert', '280, rue Cambert', 'P S', '418 821-7064'),
  bp('Parc Chevalier', '491, rue du Méandre', 'P S', '418 666-2185'),
  bp('Parc de la Ribambelle', '333, rue Perroteau', 'P A', '418 666-2385'),
  bp('Parc Montpellier', 'Rue Montpellier / rue de la Valterie', 'P A', '418 641-6045', { q: 'Parc Montpellier, Québec, Québec' }),
  bp('Parc Monseigneur-Robert', '788, avenue du Cénacle', 'P S', '418 666-2187'),
  bp('Parc Noël-Langlois', '99, rue de la Terrasse-Orléans', 'P S', '418 666-6122'),
  bp('Parc de la Bourrasque', '3320, avenue Mallet', 'P S', '418 666-2354'),
  bp('Parc du Petit-Village', '2900, boulevard du Loiret', 'P S', '418 666-2170', { book: true }),
  bp('Parc Saint-Ignace', '3300, chemin Royal', 'P', '418 666-2172'),

  rv('Parc Victorin-Beaucage', '380, rue Beaucage', 'P S', '418 641-6072', { hours: 'daily', book: true }),
  rv('Parc de l’Accueil', '3000, rue des Primevères', 'P S', '581 990-9476'),
  rv('Parc du Père-Frédéric', '2655, rue Robitaille', 'P A', '418 691-6874'),
  rv('Parc du Petit-Bois', '5195, avenue Banville', 'P S', '418 877-4169', { book: true }),
  rv('Parc Saint-François-Xavier', '2175, rue Laurent-Laroche', 'S A', '418 691-6873'),
  rv('Parc des Brumes', '6920, rue des Brumes', 'P S T', '418 840-3072'),
  rv('Parc Jean-Marc-Gauthier', '1475, rue Virginia-Woolf', 'P S', '418 624-1077'),
  rv('Parc Robert-Légaré', '2155, boulevard Bastien', 'P A', '418 842-2595'),
  rv('Parc Louis-Latulippe', '620, avenue Plante', 'P T', '418 641-6386'),
  rv('Parc Émile-Nelligan', '4400, rue Jacques-Crépeault', 'P S', '418 877-0462', { hours: 'late' }),
  rv('Parc de l’Apprenti-Sage', '2200, rue Coursol', 'P S', '418 641-6265', { hours: 'late' }),

  hs('Parc de la Chanterelle', '1525, rue de l’Innovation', 'P2 A', '418 842-2963', { hours_note: 'Mid-December to mid-March. Mon-Thu 10 am-9:30 pm, Fri-Sat 10 am-10 pm, weather permitting; the list omits Sunday.', book: true }),
  hs('Parc de la Chaumière', '4285, rue René-Chaloult', 'P S', '418 842-3372'),
  hs('Parc de Montchâtel', '13500, rue Duhamel', 'S', '418 842-4679'),
  hs('Parc Véga', '10855, rue des Lauriers', 'P A', '418 843-1246'),
  hs('Parc de l’Arc-en-Ciel', '560, rue Pacifique', 'P T', '418 641-6700'),
  hs('Parc Paul-Émile-Beaulieu', '530, rue Delage', 'P S', '418 641-6700'),
  hs('Parc du Complexe-du-Centre-Municipal', '305, rue Racine', 'P S A', '418 845-1210'),
  hs('Parc Saint-Raphaël', '3535, rue de la Rivière-Nelson', 'P S', '418 842-4679'),
  hs('Parc Réal-Cloutier', '6106, rue de l’Accueil', 'P S', '581 990-9476', { book: true }),
  hs('Parc Jules-Émond', '1045, rue des Collégiens', 'P S', '418 842-2805'),
  hs('Parc Sainte-Anne', '1374, rue Grimaldi', 'P T', '418 842-6858'),
  hs('Parc des Musiciens', '12155, boulevard Saint-Claude', 'P S', '418 842-3007', { hours: 'chs' }),
];

// ---------------------------------------------------------------------------
// Laval. The city's list of 54 places; still the 2025-26 edition on 2026-11-25.
// B = avec bandes, N = sans bandes, M = minibande. Chalet hours: W = weekdays and
// weekends, E = weekends only, '' = none given.
const CHALET = {
  W: 'Chalet open and rink supervised Mon-Fri 6-9 pm, Sat-Sun 10 am-9 pm.',
  E: 'Chalet open and rink supervised Sat-Sun 10 am-9 pm.',
};
const LAV_NAMES = { B: 'a boarded rink', N: 'a rink without boards', M: 'a rink with low boards' };

function laval(name, address, gear, chalet = '', { more, hours, ...rest } = {}) {
  const parts = [...gear];
  const list = parts.map((p) => LAV_NAMES[p]);
  const listed = list.length > 2 ? `${list.slice(0, -1).join(', ')} and ${list.at(-1)}` : list.join(' and ');
  return rink({
    city: 'Laval',
    name,
    address,
    sheets: parts.length,
    boards: parts.includes('B') ? 'full' : parts.includes('M') ? 'low' : 'none',
    kind: 'flooded',
    sources: [LAVAL],
    hours_note: join('Daily 7 am-10 pm (2025-26).', hours ?? CHALET[chalet]),
    ...(parts.length > 1 || more ? { notes: join(parts.length > 1 && `${listed[0].toUpperCase()}${listed.slice(1)}.`, more) } : {}),
    ...rest,
  });
}

const LAVAL_RINKS = [
  laval('Parc Stéphanie', '4300, rue Stéphanie', 'N'),
  laval('Parc Marie-Soeurette-Mathieu', '2500, rue Buteau', 'N'),
  laval('Parc Le Boutillier', '1124, rue Le Boutillier', 'B', 'W'),
  rink({
    city: 'Laval',
    name: 'Berge du Garrot',
    address: '345, boulevard Sainte-Rose',
    boards: 'none',
    maintainer: 'private',
    sources: [LAVAL],
    notes: 'Looked after by Éco-Nature, which runs the parc de la Rivière-des-Mille-Îles; the city sends people to that park’s site for hours. The city does not say how the ice is made here.',
  }),
  laval('Parc Frégault', '2455, rue Frégault', 'B'),
  laval('Parc du Royal-22e-Régiment', '3325, avenue des Ambassadeurs', 'B', 'W'),
  laval('Parc des Crécerelles', '2260, rue des Crécerelles', 'N'),
  laval('Parc Champenois', '6710, rue Lamirande', 'N'),
  laval('Parc du Faubourg', '745, rue Ovide', 'N'),
  laval('Parc de la Renaissance', '4255, avenue de la Renaissance', 'B', 'W'),
  laval('Parc de Lausanne', '425, rue de Lausanne', 'B', 'W'),
  laval('Parc de l’Espoir', '3520, boulevard Perron', 'N', 'E', { more: 'Formerly parc des Coccinelles.' }),
  laval('Parc Bernard-Landry', '277, boulevard des Prairies', 'N', '', { hours: 'Chalet open and rink supervised daily 9:30 am-5 pm.' }),
  laval('Parc l’Escale', '8055, rue Mylène', 'B'),
  rink({
    city: 'Laval',
    name: 'Patinoire Bleu Blanc Bouge du parc Émile',
    slug: 'bbb-parc-emile',
    address: '55, boulevard Cartier Ouest',
    kind: 'refrigerated',
    boards: 'full',
    sources: [LAVAL],
    notes: 'Multi-use refrigerated rink with boards. Online registration is required for some activities. No strollers on the ice.',
  }),
  laval('Parc Légaré', '2245, rue Légaré', 'BN', 'W'),
  laval('Parc Isabelle', '400, rue Jacques', 'BN', 'W'),
  laval('Parc Louis-Durocher', '1700, rue Thomas-D’Orsonnens', 'B', 'W'),
  laval('Parc Champfleury', '2551, boulevard des Oiseaux', 'BNM', 'W'),
  laval('Parc Saint-Édouard', '705, 18e Avenue', 'B', 'E'),
  laval('Parc de la Ferme-Ste-Thérèse', '1660, boulevard Mattawa', 'B', '', { more: 'Marked closed (fermé), rather than closed for the season, when read on 2026-11-25; the city does not say why.' }),
  laval('Parc Marc-Aurèle-Fortin', '720, rue Fleury', 'B', 'W'),
  laval('Parc Raymond-Millar', '222, boulevard du Roi-du-Nord', 'B', 'W'),
  laval('Parc-école Horizon-Jeunesse', '5742, rue Thibault', 'B', 'W'),
  laval('Parc-école de l’Odyssée-des-Jeunes', '4600, rue Cyrille-Delage', 'B', 'W'),
  laval('Parc Père-Vimont', '2280, rue Marc', 'N', 'E', {
    boards: 'unknown',
    more: 'The city’s entry is headed "sans bandes" but described as boarded, so boards are left unknown.',
  }),
  laval('Parc Prince-Rupert', '6245, rue de Prince-Rupert', 'BN', 'W'),
  laval('Parc-école Notre-Dame-du-Sourire', '230, rue des Sapins', 'N'),
  laval('Parc des Tilleuls', '7415, avenue des Tilleuls', 'B', 'W'),
  laval('Parc Rodolphe-Lavoie', '4890, rue Saint-Joseph', 'B', 'W'),
  rink({
    city: 'Laval',
    name: 'Centre de la Nature — patinoire sur le lac',
    slug: 'centre-de-la-nature-lac',
    address: '901, avenue du Parc',
    q: 'Centre de la nature, Laval, Québec',
    kind: 'lake',
    boards: 'none',
    cost: 'free',
    skate_rental: true,
    warming_house: true,
    sources: [LAVAL],
    hours_note: 'Daily 9:30 am-10 pm (2025-26).',
    notes: 'Skating on the lake: 18,500 m² (about 4.5 acres) of ice, with music. Skaters change in the basement of the restaurant chalet. Rental at the centre’s shop; sledges for skaters with reduced mobility can be booked.',
  }),
  rink({
    city: 'Laval',
    name: 'Centre de la Nature — patinoire avec bandes',
    slug: 'centre-de-la-nature-bandes',
    address: '901, avenue du Parc',
    q: 'Centre de la nature, Laval, Québec',
    kind: 'flooded',
    boards: 'full',
    size_ft: { length: 200, width: 85 },
    cost: 'free',
    skate_rental: true,
    sources: [LAVAL],
    hours_note: 'Daily 11:30 am-10 pm (2025-26).',
    notes: 'NHL-sized (the city gives 61 x 26 m).',
  }),
  laval('Parc Lagarde', '3538, rue Lagarde', 'M'),
  laval('Parc Val-des-Arbres', '3120, avenue de La Malbaie', 'B', 'E'),
  laval('Parc Saint-Victor', '650, rue de Beauport', 'B', 'W'),
  laval('Parc Saint-Ernest', '2430, rue De Meulles', 'B'),
  laval('Parc Saint-Maurice', '800, rue de Lourdes', 'B', 'W'),
  laval('Parc Roger-Provost', '265, boulevard Léger', 'B'),
  laval('Parc René-Patenaude', '80, rue Ouimet Est', 'B'),
  laval('Parc Curé-Coursol', '320, rue Richard', 'BN', 'W'),
  laval('Parc Dumas', '1774, rue de Berne', 'N', '', { hours: 'Supervised Fri 5:30-9 pm, Sat-Sun 8:30 am-4 pm.' }),
  laval('Parc Chopin', '1881, avenue Dumouchel', 'B', 'E'),
  laval('Parc Paul-Marcel-Maheu', '327, rue Montmorency', 'B', 'W'),
  laval('Parc Saint-Norbert', '560, 64e Avenue', 'B', 'W'),
  rink({
    city: 'Laval',
    name: 'Patinoire couverte du parc Pie-X',
    slug: 'parc-pie-x',
    address: '1175, rue du Val-Martin',
    kind: 'refrigerated',
    boards: 'full',
    pickup: true,
    sources: [LAVAL, LAVAL_PIEX],
    notes: 'A covered, refrigerated outdoor rink with boards. The park page lists hockey and skating. Online registration is required for some activities; the park lends skates, sticks and helmets.',
  }),
  laval('Parc Labelle', '1630, rue Hébert', 'M'),
  laval('Parc Saint-Martin', '4025, rue Gaboury', 'B', 'W'),
  laval('Parc du Sablon', '4919, 4e Rue', 'B'),
  laval('Parc Florent', '910, montée Gravel', 'B', 'E'),
  laval('Parc Jolibourg', '1350, rue du Relais', 'NM', '', { hours: 'Chalet open and rinks supervised Sat-Sun 9 am-4 pm.' }),
  laval('Parc Bigras', '886, chemin de la Fourche', 'B', 'W'),
  laval('Parc Laval-Ouest', '7189, 21e Avenue', 'BN', 'W'),
  laval('Berge aux Quatre-Vents', '925, rue Riviera', 'N', '', { hours: 'Chalet open and rink supervised Sat-Sun 9:30 am-6 pm.' }),
  laval('Parc du Moulin', '1125, montée du Moulin', 'BN', 'E'),
];

// ---------------------------------------------------------------------------
// Gatineau. The main page says lit for the "avec ou sans bandes" list only.
// Status lines on every list but the refrigerated one were last season's.
const GAT_HOURS = 'Daily 7 am-10 pm; closed during snowstorms.';
const GAT_GEAR = { B: 'A boarded rink', N: 'A rink without boards', BN: 'A boarded rink and one without boards', M: 'A rink with small wooden boards', R: 'An ice ring or skating lane' };

function gat(page, base = {}) {
  return (name, address, gear, { more, sources, ...rest } = {}) =>
    rink({
      city: 'Gatineau',
      name,
      address,
      sheets: gear === 'BN' ? 2 : 1,
      boards: gear.startsWith('B') ? 'full' : gear === 'M' ? 'low' : 'none',
      kind: 'flooded',
      cost: 'free',
      url: page.url,
      sources: sources ?? [page, GAT_MAIN],
      hours_note: GAT_HOURS,
      ...base,
      notes: join(`${GAT_GEAR[gear]}.`, base.tag, more),
      ...rest,
    });
}
const strip = ({ tag, ...r }) => r;

const gb = gat(GAT_BANDES, { lights: true });
const gc = gat(GAT_COMM, { hours_note: 'Set by the organization that runs it; closed during snowstorms.' });
const gpRaw = gat(GAT_PROX, { maintainer: 'volunteer' });
const gp = (name, address, gear, by, { more, ...rest } = {}) => gpRaw(name, address, gear, { more: join(by && `Looked after by ${by}.`, more), ...rest });
const ga = gat(GAT_ANNEAUX);

const BUTTON = 'The lights are on a push button';
const HEATED = 'A heated room is open to skaters at hours set by the group that runs it.';

const GATINEAU = [
  rink({
    city: 'Gatineau',
    name: 'Patinoire réfrigérée du parc des Cèdres',
    slug: 'parc-des-cedres',
    address: '1, rue Principale',
    q: 'Parc des Cèdres, Gatineau, Québec',
    kind: 'refrigerated',
    cost: 'free',
    cost_note: 'Skate rental CA$8.25, free with an Accès Gatineau + card.',
    skate_rental: true,
    phone: '819 243-2345 ext. 4417',
    sources: [GAT_REFRIG, GAT_MAIN],
    url: GAT_REFRIG.url,
    hours_note: 'Daily 9 am-9 pm. Listed open on Nov 23, 2026. (The city’s overview page says 10 pm.)',
    notes: 'In the parking lot of the Robert-Middlemiss pavilion, run by Vision Multi-Sport Outaouais. Helmets and skating supports free. Strollers Mon-Fri 10 am-2 pm only.',
  }),
  gb('Parc Belmont', '26, rue Belmont', 'BN', { more: `${BUTTON} on the community centre wall.` }),
  gb('Parc Front', '175, rue Front', 'BN', { more: 'In 2025-26 the light button was out of reach behind a construction site.' }),
  gb('Parc Jardins-Lavigne', '250, avenue du Bois-Franc', 'BN'),
  gb('Parc Kenneth-Lloyd', '26, rue Arthur-Whelan', 'B', { more: `${BUTTON} beside the chalet’s front door.` }),
  gb('Parc Lakeview', '39, promenade Crescent', 'BN', {
    sources: [GAT_BANDES, GAT_PROX, GAT_MAIN],
    warming_house: true,
    more: `${BUTTON} beside the chalet door. The unboarded rink is kept by the Terrasse Lakeview residents’ association. ${HEATED}`,
  }),
  gb('Parc Lucerne-Nord', '674, rue des Écureuils', 'B', { more: `${BUTTON} on the concrete service building.` }),
  gb('Parc du Renard', '35, rue du Renard', 'B', { more: `${BUTTON} on the light pole.` }),
  gb('Parc Beauchampville', '930, rue Georges', 'BN'),
  gb('Parc du 8 octobre 1906', '771, rue Maclaren Est', 'N'),
  gb('Parc de l’Oiseau-Bleu', '110, avenue de la Drave', 'BN'),
  gb('Parc des Vignobles', '449, rue Nobert', 'BN'),
  gb('Parc George-Étienne-Cartier', '36, rue de Savoie', 'N'),
  gb('Parc Joseph-H.-Maloney', '548, rue A.-Gibeault', 'BN'),
  gb('Parc La Vérendrye', '730, rue Main', 'BN', { more: 'The boarded rink was closed for all of 2025-26.' }),
  gb('Parc Laflèche', '181, rue de Lausanne', 'B', {
    sources: [GAT_BANDES, GAT_ANNEAUX, GAT_MAIN],
    more: `There are also ice rings and lanes. ${BUTTON} on the concrete shelter.`,
  }),
  gb('Parc Limbour', '23A, rue Saint-Alexandre', 'N'),
  gb('Parc Marcel-Gladu', '104, rue Du Barry', 'B', { more: `Permanent boards. ${BUTTON} on the shelter by the ball park.` }),
  gb('Parc Martin-Larouche', '984, rue Notre-Dame', 'B', { more: 'Permanent boards.' }),
  gb('Parc Pierre-Lafontaine', '251, rue Saint-Antoine', 'B', { maintainer: 'volunteer', more: `Looked after by the Pointe-Gatineau citizens’ association. ${BUTTON} on the right side of the chalet.` }),
  gb('Parc Pierre-Laporte', '489, rue Antoine', 'N'),
  gb('Parc Raymond-Madore', '160, rue des Fleurs', 'BN', { more: `${BUTTON} on the right side of the chalet.` }),
  gb('Parc Saint-René', '238, boulevard Saint-René Est', 'B', { sources: [GAT_BANDES, GAT_ANNEAUX, GAT_MAIN], more: 'There is also a skating lane.' }),
  gb('Parc Sanscartier', '5, rue Sanscartier', 'N'),
  gb('Parc Eugène-Sauvageau', '179, rue Mutchmore', 'B'),
  gb('Parc Bisson', '36A, rue Thérien', 'B', { maintainer: 'volunteer', more: 'Looked after by the association du parc de la Montagne.' }),
  gb('Parc Daniel-Johnson', '54, rue Tassé', 'BN'),
  gb('Parc des Hautes-Plaines', '479, boulevard des Hautes-Plaines', 'B', { maintainer: 'volunteer', more: 'Permanent boards. Looked after by the Hautes-Plaines residents’ association.' }),
  gb('Parc des Ormes', '32, rue des Ormes', 'B', { more: `${BUTTON} on the pole at the rink entrance.` }),
  gb('Parc du Plateau', '155, rue de l’Atmosphère', 'BN'),
  gb('Parc Larocque', '2, rue Fortier', 'BN', { maintainer: 'volunteer', more: `Looked after by the Hautes-Plaines association. The unboarded rink was closed for 2025-26. ${BUTTON} on the concrete service building.` }),
  gb('Parc Sainte-Bernadette', '40, rue Pilon', 'B', { warming_house: true, more: HEATED }),
  gb('Parc Saint-Jean-Bosco', '70, boulevard Saint-Joseph', 'B'),
  gb('Parc Valpin', '39, rue du Grand-Pré', 'B', { more: `Permanent boards. ${BUTTON} on the pole behind the rink.` }),
  gat(GAT_PUBLIC)('Parc Maclaren', '575, avenue de Buckingham', 'N', { restrooms: true, more: 'One of the city’s large public rinks, for free skating.' }),
  ga('Parc Chénier', '515, rue Jean-Chénier', 'R', { more: 'An ice ring, not a hockey rink.', notes: 'An ice ring, not a hockey rink.' }),
  gc('Parc Central', '205, rue de Bruxelles', 'B', { warming_house: true, more: 'Permanent boards. A heated trailer is open to skaters at hours set by the group that runs it.' }),
  gc('Parc Gilbert-Garneau', '80, rue Moreau', 'B', { more: 'Permanent boards.' }),
  gc('Parc Saint-Gérard', '1259, boulevard Maloney Est', 'B', { lights: true, more: `Permanent boards. ${BUTTON} on the pole by the splash pad.` }),
  gc('Parc Fontaine', '120, rue Charlevoix', 'B', { more: 'Permanent boards.' }),
  gc('Parc Jack-Eyamie', '40, rue du Bassin', 'B', { lights: true, more: `Permanent boards. ${BUTTON} on the baseball building.` }),
  gp('Parc Alain-Labonté', '510, rue du Caveau', 'N', 'the École du Vieux-Verger governing board', { more: 'Free skating only.' }),
  gp('Parc Woods', '81, rue Woods', 'BN', 'Glace Wychwood', { more: 'The boarded rink has permanent boards.' }),
  gp('Parc Robert-Stewart', '255, chemin Robert-Stewart', 'N', 'the Quartier Connaught residents’ association'),
  gp('Parc Desnoyers', '532, rue Jacques-Poulin', 'BN', 'Vision Multisports Outaouais', { warming_house: true, more: 'The boarded rink has permanent boards. A heated room is open to skaters.' }),
  gp('Collège Saint-Alexandre de la Gatineau', '2425, rue Saint-Louis', 'B', 'the college', { maintainer: 'private' }),
  gp('Parc de la Ferme Dalton', '199, montée Dalton', 'N', 'the Corporation d’aménagement de la rivière Blanche'),
  gp('Parc Henri-Dunant', '687, boulevard du Mont-Royal', 'M', 'the Carrefour de l’Hôpital residents’ association'),
  gp('Parc René-Lévesque', '288, chemin Lebaudy', 'BN', 'La Saga, a youth centre', { warming_house: true, more: HEATED }),
  gp('Parc Roberval', '140, rue de Roberval', 'M', 'the Bellevue-Nord residents’ association'),
  gp('École du Lac-des-Fées', '165, rue Bisson', 'N', 'the school', { hours_note: 'Open to the public from 5:30 pm on weekdays and all day on weekends.' }),
  gp('Parc des Deux-Ruisseaux', '22, rue du Tropique', 'N', 'the Plateau residents’ association', { more: 'Free skating only.' }),
  gp('Parc Desjardins', '1, rue Goyette', 'N', 'the Association de la Fraternité du secteur Fournier', { warming_house: true, more: HEATED }),
  gp('Parc des Trembles', '150, boulevard des Trembles', 'BN', 'the Ligue des voisins du Manoir des Trembles', { warming_house: true, more: HEATED }),
  gp('Parc du Dôme', '60, rue du Dôme', 'N', 'the École du Dôme governing board'),
  gp('École du Parc-de-la-Montagne', '15, rue Doucet', 'B', 'the school'),
  gp('Parc du Gabbro', '79, rue du Gabbro', 'N', 'the Hautes-Plaines residents’ association'),
  gp('Parc du Méridien', '16, rue du Méridien', 'N', 'the Plateau residents’ association', { more: 'Free skating only.' }),
  gp('Parc Jean-Dallaire', '31, rue Hanson', 'N', 'La Maison de l’Amitié'),
  gp('Parc Moussette', '361, boulevard Lucerne', 'N', 'the Val-Tétreau citizens’ association'),
  gp('Parc Saint-Dominique', '50, rue Gabriel-Lacasse', 'N', 'the Jardins Taché residents’ association'),
  gp('Parc de l’Érablière', '185, rue Des Samares', 'N', 'the Quartier du Ruisseau citizens’ association'),
  gp('Parc Gérard-Marchand', '101, rue d’Arizona', 'N', 'the parc Gérard-Marchand association'),
].map(strip);

// ---------------------------------------------------------------------------
// Longueuil. The winter page embeds a list of sites with no addresses; the arenas
// page adds which are four-season rinks (lit, boarded, free, 7 am to 11 pm).
// Places are geocoded by park name. P = patinoire, E = étang glacé (rond de glace).
function longueuil(name, gear, { four, kind = 'unknown', more, sources, ...rest } = {}) {
  const both = gear === 'PE';
  return rink({
    city: 'Longueuil',
    name,
    q: `${name}, Longueuil, Québec`,
    sheets: gear.length,
    boards: four ? 'full' : gear === 'E' ? 'none' : 'unknown',
    kind,
    cost: four ? 'free' : 'unknown',
    ...(four ? { lights: true, pickup: true } : {}),
    hours_note: four ? 'Daily 7 am-11 pm.' : undefined,
    notes: join(
      four && 'A four-season rink with lights and boards, for hockey and free skating; no booking.',
      both && 'The city also lists an ice pond (étang glacé).',
      gear === 'E' && 'An ice pond (étang glacé) for skating, with no rink listed.',
      more,
    ) || undefined,
    url: LONG_WINTER.url,
    sources: sources ?? [LONG_WINTER, LONG_STATE, ...(four ? [LONG_ICE] : [])],
    ...rest,
  });
}

const RENTAL = 'The park has an equipment rental shop. Chalet 9 am-8:30 pm when the ice is open (2025-26).';

const LONGUEUIL = [
  longueuil('Parc Jubilee', 'PE', { four: true, more: 'In Greenfield Park.' }),
  longueuil('Parc René-Veillet', 'P', { more: 'In Greenfield Park.' }),
  longueuil('Parc Alain-Forget', 'PE', { four: true }),
  longueuil('Parc Daniel-Johnson', 'PE', { address: '4840, rue Richard', q: '4840 rue Richard, Longueuil, Québec', sources: [LONG_WINTER, LONG_STATE, LONG_DJ] }),
  longueuil('Parc D.-E.-Joyal', 'P'),
  longueuil('Parc de la Cité', 'E', { more: RENTAL }),
  longueuil('Parc des Vétérans', 'PE', { four: true }),
  longueuil('Parc Gérard-Philipps', 'PE', { four: true }),
  longueuil('Parc Immaculée-Conception', 'PE', { four: true }),
  longueuil('Parc Marcel-Simard', 'P'),
  longueuil('Parc Pierre-Laporte', 'PE', { four: true }),
  longueuil('Parc Armand-Racicot', 'PE'),
  longueuil('Parc Catherine-Primot', 'E'),
  longueuil('Parc Christ-Roi', 'PE'),
  longueuil('Parc de Normandie', 'P'),
  longueuil('Parc Fonrouge', 'PE'),
  longueuil('Parc Génération', 'P', { four: true }),
  longueuil('Parc Gentilly Ouest', 'P', { four: true }),
  longueuil('Parc Laurier', 'P'),
  longueuil('Parc Laviolette', 'PE'),
  longueuil('Patinoire Bleu Blanc Bouge du parc Lionel-Groulx', 'P', {
    slug: 'bbb-lionel-groulx',
    q: 'Parc Lionel-Groulx, Longueuil, Québec',
    kind: 'refrigerated',
    four: true,
    cost: 'unknown',
    hours_note: 'Scheduled sessions; check the city’s timetable.',
    notes: 'Refrigerated, lit and boarded. Family hockey is for 13 and under and the adults with them. Unlike the other four-season rinks it is not listed as free and unbooked.',
    sources: [LONG_ICE, LONG_STATE],
    url: LONG_ICE.url,
  }),
  longueuil('Parc Marquette', 'P'),
  longueuil('Parc Michel-Chartrand', 'E', { more: RENTAL }),
  longueuil('Parc Thomas-Dubuc', 'P'),
].map((r) => Object.fromEntries(Object.entries(r).filter(([, v]) => v !== undefined)));

// ---------------------------------------------------------------------------
// Sherbrooke. Two list pages (boarded and not), both without addresses, so
// places are geocoded by park name. The FAQ answers for all of them: lit, and
// toilets. F = fixed boards, M = removable boards, S = surface, ring or pond.
const SHER_HOURS = 'Daily 10 am-9 pm, weather permitting.';
const SHER_GEAR = {
  F: 'A rink with fixed boards', M: 'A rink with removable boards', S: 'An ice surface without boards',
  FS: 'A rink with fixed boards and an ice surface without', MS: 'A rink with removable boards and an ice surface without',
  MMS: 'Two rinks with removable boards and an ice surface without', FMS: 'A rink with fixed boards, one with removable boards and an ice surface without',
};
function sher(name, gear, { more, q, ring, notes, ...rest } = {}) {
  const boarded = /[FM]/.test(gear);
  return rink({
    city: 'Sherbrooke',
    name,
    q: q ?? `${name}, Sherbrooke, Québec`,
    sheets: gear.length,
    boards: boarded ? 'full' : 'none',
    kind: 'flooded',
    lights: true,
    restrooms: true,
    phone: '819 821-5858',
    hours_note: SHER_HOURS,
    url: SHER.url,
    sources: [SHER, ...(boarded ? [SHER_BANDES] : []), ...(gear.includes('S') ? [SHER_SANS] : [])],
    notes: notes ?? join(`${SHER_GEAR[gear]}.`, ring && 'The unboarded ice is a ring.', more),
    ...rest,
  });
}
const CITIZEN = (weekday) => ({
  maintainer: 'volunteer',
  hours_note: `Mon-Fri ${weekday}-9 pm, Sat-Sun and holidays 10 am-9 pm.`,
  more: 'A citizens’ rink, kept by volunteers.',
});

const SHERBROOKE = [
  rink({
    city: 'Sherbrooke',
    name: 'Patinoire Bleu Blanc Bouge du parc Alfred-Élie-Dufresne',
    slug: 'bbb-alfred-elie-dufresne',
    q: 'Parc Alfred-Élie-Dufresne, Sherbrooke, Québec',
    kind: 'refrigerated',
    sheets: 2,
    boards: 'full',
    pickup: true,
    lights: true,
    restrooms: true,
    sources: [SHER, SHER_BANDES, SHER_SANS],
    hours_note: 'Mon-Fri 8:30 am-9:30 pm, weekends and school holidays 9 am-9:30 pm; free skating and hockey at set times.',
    notes: 'On rue Galt Ouest. Fixed boards, refrigerated; the city also lists an unboarded ice surface in the park. Skates, sticks and helmets lent free with ID (Mon-Fri 4:30-7:30 pm, Sat-Sun 10 am-7:30 pm).',
  }),
  sher('Base de plein air André-Nadeau', 'MMS'),
  sher('Lennoxville Elementary School (parc Centennial)', 'S', {
    slug: 'parc-centennial',
    q: 'Lennoxville Elementary School, Sherbrooke, Québec',
    hours_note: 'Mon-Fri 7-8:30 am and 4:30-9 pm; weekends and school holidays 10 am-9 pm.',
    notes: 'An ice ring on school grounds, kept by the city. School groups have priority on school days.',
  }),
  sher('Parc Adrien-Cambron', 'FS'),
  sher('Parc André-Viger', 'S', { notes: 'An ice ring, not a hockey rink.' }),
  sher('Parc Andrew-Sangster', 'MMS'),
  sher('Parc Atto-Beaver', 'MS'),
  sher('Parc Beaulieu', 'MS'),
  sher('Parc Belvédère', 'FS'),
  sher('Parc Bureau', 'M'),
  sher('Parc Central', 'FS'),
  sher('Parc Couturier', 'FS'),
  sher('Parc de la Saint-François', 'S', { notes: 'An ice ring, not a hockey rink.' }),
  sher('Parc de Ma-Villa', 'FS'),
  sher('Parc de Marie-Médiatrice', 'MS', CITIZEN('5')),
  sher('Parc de Saint-Alphonse-de-Liguori', 'FMS', { ring: true }),
  sher('Parc de Saint-Boniface', 'MS'),
  sher('Parc de Saint-Charles-Garnier', 'MS', CITIZEN('5:30')),
  sher('Parc des Deux-Ruisseaux', 'MS'),
  sher('Parc des Jardins-Fleuris', 'MS'),
  sher('Parc Desranleau', 'MS'),
  sher('Parc du Coeur-Immaculé-de-Marie', 'MS'),
  sher('Parc du Debonair', 'FS'),
  sher('Parc du Domaine-Howard', 'S', { kind: 'pond', notes: 'A frozen pond (étang glacé) kept for skating, without boards.' }),
  sher('Parc du Mi-Vallon', 'MS'),
  sher('Parc du Villageois', 'MS'),
  sher('Parc Ernest-Bergeron', 'MS'),
  sher('Parc Gilles-Charland', 'FS', { more: 'The city also names a skating trail here.' }),
  sher('Parc Jules-Richard', 'MS'),
  sher('Parc Maillé', 'MS'),
  sher('Parc Marie-Victorin', 'MS', CITIZEN('5')),
  sher('Parc Nault', 'FS', { ring: true }),
  sher('Parc Olivier-Chauveau', 'FS', CITIZEN('4:30')),
  sher('Parc Paul-Marin', 'FS'),
  sher('Parc Valère-Patoine', 'MS'),
];

// The house number is not in OpenStreetMap, or (the bare word "Québec" being the
// province too) a street of the same name elsewhere answered. The park by name
// is the right place, and each of these was checked against the borough the city lists.
const BY_NAME = {
  'ca-qc-montreal-bbb-de-mesy': 'Parc De Mésy, Montréal',
  'ca-qc-montreal-place-du-village': 'Place du Village, Montréal',
  'ca-qc-montreal-parc-molson': 'Parc Molson, Montréal',
  'ca-qc-montreal-parc-champdore': 'Parc Champdoré, Montréal',
  'ca-qc-montreal-parc-ovila-legare': 'Parc Ovila-Légaré, Montréal',
  'ca-qc-montreal-espace-faubourg-quebec': 'Espace Faubourg Québec, Montréal',
  'ca-qc-quebec-parc-ecole-sainte-odile': 'Parc Sainte-Odile, Ville de Québec',
  'ca-qc-quebec-parc-saint-denys': 'Parc Saint-Denys, Sainte-Foy, Québec',
  'ca-qc-quebec-parc-fenelon': 'Parc Fénélon, Sainte-Foy, Québec',
  'ca-qc-quebec-parc-raymond-de-rosa': 'Parc Raymond-De Rosa, Québec',
  'ca-qc-quebec-parc-saint-pierre': 'Parc Saint-Pierre, Charlesbourg',
  'ca-qc-quebec-parc-henri-casault': 'Parc Henri-Casault, Charlesbourg',
  'ca-qc-quebec-parc-montmorency': 'Parc Montmorency, Beauport',
  'ca-qc-quebec-parc-de-laccueil': "Parc de l'Accueil, Les Rivières, Québec",
  'ca-qc-quebec-parc-du-petit-bois': 'Parc du Petit-Bois, Québec',
  'ca-qc-quebec-parc-de-la-chanterelle': 'Parc de la Chanterelle, Val-Bélair',
  'ca-qc-quebec-parc-de-larc-en-ciel': "Parc de l'Arc-en-Ciel, Lac-Saint-Charles",
  'ca-qc-quebec-parc-roger-lemelin': 'Parc Roger-Lemelin, Québec',
  'ca-qc-quebec-parc-du-musee': 'Parc du Musée, Québec',
  'ca-qc-quebec-parc-saint-mathieu': 'Parc Saint-Mathieu, Sainte-Foy',
  'ca-qc-quebec-parc-saint-louis-de-france': "1591, rue du Sieur-D'Argenteuil, Québec",
  'ca-qc-quebec-parc-du-petit-village': 'Parc du Petit-Village, Beauport',
  'ca-qc-quebec-parc-du-pere-frederic': 'Parc du Père-Frédéric, Québec',
  'ca-qc-laval-parc-de-lespoir': 'Parc des Coccinelles, Laval',
  'ca-qc-laval-parc-legare': 'Parc Légaré, Laval',
  'ca-qc-laval-parc-pie-x': 'Parc Pie-X, Laval',
  'ca-qc-gatineau-parc-du-8-octobre-1906': 'Parc du 8-Octobre-1906, Buckingham',
  'ca-qc-gatineau-parc-des-ormes': 'Parc des Ormes, Gatineau',
  'ca-qc-gatineau-parc-robert-stewart': 'Parc Robert-Stewart, Gatineau',
  'ca-qc-gatineau-parc-valpin': 'Parc Valpin, Gatineau',
};

// Known, sourced and not placed. Built above like the rest, then held back.
const BLOCKED = {
  'ca-qc-montreal-parc-de-spalding':
    'The park is not in OpenStreetMap, and "7901, avenue Spalding" comes back as the whole street.',
  'ca-qc-quebec-plaines-dabraham':
    'The ring is not in OpenStreetMap and the city gives no street address; "Plaines d’Abraham" is a point for the whole plateau.',
  'ca-qc-longueuil-parc-catherine-primot': 'Not in OpenStreetMap; the city’s list gives no address.',
  'ca-qc-longueuil-parc-laviolette': 'Not in OpenStreetMap; the city’s list gives no address.',
  'ca-qc-longueuil-parc-de-normandie': 'The only Parc de Normandie in OpenStreetMap nearby is in Boucherville, another city; Longueuil’s list gives no address.',
};

const ALL = [...MONTREAL, ...QUEBEC, ...LAVAL_RINKS, ...GATINEAU, ...LONGUEUIL, ...SHERBROOKE];
const PARKED = ALL.filter((r) => BLOCKED[r.id]).map(({ q, ...r }) => ({ ...r, region: 'QC', country: 'CA', blocked_on: BLOCKED[r.id] }));

export const region = {
  file: 'ca-qc',
  region: 'QC',
  country: 'CA',
  timezone: 'America/Toronto',
  records: ALL.filter((r) => !BLOCKED[r.id]).map((r) => ({ ...r, q: BY_NAME[r.id] ?? r.q })),
  pending: PARKED,
};
