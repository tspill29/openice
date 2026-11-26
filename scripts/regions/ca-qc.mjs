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

// ===========================================================================
// The second six, added 2026-11-26: Saguenay, Lévis, Trois-Rivières,
// Terrebonne, Brossard, Repentigny. Every list is the city's own, read in French
// that day. Every city was between seasons: the lists are the ones the city has
// up now, and most still show last winter's "closed".
const READ2 = '2026-11-26';
const src2 = (name, url) => ({ name, url, retrieved: READ2 });

// ---------------------------------------------------------------------------
// Saguenay. One page lists every rink and ice ring by borough sector, with an
// address and a phone number. It says nothing about boards, how the ice is made
// or price. The loisirs page gives the hours, still the 2025-26 ones.
const SAG = src2('Ville de Saguenay — Patinoires extérieures', 'https://ville.saguenay.ca/activites-et-loisirs/sports-en-plein-air/installations-sportives/patinoires/exterieures');
const SAG_HOURS_PAGE = src2('Ville de Saguenay — Patinage libre extérieur', 'https://loisirs.saguenay.ca/cours-et-activites/activites-sportives-et-de-plein-air/sports-individuels/patinage-libre-exterieur');
const SAG_RINK_HOURS = 'Tue-Fri 5-9 pm (ice upkeep comes first 5-6 pm), Sat 10 am-4 pm and 6-9 pm, Sun 10 am-4 pm, closed Mon; school holidays 1-4 pm and 6-9 pm (2025-26).';
const SAG_RING_HOURS = 'Mon 11 am-4 pm and 6-9 pm, Tue-Fri 5-9 pm, Sat 10 am-4 pm and 6-9 pm, Sun 10 am-4 pm; school holidays 10 am-4 pm and 6-9 pm (2025-26).';
const SAG_HOCKEY = 'The city names it as a place for pickup hockey (hockey libre).';
function sag(sector, label, address, phone, { ring, both, hockey, name, more, ...rest } = {}) {
  return rink({
    city: 'Saguenay',
    name: name ?? (ring ? `Anneau de glace ${label}` : `Patinoire ${label}`),
    address,
    q: `${address}, Saguenay, Québec`,
    sheets: both ? 2 : 1,
    ...(ring ? { boards: 'none' } : {}),
    phone,
    hours_note: ring ? SAG_RING_HOURS : SAG_RINK_HOURS,
    ...(hockey ? { pickup: true } : {}),
    url: SAG.url,
    sources: [SAG, SAG_HOURS_PAGE],
    notes: join(`In the ${sector} sector.`, ring && 'An ice ring (anneau de glace), for skating.', both && 'An ice ring and a rink.', hockey && SAG_HOCKEY, more),
    ...rest,
  });
}

const SAGUENAY = [
  sag('Chicoutimi nord', 'Bon-Air', '246, rue Colbert', '418 698-3241'),
  sag('Chicoutimi nord', 'Maurice-Gauthier', '122, rue Saint-Émile', '418 698-3246'),
  sag('Chicoutimi nord', 'De la Colline', '701, rue Cabot', '581 234-3976'),
  sag('Chicoutimi nord', 'Élie', '100, rue Élie', '581 234-1417'),
  sag('Chicoutimi nord', 'Sainte-Anne', '46, rue Frontenac', '418 818-4266'),
  sag('Chicoutimi nord', 'Sainte-Claire', '420, rue Courcelette', '418 590-1768'),
  sag('Chicoutimi sud', 'Des Oiseaux et Desjardins', '1577, rue des Roitelets', '418 698-3235', {
    name: 'Anneau de glace et patinoire Des Oiseaux et Desjardins',
    both: true,
    q: 'Parc de la Rivière-du-Moulin, Saguenay, Québec',
    more: 'In the Parc de la Rivière-du-Moulin.',
  }),
  sag('Chicoutimi sud', 'Saint-Exupéry', 'voisine du 2117, rue Élisabeth-Riverin', '581 234-5466', { q: '2117, rue Élisabeth-Riverin, Saguenay, Québec', more: 'Next to 2117, rue Élisabeth-Riverin.' }),
  sag('Chicoutimi sud', 'Hamel, Fradette et Gobeil', '395, rue Jeanne-Leber', '418 698-3244'),
  sag('Chicoutimi sud', 'Jean-Béliveau', '535, rue Morin', '418 698-3245'),
  sag('Chicoutimi sud', 'Murdock', '815, rue Murdock', '418 818-3418'),
  sag('Chicoutimi sud', 'Place des Copains', '53-A, place des Copains', '418 698-3248', { q: '53, place des Copains, Saguenay, Québec' }),
  sag('Chicoutimi sud', 'André-Gagnon', '128, rue Louis-Francoeur', '581 234-1307'),
  sag('Chicoutimi sud', 'Rosaire-Gauthier', '700, rue Bégin', '581 306-1125', { ring: true }),
  sag('Chicoutimi sud', 'Saint-Antoine', '401, rue du Stade', '418 698-3216'),
  sag('Chicoutimi sud', 'Saint-Joachim', '180, rue Boily', '418 698-3225'),
  sag('Chicoutimi sud', 'Saint-Nom-de-Jésus', '850, rue Léonidas-Bélanger', '418 698-3251'),
  sag('Chicoutimi sud', 'Saint-Paul-Apôtre', '505, rue Saint-Augustin', '418 698-3224'),
  sag('Chicoutimi sud', 'Saint-Pierre', '2294, rang Saint-Pierre', '418 698-3223'),
  sag('Chicoutimi sud', 'Trois-Paliers', '250, rue Bois-de-Boulogne', '418 718-3295'),
  sag('Chicoutimi sud', 'Victor-Guimond', '1601, rue Victor-Guimond', '418 698-3239'),
  sag('Laterrière', 'De la batture Saint-Paul', '2682, chemin de la Batture-Saint-Paul', '581 234-4912'),
  sag('Laterrière', 'Du Belvédère', '5672, boulevard Talbot', '418 678-9471'),
  sag('Arvida', 'Dubose', '2430, rue Dubose', '418 290-3304'),
  sag('Arvida', 'Foyer des loisirs et de la culture', '1910, rue du Centre', '418 812-7498', { ring: true, name: 'Anneau de glace du Foyer des loisirs et de la culture' }),
  sag('Arvida', 'Jetté', '2555, rue Laferté', '418 818-6305'),
  sag('Arvida', 'Ghislain-Martineau', '2182, rue Bonneau', '418 540-1296'),
  sag('Arvida', 'Powell', '2896, rue Berthier', '418 699-6137'),
  sag('Arvida', 'Saint-Jacques', '2100, rue Gilbert', '581 574-0443', { ring: true }),
  sag('Arvida', 'Saint-Mathias', '2320, rue Poitras', '418 699-6064'),
  sag('Arvida', 'Saint-Philippe', '2157, rue Saint-Régis', '581 234-5863'),
  sag('Jonquière', 'Bleu Blanc Bouge', '2565, rue Saint-Dominique', '418 542-7536', {
    name: 'Patinoire Bleu Blanc Bouge du Patro de Jonquière',
    hockey: true,
    more: 'A Bleu Blanc Bouge rink at the Patro de Jonquière; the page does not say how the ice is made.',
  }),
  sag('Jonquière', 'Charente', '2533, rue de la Charente', '418 546-2376'),
  sag('Jonquière', 'Plateau Deschênes', '3163, rue du Roi-Georges', '418 818-6879'),
  sag('Jonquière', 'Hirondelles', '2520, rue Pelletier', '581 234-1574'),
  sag('Jonquière', 'Mousseau', '4135, rue de la Loire', '418 546-2379', { hockey: true }),
  sag('Jonquière', 'Peintres', '1840, rue Pellan', '418 546-2380', { hockey: true }),
  sag('Jonquière', 'Pie X', '3709, rue Saint-Michel', '418 546-2220', { hockey: true }),
  sag('Jonquière', 'Saint-Laurent', '2126, rue du Père-Lalemant', '581 234-2932', {
    hockey: true,
    more: 'Kept for free skating only during Saguenay en neige in February.',
  }),
  sag('Jonquière', 'Trefflé-Gauthier', '4155, rue des Saules', '581 234-5636', { hockey: true }),
  sag('Jonquière', 'Violette', '1936, rue des Tulipes', '418 818-1670'),
  sag('Kénogami', 'Saint-Alfred', '1789, rue Saint-François-Xavier', '418 546-2381'),
  sag('Lac-Kénogami', 'Paul-Roger-Cantin', "4239, chemin de l'Église", '418 319-3620'),
  sag('Shipshaw', 'du Centre communautaire de Shipshaw', '1983, rue de la Montagne', '418 818-0713'),
  sag('Shipshaw', 'du Centre multiservice de Shipshaw', '4100, rue des Ormes', '418 290-8846'),
  sag('La Baie', 'de l’École secondaire des Grandes-Marées', '1802, avenue John-Kane', '418 546-2377'),
  sag('La Baie', 'Érables', '942, rue des Érables', '581 234-4782'),
  sag('La Baie', 'du Parc du 150e', '3300, rue du Prince-Albert', '418 818-3504', { ring: true }),
  sag('La Baie', 'Gaston-Gagnon', '1535, rue Alexis-Simard', '418 697-5917'),
];

// ---------------------------------------------------------------------------
// Lévis. The place finder lists 40 sites under "patinoires extérieures", each
// with an address and a line saying what is there: "patinoire avec bandes"
// (full), "avec petites bandes" (low), "rond de glace" and "sentier glacé"
// (unboarded). The pages were updated in October 2026 and give hours; the city
// never says how its ice is made or what it costs.
const LEVIS_PAGE = src2('Ville de Lévis — Patinoires et arénas', 'https://levis.ca/fr/loisirs-et-communaute/sports-et-plein-air/patinoires-et-arenas');
const LEVIS_LIST = src2('Ville de Lévis — Trouver un lieu : patinoires extérieures', 'https://levis.ca/fr/trouver-un-lieu?types=patinoires-exterieures');
const LEVIS_LIEU = (name, slug) => src2(`Ville de Lévis — ${name}`, `https://levis.ca/fr/trouver-un-lieu/${slug}`);
const LV_HOURS = {
  A: 'Mon-Thu 6-9 pm, Fri 6-10 pm, Sat 10 am-10 pm, Sun 10 am-9 pm; also 1-6 pm on weekdays in the holidays, school days off and spring break.',
  B: 'Weekdays 3:30-10 pm, weekends 9 am-10 pm, split into set hours for free skating and for hockey; also from 1 pm on weekdays in the holidays and school days off. No attendant.',
  C: 'Evenings alternate free skating and pickup hockey in 90-minute blocks (6-10 pm), Saturday from 10 am; weekday afternoons in the holidays and school days off.',
  P: 'Weekdays 3:30-10 pm, weekends 9 am-10 pm. No attendant.',
};
const LV_GEAR = {
  B: { sheets: 1, boards: 'full', say: 'A rink with boards' },
  BR: { sheets: 2, boards: 'full', say: 'A rink with boards and an ice ring' },
  BS: { sheets: 2, boards: 'full', say: 'A rink with boards and an ice trail' },
  BLR: { sheets: 3, boards: 'full', say: 'A rink with boards, one with low boards, and an ice ring' },
  BLS: { sheets: 3, boards: 'full', say: 'A rink with boards, one with low boards, and an ice trail' },
  L: { sheets: 1, boards: 'low', say: 'A rink with low boards' },
  LL: { sheets: 2, boards: 'low', say: 'Two rinks with low boards' },
  LR: { sheets: 2, boards: 'low', say: 'A rink with low boards and an ice ring' },
  R: { sheets: 1, boards: 'none', say: 'An ice ring (rond de glace) for skating' },
  S: { sheets: 1, boards: 'none', say: 'An ice trail (sentier glacé) for skating' },
};
const LV_HUT = { C: 'A service chalet and an attendant part of the time.', T: 'A trailer and an attendant part of the time.', N: '' };
function levis(park, slug, address, gear, hut, hours, { priority, sector, hockey = !/^[RS]$/.test(gear), q, more, ...rest } = {}) {
  const g = LV_GEAR[gear];
  const name = `Patinoire extérieure - ${park}`;
  return rink({
    city: 'Lévis',
    name,
    slug: slugify(park),
    address,
    q: q ?? `${address}, Lévis, Québec`,
    sheets: g.sheets,
    boards: g.boards,
    ...(hockey ? { pickup: true } : {}),
    hours_note: LV_HOURS[hours],
    url: `https://levis.ca/fr/trouver-un-lieu/${slug}`,
    sources: [LEVIS_LIEU(name, slug), LEVIS_LIST, LEVIS_PAGE],
    notes: join(
      `${g.say}.`,
      LV_HUT[hut],
      sector && `In ${sector}.`,
      priority && 'A priority site: among the first opened at the start of the season and after a storm.',
      more,
    ),
    ...rest,
  });
}

const LEVIS = [
  levis('Parc André-Guay (des Peintres-Québécois)', 'patinoire-exterieure-parc-andre-guay', '7060, rue Ozias-Leduc', 'LR', 'T', 'A', { sector: 'Lévis' }),
  levis('Parc Bellevue', 'patinoire-exterieure-parc-bellevue', '2, rue Samuel-Bennett', 'BR', 'C', 'A', { sector: 'Lévis' }),
  levis('Parc Benoît-Letarte (des Plateaux)', 'patinoire-exterieure-parc-benoit-letarte-des-plateaux', '550, rue de la Sorbonne', 'BR', 'C', 'A', { sector: 'Saint-Nicolas' }),
  levis('Parc Champigny', 'patinoire-exterieure-parc-champigny', '871, avenue de Taniata', 'BS', 'C', 'A', { sector: 'Saint-Jean-Chrysostome', priority: true }),
  levis("Parc de l'Anse-Tibbits", 'patinoire-exterieure-parc-de-lanse-tibbits', '5197, rue Saint-Laurent', 'BLS', 'C', 'A', { sector: 'Lévis', priority: true }),
  levis("Parc de l'Envol", 'patinoire-exterieure-parc-de-lenvol', '1101, route des Rivières', 'BLR', 'C', 'A', { priority: true }),
  levis("Parc de l'Érablière", 'patinoire-exterieure-parc-de-lerabliere', "1415, rue de l'Érablière", 'B', 'C', 'C', { sector: 'Saint-Nicolas' }),
  levis("Parc de l'OTJ (de la Rivière)", 'patinoire-exterieure-parc-de-lotj', '3030, rue Louis-Philippe-Robitaille', 'BR', 'C', 'A', { sector: 'Charny', priority: true }),
  levis('Parc de la Paix', 'patinoire-exterieure-parc-de-la-paix', '34, rue du Mémorial', 'S', 'C', 'A', { sector: 'Lévis', priority: true }),
  levis('Parc de la Prairie (du Centre-ville)', 'patinoire-exterieure-parc-de-la-prairie-du-centre-ville', 'rue Arlette-Fortin', 'L', 'N', 'B', {
    sector: 'Saint-Jean-Chrysostome',
    q: 'Parc de la Prairie, Lévis, Québec',
  }),
  levis('Parc de la Pruchière', 'patinoire-exterieure-parc-de-la-pruchiere', '270, rue du Château', 'L', 'N', 'B', { sector: 'Saint-Nicolas' }),
  levis('Parc des Capucines (des Marguerites)', 'patinoire-exterieure-parc-des-capucines', '119, rue des Capucines', 'L', 'T', 'C', { sector: 'Lévis' }),
  levis('Parc des Compositeurs', 'patinoire-exterieure-parc-des-compositeurs', '1580, rue Mozart', 'L', 'N', 'B', { sector: 'Lévis' }),
  levis('Parc des Opales', 'patinoire-exterieure-parc-des-opales', '3658, rue des Opales', 'L', 'N', 'B', { sector: 'Lévis' }),
  levis('Parc des Outardes (Saint-Louis)', 'patinoire-exterieure-parc-des-outardes', '1060, rue des Outardes', 'L', 'N', 'B', { sector: 'Saint-Jean-Chrysostome' }),
  levis('Parc des Quatre-Saisons', 'patinoire-exterieure-parc-des-quatre-saisons', '1017, rue Alphonse-Ferland', 'BR', 'C', 'A', { sector: 'Saint-Jean-Chrysostome', priority: true }),
  levis('Parc du Capitaine-Tanguay', 'patinoire-exterieure-parc-du-capitaine-tanguay', '640, rue de Langelier', 'BR', 'C', 'A', { sector: 'Lévis' }),
  levis('Parc du Carrefour (Carrefour des Ponts)', 'patinoire-exterieure-parc-du-carrefour-2', 'accessible par la rue de la Mission', 'R', 'N', 'P', {
    q: 'Parc du Carrefour, Lévis, Québec',
    more: 'Reached from rue de la Mission.',
  }),
  levis('Parc du Christ-Roi', 'patinoire-exterieure-parc-du-christ-roi', '471, rue du Christ-Roi', 'BR', 'C', 'A', { sector: 'Lévis' }),
  levis("Parc du Domaine-de-l'Auberivière", 'patinoire-exterieure-parc-du-domaine-de-lauberiviere', '609, rue Nérée-Beauchemin', 'BR', 'C', 'A', { sector: 'Lévis' }),
  levis('Parc du Domaine-des-Bois (des Lierres)', 'patinoire-exterieure-parc-du-domaine-des-bois', '3970, rue des Lierres', 'L', 'N', 'B', { sector: 'Pintendre' }),
  levis("Parc du Lac-Baie-d'Or", 'patinoire-exterieure-parc-du-lac-baie-dor', '647, rue Pierre-Bédard', 'BR', 'C', 'A', { sector: 'Pintendre' }),
  levis('Parc du Paysan', 'patinoire-exterieure-parc-du-paysan', 'rue Leduc', 'LL', 'N', 'P', { sector: 'Saint-Romuald', q: 'Parc du Paysan, Lévis, Québec' }),
  levis('Parc école Saint-Dominique (Bienville)', 'patinoire-exterieure-parc-ecole-saint-dominique-bienville', '105, rue Jean-XXIII', 'B', 'C', 'C'),
  levis('Parc Ian-Breakey', 'patinoire-exterieure-parc-ian-breakey', '10, avenue Brassard Nord', 'BR', 'C', 'A', { sector: 'Sainte-Hélène-de-Breakeyville', priority: true }),
  levis('Parc Jean-Dumets', 'patinoire-exterieure-parc-jean-dumets', '1452, rue des Pionniers', 'BLR', 'T', 'A', { sector: 'Saint-Nicolas' }),
  levis('Parc Lamartine', 'patinoire-exterieure-parc-lamartine', '31, rue Lamartine', 'BLR', 'C', 'A', { sector: 'Lévis', priority: true }),
  levis('Parc Laverdure (Mercier)', 'patinoire-exterieure-parc-laverdure', '4, rue Mercier', 'BLR', 'C', 'A', { sector: 'Lévis', priority: true }),
  levis('Parc Lavoisier', 'patinoire-exterieure-parc-lavoisier', '1683, rue Lavoisier', 'BR', 'C', 'A', { sector: 'Saint-Romuald', priority: true }),
  levis('Parc Ludger-Bastien', 'patinoire-exterieure-parc-ludger-bastien', '9, route du Pont', 'BR', 'T', 'A', { sector: 'Saint-Étienne-de-Lauzon', priority: true }),
  levis('Parc Maréchal-Joffre', 'patinoire-exterieure-parc-marechal-joffre', '6273, rue des Airelles', 'B', 'C', 'C', { sector: 'Charny' }),
  levis('Parc Olympique', 'patinoire-exterieure-parc-olympique', '807, rue Olympique', 'BLR', 'C', 'A', { sector: 'Pintendre', priority: true }),
  levis('Parc Philippe Laberge (des Grandes-Pointes)', 'patinoire-exterieure-parc-philippe-laberge-des-grandes-pointes', '44, rue du Bon-Accueil', 'BLR', 'C', 'A', { sector: 'Saint-Étienne-de-Lauzon', priority: true }),
  levis('Parc Renaud-Maillette', 'patinoire-exterieure-parc-renaud-maillette', '1325, rue de Saint-Denis', 'BR', 'C', 'A', { sector: 'Saint-Rédempteur', priority: true }),
  levis('Parc Saint-Télesphore', 'patinoire-exterieure-parc-saint-telesphore', '290, rue Ernest-Bégin', 'B', 'C', 'C', { sector: 'Saint-Romuald' }),
  levis('Parc Soleil', 'patinoire-exterieure-parc-soleil', '897, rue du Rocher', 'BR', 'C', 'A', { sector: 'Saint-Nicolas' }),
  levis('Parc Turcotte', 'patinoire-exterieure-parc-turcotte', '85, rue du Grand-Tronc', 'BLR', 'C', 'A', { sector: 'Saint-Rédempteur', priority: true }),
  levis('Parc-école Sainte-Marie', 'patinoire-exterieure-parc-ecole-sainte-marie', '15, rue Létourneau', 'B', 'C', 'C'),
  levis('Patro de Lévis', 'patinoire-exterieure-patro-de-levis', '6150, rue Saint-Georges', 'L', 'N', 'B', { phone: '418 833-4477' }),
  rink({
    city: 'Lévis',
    name: 'Sentier glacé réfrigéré - Parc Champigny',
    slug: 'sentier-refrigere-parc-champigny',
    address: '871, avenue Taniata',
    q: '871, avenue de Taniata, Lévis, Québec',
    kind: 'refrigerated',
    boards: 'none',
    warming_house: true,
    restrooms: true,
    hours_note: 'Daily 10 am-12:30 pm, 2-5 pm and 6:30-9 pm; closed for resurfacing in between. Open from late November in 2026.',
    url: 'https://levis.ca/fr/trouver-un-lieu/sentier-glace-refrigere-parc-champigny',
    sources: [LEVIS_LIEU('Sentier glacé réfrigéré - Parc Champigny', 'sentier-glace-refrigere-parc-champigny'), LEVIS_LIST],
    notes: 'A refrigerated skating trail of about 600 m (1,970 ft), with a short and a long loop. Heated trailer, toilets, free loan of skating aids, strollers allowed, wood-fire rest areas. In Saint-Jean-Chrysostome.',
  }),
];

// ---------------------------------------------------------------------------
// Trois-Rivières. The outdoor rinks page (updated 2026-11-17) names 23 city
// sites and the Bleu Blanc Bouge rink, but gives no addresses: placed by park
// name. It describes flooding (arrosage) the ice. It does not say which rinks
// have boards, nor any price.
const TR = src2('Ville de Trois-Rivières — Patinoires extérieures', 'https://www.v3r.net/activites-et-loisirs/installations-sportives-et-recreatives/patinoires-exterieures');
const TR_HOURS = 'Mon-Fri 4-9 pm; Sat, Sun and school days off 1-9 pm. Ice state posted around 11 am on weekdays.';
const tr = (name, park, { kind = 'flooded', more, hours_note = TR_HOURS, ...rest } = {}) =>
  rink({ city: 'Trois-Rivières', name, q: `${park}, Trois-Rivières, Québec`, kind, hours_note, url: TR.url, sources: [TR], notes: more, ...rest });

const TROIS_RIVIERES = [
  tr('Patinoire du parc Claude Champoux', 'Parc Claude-Champoux'),
  tr('Patinoire du parc Corbeil', 'Parc Corbeil'),
  tr('Patinoire du parc des Ormeaux', 'Parc des Ormeaux'),
  tr('Patinoire du parc Frontenac', 'Parc Frontenac', { more: 'At école Notre-Dame-du-Rosaire.' }),
  tr('Patinoire du parc Jean-Béliveau', 'Parc Jean-Béliveau'),
  tr('Étang du parc Jean-Guy Talbot', 'Parc Jean-Guy-Talbot', {
    kind: 'unknown',
    boards: 'none',
    hours_note: 'Daily 4-9 pm.',
    more: 'A skating pond (étang) the city keeps; it does not say how the ice is made.',
  }),
  tr('Patinoire du parc Jean-Marie-Beaudoin', 'Parc Jean-Marie-Beaudoin'),
  tr('Patinoire du parc Jean-Perron', 'Parc Jean-Perron'),
  tr('Patinoire du parc Lambert', 'Parc Lambert'),
  tr('Sentier glacé du parc Laviolette', 'Parc Laviolette', { boards: 'none', more: 'An ice trail (sentier glacé), for skating; no hockey.' }),
  tr('Patinoire du parc Lemire', 'Parc Lemire'),
  tr('Patinoire du parc Marion', 'Parc Marion'),
  tr('Patinoire du parc Norbert', 'Parc Norbert'),
  tr('Patinoire du parc Rochefort', 'Parc Rochefort'),
  tr('Patinoire du parc Roger-Guilbault', 'Parc Roger-Guilbault'),
  tr('Patinoire du parc Sainte-Marguerite', 'Parc Sainte-Marguerite'),
  tr('Patinoire du parc d’Anjou', "Parc d'Anjou"),
  tr('Patinoire du parc de l’école les Terrasses', 'École Les Terrasses'),
  tr('Patinoire du parc de l’école le P’tit bonheur', "École Le P'tit Bonheur"),
  tr('Patinoire du parc de l’école Saint-Michel', 'École Saint-Michel'),
  tr('Patinoire du parc de la Terre-des-Loisirs', 'Parc de la Terre-des-Loisirs'),
  tr('Patinoire du parc des Sarcelles', 'Parc des Sarcelles'),
  tr('Patinoire du parc des Seigneurs', 'Parc des Seigneurs'),
  tr('Patinoire réfrigérée BLEU BLANC BOUGE', 'Parc du Cardinal-Roy', {
    slug: 'bleu-blanc-bouge',
    kind: 'refrigerated',
    boards: 'full',
    pickup: true,
    size_ft: { length: 200, width: 85 },
    hours_note: 'Daily 9 am-9 pm in set blocks: free skating, family hockey (13 and under), youth hockey and open hockey; schools have the ice some weekday mornings. No booking needed.',
    more: 'A refrigerated rink built to NHL dimensions by the Canadiens’ children’s foundation, in Parc du Cardinal-Roy.',
  }),
];

// ---------------------------------------------------------------------------
// Terrebonne. The per-rink list lives on an ArcGIS map that is switched off
// between seasons ("Hors saison"), so only the parks the city's own page names
// are here: the ten in its 2025-26 table of surfaces kept and dropped, less
// Des Mésanges (nothing kept), and the three asphalt roller-hockey pads it floods.
// The page describes the flooding. It does not say which rinks have boards.
const TB = src2('Ville de Terrebonne — Patinoires extérieures', 'https://terrebonne.ca/patinoires-exterieures');
const TB_HOURS = 'Lights 4:30-10:30 pm daily. Chalets and toilets, where there are any: Mon-Thu 4:30-9 pm, Fri 4:30-9:30 pm, Sat 10 am-9:30 pm, Sun 10 am-9 pm; Dec. 24-Jan. 2 10 am-6 pm.';
const tb = (park, more) =>
  rink({
    city: 'Terrebonne',
    name: `Patinoire du parc ${park}`,
    q: `Parc ${park}, Terrebonne, Québec`,
    kind: 'flooded',
    lights: true,
    hours_note: TB_HOURS,
    url: TB.url,
    sources: [TB],
    notes: more,
  });

const TERREBONNE = [
  tb('de l’Île-des-Lys', 'The city dropped the ice trail here for 2025-26 and kept the rink.'),
  tb('Daunais', 'The city dropped the ice ring here for 2025-26 and kept the rink.'),
  tb('Charles-Bruneau', 'The city dropped the ice trail here for 2025-26 and kept the rink.'),
  tb('de l’Arc-en-Ciel', 'The city dropped the ice trail here for 2025-26 and kept the rink.'),
  tb('Louis-Laberge', 'The city dropped the ice trail here for 2025-26 and kept the rink.'),
  tb('du Castelet', 'The city dropped the ice ring here for 2025-26 and kept the rink.'),
  tb('des Vignes', 'The city dropped the ice ring here for 2025-26 and kept the rink.'),
  tb('Gérôme', 'The city dropped the ice trail here for 2025-26 and kept the rink.'),
  tb('du Gouffre', 'The rink is kept; the city’s table lists the ice trail as changed, without saying how.'),
  tb('de l’Engoulevent', 'Ice made on an asphalt roller-hockey pad, which cracks more readily than ice on grass.'),
  tb('des Vignobles', 'Ice made on an asphalt roller-hockey pad, which cracks more readily than ice on grass.'),
  tb('Marcel-De La Sablonnière', 'Ice made on an asphalt roller-hockey pad, which cracks more readily than ice on grass.'),
];

// ---------------------------------------------------------------------------
// Brossard. Ten "patinoires avec bandes" (the activity page says all ten have
// boards and pickup hockey is allowed on them only), with ice ponds (étangs
// glacés) and rings beside most; each rink's own page gives the address. No
// price, nothing on how the ice is made.
const BR_STATE = src2('Ville de Brossard — Arénas et patinoires extérieures', 'https://brossard.ca/etat-des-installations-arenas-et-patinoires/');
const BR_LIBRE = src2('Ville de Brossard — Patinage libre extérieur', 'https://brossard.ca/activites-sportives/patinage-libre-exterieur/');
const BR_LIEU = (name, path) => src2(`Ville de Brossard — ${name}`, `https://brossard.ca/lieux/${path}/`);
const BR_EXTRA = { E: 'an ice pond (étang glacé)', A: 'a frozen ring (anneau gelé)', AE: 'a ring and ice pond' };
const br = (park, path, address, extra, { title = `Patinoire avec bandes – ${park}`, more } = {}) =>
  rink({
    city: 'Brossard',
    name: title,
    slug: slugify(park),
    address,
    q: `${address}, Brossard, Québec`,
    sheets: extra ? 2 : 1,
    boards: 'full',
    pickup: true,
    url: `https://brossard.ca/lieux/${path}/`,
    sources: [BR_LIEU(title, path), BR_STATE, BR_LIBRE],
    notes: join(`A boarded rink, open to pickup hockey${extra ? `, and ${BR_EXTRA[extra]} for skating` : ''}.`, more),
  });

const BROSSARD = [
  br('Parc Saint-Alphonse', 'parc-saint-alphonse/patinoire-avec-bandes-parc-saint-alphonse', '2500, avenue Athènes', 'E'),
  br('Parc Briand', 'parc-briand/patinoire-avec-bandes-parc-briand', '5595, rue Briand', 'E'),
  br('Parc Vanier', 'parc-vanier/patinoire-parc-vanier', '3500, rue Bréard', 'A'),
  br('Parc Poly-aréna', 'patinoire-avec-bandes-poly-arena', '3085, boulevard de Rome', 'E', { more: 'A service chalet on site.' }),
  br('Parc Olympia', 'parc-olympia/patinoire-avec-bandes-parc-olympia', '3755, rue Olympia', 'E'),
  br('Parc Victorin', 'parc-victorin/patinoire-avec-bandes-parc-victorin', '1025, avenue Pothier', 'E'),
  br('Parc Roger', 'parc-roger/patinoire-avec-bandes-parc-roger', '850, rue Robert', 'E'),
  br('Parc Sorbonne', 'parc-sorbonne/patinoire-exterieure-parc-sorbonne', '8405, avenue Sorbonne', 'AE', { title: 'Patinoire extérieure – Parc Sorbonne' }),
  br('Parc Champlain', 'parc-champlain/patinoire-avec-bandes-parc-champlain', '1745, rue Therrien'),
  br('Parc Trahan', 'parc-trahan/patinoire-exterieure-parc-trahan', '7575, avenue Trahan', 'AE', { title: 'Patinoire extérieure – Parc Trahan' }),
  rink({
    city: 'Brossard',
    name: 'Anneau gelé – Parc Bioparc (Centre de plein air)',
    slug: 'bioparc',
    address: '6195, chemin des Prairies',
    boards: 'none',
    url: 'https://brossard.ca/lieux/anneau-gele-bioparc-centre-de-plein-air/',
    sources: [BR_LIEU('Anneau gelé – Parc Bioparc (Centre de plein air)', 'anneau-gele-bioparc-centre-de-plein-air'), BR_STATE],
    notes: 'A frozen ring for skating at the outdoor centre, which has a service chalet and sledding hills.',
  }),
];

// ---------------------------------------------------------------------------
// Repentigny. The arenas-and-rinks page says access is free and the surfaces
// are flooded day and night; its rink-state table (fed by the city's ArcGIS
// layer) gives each park's surfaces: "Bandes" (boarded), "Rond", "Anneau",
// "Sentier". A "Butte" is a sledding hill and is left out. Chalet hours are the
// supervised hours the page gives.
const REP = src2('Ville de Repentigny — Arénas et patinoires', 'https://repentigny.ca/culture-loisirs/sports/arenas-patinoires');
const REP_FEED = src2('Ville de Repentigny — État des patinoires (couche de la page)', 'https://services1.arcgis.com/8Pk4EchG5TkSh4AO/ArcGIS/rest/services/patinoires_ext_point_vue/FeatureServer/1');
const REP_STD = 'Chalet supervised Mon-Thu 3:30-9 pm, Fri 3:30-10 pm, Sat 10 am-10 pm, Sun 10 am-9 pm.';
const REP_LATE = 'Chalet supervised Mon-Thu 3:30-9 pm, Fri 3:30-10 pm, Sat 1-10 pm, Sun 1-9 pm.';
const REP_SAY = { B: 'a boarded rink', R: 'an ice ring', A: 'a skating loop (anneau)', S: 'a skating trail' };
function rep(park, gear, { hours = REP_STD, dark, music, q, more, ...rest } = {}) {
  const parts = gear.split('');
  const said = parts.map((p) => REP_SAY[p]);
  const list = said.length > 1 ? `${said.slice(0, -1).join(', ')} and ${said.at(-1)}` : said[0];
  return rink({
    city: 'Repentigny',
    name: `Parc ${park}`,
    q: q ?? `Parc ${park}, Repentigny, Québec`,
    sheets: parts.length,
    boards: parts.includes('B') ? 'full' : 'none',
    kind: 'flooded',
    cost: 'free',
    ...(dark ? { lights: false } : {}),
    hours_note: hours ?? undefined,
    url: REP.url,
    sources: [REP, REP_FEED],
    notes: join(`${list[0].toUpperCase()}${list.slice(1)}.`, dark && 'Not lit.', music && 'Music on the ice.', more),
    ...rest,
  });
}

const REPENTIGNY = [
  rep('Claudel', 'A', { dark: true, hours: null, more: 'No chalet.' }),
  rep('Desrosiers', 'BA', { hours: REP_LATE }),
  rep('Entramis', 'RA', { dark: true, hours: null, more: 'No chalet.' }),
  rep('Frédéric-Coiteux', 'B', { music: true }),
  rep('de l’Île-Lebel', 'S', {
    kind: 'unknown',
    hours: null,
    music: true,
    q: "Parc de l'Île-Lebel, Repentigny, Québec",
    more: 'The city sends skaters to parcilelebel.qc.ca or 450 841-3264 for hours.',
  }),
  rep('Jean-Claude-Crevier', 'BA', { music: true }),
  rep('Laforest', 'BR'),
  rep('Larochelle', 'BA'),
  rep('de la Tourterelle', 'A', { dark: true, hours: 'Chalet supervised Mon-Thu 6:15-9 pm, Fri 6:15-10 pm, Sat 1-10 pm, Sun 1-9 pm.' }),
  rep('Marie-Soleil-Tougas', 'BA', { music: true }),
  rep('Maurice-Richard', 'BA', { music: true }),
  rep('des Moissons', 'BA', { more: 'A heated portable toilet.' }),
  rep('du Moulin', 'BA'),
  rep('de la Paix', 'R', { dark: true, hours: null, more: 'No chalet.' }),
  rep('Rivest', 'BR', { more: 'The changing room is in the new chalet by the pool.' }),
  rep('de la Seigneurie', 'BR', { hours: REP_LATE }),
];

// ---------------------------------------------------------------------------
// Drummondville. The outdoor rinks page sends skaters to the city's ArcGIS map
// for the list; its layer gives each rink's type ("Patinoire (grande bande)",
// a boarded rink), address, lights, chalet and hours. "PetiteSurface: Oui" is a
// second, small surface beside the rink. The two refrigerated rinks and the two
// ice trails have pages of their own. No price anywhere; nothing on how the
// neighbourhood ice is made.
const DRM_BASE = 'https://www.drummondville.ca/culture-loisirs-et-sports/loisirs-et-sports/installations/arenas-patinoires';
const DRM_EXT = src2('Ville de Drummondville — Patinoires extérieures', `${DRM_BASE}/patinoires-exterieures/`);
const DRM_MAP = src2(
  'Ville de Drummondville — Carte des arénas, patinoires et sentiers (couche Patinoire extérieure)',
  'https://services2.arcgis.com/KA7KPpSUStuHLY6U/arcgis/rest/services/Patinoire_ext%C3%A9rieure_vue/FeatureServer/2',
);
const DRM_TRAILS = src2('Ville de Drummondville — Sentiers glacés', `${DRM_BASE}/sentiers-glaces/`);
const DRM_STD = 'Mon-Fri 4-9 pm; Sat, Sun and school holidays noon-5 pm and 6-9 pm.';
const DRM_COLD = 'Set periods of free skating and free hockey daily; parent-and-child hockey Sat and Sun mornings. Building open Mon-Fri noon-9 pm, Sat and Sun 9:30 am-9 pm.';
function drm(name, address, { small = true, hours = DRM_STD, more, ...rest } = {}) {
  return rink({
    city: 'Drummondville',
    name,
    address,
    sheets: small ? 2 : 1,
    boards: 'full',
    lights: true,
    hours_note: hours,
    url: DRM_EXT.url,
    sources: [DRM_EXT, DRM_MAP],
    notes: join(`A boarded rink${small ? ', with a small second surface beside it' : ''}. The city map lists a chalet.`, more),
    ...rest,
  });
}
const drmCold = (name, page, address, q, where) =>
  rink({
    city: 'Drummondville',
    name,
    address,
    q,
    kind: 'refrigerated',
    pickup: true,
    warming_house: true,
    restrooms: true,
    skate_rental: true,
    hours_note: DRM_COLD,
    url: `${DRM_BASE}/${page}/`,
    sources: [src2(`Ville de Drummondville — ${name} (patinoire réfrigérée)`, `${DRM_BASE}/${page}/`)],
    notes: `A refrigerated rink${where}. Skates, helmets with cages and skating aids are lent; helmets are compulsory during hockey.`,
  });
const drmTrail = (name, slug, address, q, hours, what) =>
  rink({
    city: 'Drummondville',
    name,
    slug,
    address,
    q,
    boards: 'none',
    lights: true,
    warming_house: true,
    restrooms: true,
    pickup: false,
    hours_note: hours,
    url: DRM_TRAILS.url,
    sources: [DRM_TRAILS, DRM_MAP],
    notes: `${what} Free skating only. Skating aids lent.`,
  });

const DRUMMONDVILLE = [
  drmCold('Patinoire de la Seigneurie', 'patinoire-de-la-seigneurie', '2500, rue de l’Intendant', "2500 rue de l'Intendant, Drummondville, Québec", ''),
  drmCold('Patinoire Victor-Pepin', 'patinoire-victor-pepin', '269, rue Lindsay', undefined, ' downtown'),
  drmTrail(
    'Sentier glacé du parc de la Seigneurie',
    'sentier-parc-de-la-seigneurie',
    '2500, rue de l’Intendant',
    "2500 rue de l'Intendant, Drummondville, Québec",
    'Mon-Fri noon-9 pm; Sat and Sun 9:30 am-9 pm.',
    'An ice trail of two connected loops, about 200 m (660 ft).',
  ),
  drmTrail(
    'Sentier glacé du parc Bellevue',
    'sentier-parc-bellevue',
    '570, 101e Avenue',
    undefined,
    'Mon-Fri 4-9 pm; Sat and Sun noon-5 pm and 6-9 pm.',
    'An ice trail of about 550 m (1,800 ft).',
  ),
  drm('Patinoire Guillemette', '1100, rue Victorin', {
    small: false,
    hours: 'Mon-Fri 3-9 pm (Tue from 4:15 pm); Sat, Sun and school holidays 10 am-9 pm.',
    more: 'The map also shows a skating path.',
  }),
  drm('Patinoire Gérard-Perron', '138, rue St-Albert', { pickup: false, more: 'Boot hockey only (hockey bottine), per the city map.' }),
  drm('Patinoire Jean-Gamelin', null, {
    q: 'Parc Jean-Gamelin, Drummondville, Québec',
    hours: 'Mon-Fri 5-9 pm; Sat, Sun and school holidays 10 am-9 pm.',
    more: 'At the corner of rue Principale and rue Chantal.',
  }),
  drm('Patinoire Simard', '4755, rue Simard'),
  drm('Patinoire St-Georges', '2343, rue Raphaël-Nolet', { more: 'The map also shows a skating path.' }),
  drm('Patinoire Christ-Roi', '860, 112e Avenue'),
  drm('Patinoire St-Jean-Baptiste', '114, 18e Avenue'),
  drm('Patinoire Frank-Gougeon', '116, rue des Lilas'),
  drm('Patinoire Michel-Houle', null, {
    q: 'Parc Michel-Houle, Drummondville, Québec',
    hours: 'Mon-Fri 4:15-9:15 pm; Sat and Sun 11 am-8 pm; school holidays noon-9 pm.',
    more: 'At the corner of rue Michel-Houle and rue Tessier.',
  }),
  drm('Patinoire Boisbriand', '1080, rue Clair'),
  drm('Patinoire des Bénévoles', '2750, boul. Mercure', { q: '2750 boulevard Mercure, Drummondville, Québec' }),
  drm('Patinoire Joly', '400, rue Joly'),
  drm('Patinoire Boivin', '2220, rue St-Denis'),
  drm('Patinoire Jardin-des-Galeries', '1530, rue d’Athène', {
    small: false,
    q: 'Parc du Jardin-des-Galeries, Drummondville, Québec',
    notes: 'A boarded rink. The city map lists no chalet.',
  }),
];

// ---------------------------------------------------------------------------
// Saint-Jérôme. The outdoor rinks page lists every site with what is on it
// ("patinoire de hockey"), whether it has a pavillon and whether staff are
// there, and says access is free and every rink is lit. The Bleu Blanc Bouge
// rink is refrigerated and roofed, on a page of its own.
const SJ = src2('Ville de Saint-Jérôme — Patinoires extérieures', 'https://www.vsj.ca/installations-sportives/patinoires-exterieures/');
const SJ_BBB = src2('Ville de Saint-Jérôme — Patinoire Bleu Blanc Bouge', 'https://www.vsj.ca/installations-sportives/patinoire-bleu-blanc-bouge/');
const SJ_PAV = 'Pavilion usually open Mon-Fri 5-10 pm, Sat and Sun 11 am-10 pm.';
function sj(park, address, { pav, staff, school, hockey = 1, ring, q, more, ...rest } = {}) {
  const what = ring ? `${hockey} hockey rinks and an ice ring` : hockey > 1 ? `${hockey} hockey rinks` : 'a hockey rink';
  return rink({
    city: 'Saint-Jérôme',
    name: park,
    address,
    q: q ?? `${address}, Saint-Jérôme, Québec`,
    sheets: hockey + (ring ? 1 : 0),
    boards: 'full',
    cost: 'free',
    lights: true,
    pickup: true,
    warming_house: pav,
    hours_note: join(school && `Used by the school Mon-Fri 8 am-${school}.`, pav && SJ_PAV) || undefined,
    url: SJ.url,
    sources: [SJ],
    notes: join(`${what[0].toUpperCase()}${what.slice(1)}.`, staff ? 'Staffed.' : 'No attendant.', more),
    ...rest,
  });
}

const SAINT_JEROME = [
  sj('École primaire Mariboisé', '195, rue Duvernay', { pav: false, school: '5 pm' }),
  sj('École secondaire des Studios', null, {
    pav: false,
    school: '5 pm',
    q: 'École secondaire des Studios, Saint-Jérôme, Québec',
    more: 'The city gives no address.',
  }),
  sj('École secondaire Émilien-Frenette', '109, rue Marie-Victorin', { pav: false, school: '5 pm' }),
  sj('Parc de La Salette', '999, rue de l’Église', { pav: true, school: '4 pm', q: "999 rue de l'Église, Saint-Jérôme, Québec" }),
  sj('Parc de la Source', '450, boulevard de La Salette', { pav: true, staff: true, school: '4 pm' }),
  sj('Parc des Eaux-Vives', null, { pav: false, q: 'Parc des Eaux-Vives, Saint-Jérôme, Québec', more: 'On rue des Eaux-Vives; no house number given.' }),
  rink({
    city: 'Saint-Jérôme',
    name: 'Parc du boulevard Lafontaine',
    address: '2108, boul. Lafontaine',
    q: '2108 boulevard Lafontaine, Saint-Jérôme, Québec',
    cost: 'free',
    lights: true,
    pickup: false,
    warming_house: true,
    hours_note: SJ_PAV,
    url: SJ.url,
    sources: [SJ],
    notes: 'Free skating only; hockey not allowed. No attendant.',
  }),
  sj('Parc du Lac-Claude', '1052, rue de la Canardière', { pav: true, q: 'Parc du Lac-Claude, Saint-Jérôme, Québec' }),
  rink({
    city: 'Saint-Jérôme',
    name: 'Patinoire Bleu Blanc Bouge',
    address: '451, rue Melançon',
    q: '451 rue Melançon, Saint-Jérôme, Québec',
    kind: 'refrigerated',
    boards: 'full',
    cost: 'free',
    lights: true,
    pickup: true,
    warming_house: true,
    restrooms: true,
    url: SJ_BBB.url,
    sources: [SJ_BBB, SJ],
    notes: 'A refrigerated multisport rink under a permanent wooden roof in parc Honorine-Melançon, lined for ringette. Free hockey and ringette need a booking (up to 30 players, open 48 h ahead); free skating needs none. The Robert-Bob-Vermette pavilion has changing rooms, toilets and an equipment-loan counter.',
  }),
  sj('Parc Honorine-Melançon', '451, rue Melançon', { pav: true, staff: true, more: 'Beside the Bleu Blanc Bouge rink.' }),
  sj('Parc Jacques-Locas', '535, rue Filion', { pav: true, staff: true, school: '5 pm', hockey: 2, ring: true }),
  sj('Parc Locas', null, { pav: true, staff: true, school: '4 pm', q: 'Parc Locas, Saint-Jérôme, Québec', more: 'On 118e Avenue; no house number given.' }),
  sj('Parc Schulz', '2052, boulevard Schulz', { pav: true, staff: true, school: '4 pm', q: 'Parc Schulz, Saint-Jérôme, Québec' }),
];

// ---------------------------------------------------------------------------
// Granby. The city's winter-activities page redirects to Granby Multi-Sports,
// the paramunicipal body that runs its recreation (page updated 2026-11-25). It
// lists six outdoor rinks under one schedule of free skating and free hockey,
// the covered rink at Place du Marché, and three ice surfaces at parc
// Daniel-Johnson. No price, nothing on boards or on how the ice is made.
const GBY = src2('Granby Multi-Sports (Ville de Granby) — Activités hivernales', 'https://granbymultisports.ca/activites-hivernales/');
const GBY_HOURS =
  'Rinks and pavilions Mon-Fri 5:30-9 pm; Sat, Sun and school holidays 12:30-4:30 pm and 6-9 pm. Free hockey Mon-Fri 7:30-9 pm, weekends 2:30-4:30 pm and 7:30-9 pm; free skating the rest.';
const gby = (name, address) =>
  rink({ city: 'Granby', name, address, pickup: true, hours_note: GBY_HOURS, url: GBY.url, sources: [GBY], notes: 'Set periods of free skating and free hockey.' });

const GRANBY = [
  gby('École Saint-Luc', '250, rue Desjardins Nord'),
  gby('École Eurêka', '220, rue Yvan-Duquette'),
  gby('Parc Immaculée-Conception (LICI)', '481, rue Saint-Vincent'),
  gby('Parc Jérémia-Duhamel', '58, 9e Rang Est'),
  gby('Parc Forand', '5, rue Carmen'),
  gby('École de l’Assomption', '161, rue Albert'),
  rink({
    city: 'Granby',
    name: 'Place du Marché',
    address: '160, rue Principale',
    hours_note: 'Mon-Fri 4-9 pm; Sat and Sun 9 am-9 pm.',
    url: GBY.url,
    sources: [GBY],
    notes: 'A covered outdoor rink (patinoire extérieure couverte) downtown.',
  }),
  rink({
    city: 'Granby',
    name: 'Sentiers glacés du parc Daniel-Johnson',
    slug: 'parc-daniel-johnson',
    address: '230, rue Drummond',
    sheets: 3,
    boards: 'none',
    hours_note: 'Daily 9 am-9 pm; early-season hours may vary.',
    url: GBY.url,
    sources: [GBY],
    notes: 'A lit ice ring, an unlit ice ring and an unlit ice square on the ring.',
  }),
];

// ---------------------------------------------------------------------------
// Blainville. The arenas-and-rinks page names no outdoor rink (on 2026-11-26 it
// said only that they were closed for the season); the interactive map's
// "Patinoires et anneaux de glace" category lists the parks, and each park's
// map page lists "Patinoire avec bandes", "Patinoire sans bandes" or "Anneau de
// glace". "Patinoire permanente (patins à roues alignées)" is an in-line pad and
// is left out, as is "Espace hivernal", which shares the Parc équestre address
// and whose page lists no equipment. No price, nothing on how the ice is made.
const BLV = src2('Ville de Blainville — Arénas et patinoires', 'https://blainville.ca/activites/installations-recreatives/arenas-et-patinoires');
const BLV_PARK = (park, slug) => src2(`Ville de Blainville — Carte interactive, ${park}`, `https://blainville.ca/carte-interactive/${slug}`);
function blv(park, slug, address, { open, ring, q } = {}) {
  const extra = open ? ' and an unboarded rink' : ring ? ' and an ice ring' : '';
  return rink({
    city: 'Blainville',
    name: park,
    address,
    ...(q ? { q } : {}),
    sheets: extra ? 2 : 1,
    boards: 'full',
    url: `https://blainville.ca/carte-interactive/${slug}`,
    sources: [BLV_PARK(park, slug), BLV],
    notes: `A boarded rink${extra}. Park open 6 am-11:30 pm.`,
  });
}

const BLAINVILLE = [
  blv('Parc Blainville', 'blainville', '425, 22e Avenue Est'),
  blv('Parc Chante-Bois', 'chante-bois', '38, 84e Avenue Est', { open: true, q: 'Parc Chante-Bois, Blainville, Québec' }),
  blv('Parc d’Alençon', 'alencon', '1330, rue d’Alençon'),
  blv('Parc de Fontainebleau', 'fontainebleau', '43, boulevard de Fontainebleau', { open: true }),
  blv('Parc des Bolivars', 'bolivars', '1276, boulevard Céloron', { q: 'Parc des Bolivars, Blainville, Québec' }),
  blv('Parc des Hirondelles', 'hirondelles', '41, rue Paul-Mainguy', { open: true }),
  blv('Parc Dubreuil', 'dubreuil', '80, rue Dubreuil', { open: true }),
  blv('Parc équestre', 'parc-equestre', '1025, chemin du Plan-Bouchard', { ring: true }),
  blv('Parc Henri-Dunant', 'henri-dunant', '190, rue Marie-Chapleau'),
  blv('Parc Jacques-Viger', 'jacques-viger', '75, rue Alain'),
  blv('Parc Marc-Aurèle-Fortin', 'marc-aurele-fortin', '1330, rue Maurice-Cullen'),
  blv('Parc Pedro-Da Silva', 'pedro-da-silva', '401, chemin de la Côte-Saint-Louis Est'),
];

// ---------------------------------------------------------------------------
// Saint-Hyacinthe. The rinks page names two city sites (Les Salines and
// Casimir-Dessaulles) and five permanent multisport rinks run by neighbourhood
// recreation corporations, with no addresses for those. It also says every
// corporation builds a boarded rink and a free-skating surface each winter,
// free, with a heated room, but not where; those are not here.
const STH = src2('Ville de Saint-Hyacinthe — Patinoires', 'https://www.st-hyacinthe.ca/loisirs-et-culture/installations-recreatives/patinoires');
const STH_PERM = (name, quarter, q) =>
  rink({
    city: 'Saint-Hyacinthe',
    name,
    q,
    maintainer: 'volunteer',
    url: STH.url,
    sources: [STH],
    notes: `A permanent multisport rink run by the ${quarter} neighbourhood recreation corporation, which gives the hours. The city gives no address.`,
  });

const SAINT_HYACINTHE = [
  rink({
    city: 'Saint-Hyacinthe',
    name: 'Parc Casimir-Dessaulles',
    address: '700, avenue de l’Hôtel-de-Ville',
    q: 'Parc Casimir-Dessaulles, Saint-Hyacinthe, Québec',
    boards: 'none',
    restrooms: true,
    hours_note: 'Daily 11 am-9 pm, weather permitting; closes 6 pm Dec. 24 and 31, closed Dec. 25 and Jan. 1. Conditions: 450 778-5855.',
    url: STH.url,
    sources: [STH],
    notes: 'An ice ring and a 250 m (820 ft) ice trail downtown, with music and lit trees. Changing room in a trailer, toilets under the Léon-Ringuet kiosk, an attendant on site.',
  }),
  rink({
    city: 'Saint-Hyacinthe',
    name: 'Parc Les Salines',
    address: '5330, rue Martineau',
    skate_rental: true,
    url: STH.url,
    sources: [STH, src2('Ville de Saint-Hyacinthe — Parc Les Salines', 'https://www.st-hyacinthe.ca/loisirs-et-culture/installations-recreatives/parc-les-salines')],
    notes: 'Listed among the city’s winter outdoor rinks; the park page says nothing more about it. Skates and skating aids rent for CA$5 an hour.',
  }),
  STH_PERM('Patinoire multisports David-Savard', 'Bourg-Joli', 'Patinoire David-Savard, Saint-Hyacinthe, Québec'),
  STH_PERM('Patinoire multisports Michel-Archambault', 'La Providence', 'Patinoire Michel-Archambault, Saint-Hyacinthe, Québec'),
  STH_PERM('Patinoire multisports Bruno-Gervais', 'Sainte-Rosalie', 'Patinoire Bruno-Gervais, Saint-Hyacinthe, Québec'),
  STH_PERM('Patinoire permanente Saint-Joseph', 'Saint-Joseph', 'Patinoire Saint-Joseph, Saint-Hyacinthe, Québec'),
  STH_PERM('Patinoire permanente Saint-Thomas-d’Aquin', 'Saint-Thomas-d’Aquin', "Patinoire Saint-Thomas-d'Aquin, Saint-Hyacinthe, Québec"),
];

// ---------------------------------------------------------------------------
// Rimouski. The outdoor-conditions page (still showing last season closed on
// 2026-11-26) lists eleven rinks beside the neighbourhood community centres,
// each with an address and the same maintenance closures, and the ice paths at
// parc Beauséjour, which it says are free. It names free skating, free hockey
// and family hockey periods at the rinks. No boards, no price, nothing on how
// the ice is made.
const RIM = src2('Ville de Rimouski — Conditions des installations extérieures', 'https://rimouski.ca/loisirs-culture/sports-et-plein-air/conditions-des-installations-exterieures');
const RIM_ICE = src2('Ville de Rimouski — Arénas et patinoires', 'https://rimouski.ca/loisirs-culture/sports-et-plein-air/arenas-et-patinoires');
const RIM_CLOSED = 'Closed for maintenance daily 9 pm-8 am, Mon-Fri 3-5 pm and Sat 4:45-6:15 pm; otherwise open when conditions allow. Info-patinoires 418 724-3217.';
const rim = (sector, address, slug) =>
  rink({
    city: 'Rimouski',
    name: `Patinoire extérieure - ${sector}`,
    slug: `patinoire-${slugify(sector)}`,
    address,
    pickup: true,
    hours_note: RIM_CLOSED,
    url: `https://rimouski.ca/carte-interactive/sports-et-plein-air/arenas-et-patinoires/${slug}`,
    sources: [RIM, RIM_ICE],
    notes: 'Beside the community centre, with set times for free skating, free hockey and family hockey.',
  });

const RIMOUSKI = [
  rim('Nazareth', '455, rue Cartier', 'patinoire-nazareth'),
  rim('Pointe-au-Père', '400, avenue J.-Roger-Lebel', 'patinoire-pointe-au-pere'),
  rim('Rimouski-Est', '25, 3e Avenue', 'patinoire-rimouski-est'),
  rim('Sacré-Cœur', '148, rue du Rocher-Blanc', 'patinoire-sacre-coeur'),
  rim('Sainte-Agnès Nord', '129, rue Talbot', 'patinoire-sainte-agnes-nord'),
  rim('Sainte-Agnès Sud', '305, rue Elzéar-Sasseville', 'patinoire-sainte-agnes-sud'),
  rim('Sainte-Blandine/Mont-Lebel', '19, rue du Pavillon', 'patinoire-sainte-blandinemont-lebel'),
  rim('Sainte-Odile', '505, rue des Écarts', 'patinoire-sainte-odile'),
  rim('Saint-Pie-X', '280, boulevard Arthur-Buies Est', 'patinoire-saint-pie-x'),
  rim('Saint-Robert', '358, avenue Sirois', 'patinoire-saint-robert'),
  rim('Terrasse Arthur-Buies', '387, rue des Passereaux', 'patinoire-terrasse-arthur-buies'),
  rink({
    city: 'Rimouski',
    name: 'Allées glacées du parc Beauséjour',
    slug: 'allees-glacees-parc-beausejour',
    q: 'Parc Beauséjour, Rimouski, Québec',
    boards: 'none',
    cost: 'free',
    pickup: false,
    stick_and_puck: false,
    hours_note: 'Mon-Fri noon-8:30 pm; Sat and Sun 10 am-8:30 pm; closed for upkeep outside those hours.',
    url: 'https://rimouski.ca/carte-interactive/sports-et-plein-air/arenas-et-patinoires/allees-glacees-du-parc-beausejour',
    sources: [RIM, RIM_ICE],
    notes: 'Nearly a kilometre (3,300 ft) of ice paths. No sticks, pucks, sleds or dogs; strollers allowed.',
  }),
];


// ---------------------------------------------------------------------------
// Victoriaville. The city's rinks page (status updated 2026-11-25) lists twelve
// neighbourhood park rinks, the ice trail at parc-école Mgr-Grenier, the
// Vélogare ice trail at Place Sainte-Victoire and the Terre-des-Jeunes complex,
// and the skating page says outdoor skating is free for all. The complex page
// says refrigerated, with boards, plus a natural ice ring due later in the
// winter. Nothing on boards or ice-making at the park rinks.
const VIC = src2('Ville de Victoriaville — Patinoires et sentiers glacés', 'https://victoriaville.ca/lieux-sportifs-et-parcs/patinoires-et-sentiers-glaces');
const VIC_FREE = src2('Ville de Victoriaville — Patinoires', 'https://victoriaville.ca/sports-et-activites-physiques/patinoires');
const VIC_TDJ = src2('Ville de Victoriaville — Complexe multifonctionnel du parc Terre-des-Jeunes', 'https://victoriaville.ca/lieux-sportifs-et-parcs/complexe-multifonctionnel-du-parc-terre-des-jeunes');
const VIC_PAV = 'Rink pavilions Mon-Fri 6-9 pm, Sat and school holidays 10 am-9 pm, Sun 10 am-5 pm.';
const vic = (park) =>
  rink({
    city: 'Victoriaville',
    name: `Patinoire - ${park}`,
    slug: slugify(park),
    q: `${park}, Victoriaville, Québec`,
    cost: 'free',
    url: VIC.url,
    sources: [VIC, VIC_FREE],
    notes: `Opens when the weather allows. ${VIC_PAV}`,
  });

const VICTORIAVILLE = [
  ...['Parc Bellevue', 'Parc Catherine', 'Parc de l’Amitié', 'Parc de l’Île', 'Parc des Goélands', 'Parc du Carré Versailles',
    'Parc du Curé-Larue', 'Parc Henri-Paul-Roux', 'Parc Hervé', 'Parc Lapierre', 'Parc Mgr-Milot', 'Parc Sainte-Famille'].map(vic),
  rink({
    city: 'Victoriaville',
    name: 'Sentier glacé du parc-école Mgr-Grenier',
    slug: 'sentier-glace-mgr-grenier',
    q: 'École Mgr-Grenier, Victoriaville, Québec',
    boards: 'none',
    cost: 'free',
    url: VIC.url,
    sources: [VIC, VIC_FREE],
    notes: 'An ice trail in the school park.',
  }),
  rink({
    city: 'Victoriaville',
    name: 'Sentier glacé de la Vélogare du Grand-Tronc',
    slug: 'sentier-glace-velogare',
    q: 'Place Sainte-Victoire, Victoriaville, Québec',
    boards: 'none',
    cost: 'free',
    url: VIC.url,
    sources: [VIC, VIC_FREE],
    hours_note: 'Vélogare Mon-Fri noon-9 pm, Sat and school holidays 10 am-9 pm, Sun 10 am-5 pm.',
    notes: 'An ice trail at Place Sainte-Victoire, by the Vélogare.',
  }),
  rink({
    city: 'Victoriaville',
    name: 'Patinoire réfrigérée du Complexe multifonctionnel du parc Terre-des-Jeunes',
    slug: 'terre-des-jeunes',
    q: 'Parc Terre-des-Jeunes, Victoriaville, Québec',
    kind: 'refrigerated',
    boards: 'full',
    cost: 'free',
    pickup: true,
    warming_house: true,
    restrooms: true,
    skate_rental: true,
    url: VIC_TDJ.url,
    sources: [VIC_TDJ, VIC],
    hours_note: 'Nov. 25, 2026 to Apr. 19, 2027, with daily free skating and free hockey periods. Restrooms 7:30 am-9 pm.',
    notes: 'A refrigerated rink with boards and glass. The service pavilion has a warming area and lends skates free.',
  }),
  rink({
    city: 'Victoriaville',
    name: 'Rond de glace naturel du parc Terre-des-Jeunes',
    slug: 'terre-des-jeunes-rond',
    q: 'Parc Terre-des-Jeunes, Victoriaville, Québec',
    kind: 'natural',
    boards: 'none',
    url: VIC_TDJ.url,
    sources: [VIC_TDJ],
    notes: 'A natural ice ring beside the refrigerated rink, due to open later in the winter.',
  }),
];

// ---------------------------------------------------------------------------
// Rouyn-Noranda. The arenas-and-rinks page lists 12 urban and 9 rural outdoor
// rinks with a street and the features of each (lights, shelter, boards). Its
// table was last updated Apr. 5, 2026, so it is last winter's. Lac Osisko opens
// "if the temperature allows", which is lake ice. No price, nothing on how the
// other ice is made.
const RN = src2('Ville de Rouyn-Noranda — Arénas et patinoires', 'https://www.rouyn-noranda.ca/loisirs-et-culture/sports-et-activites/arenas-et-patinoires');
const rn = ({ name, slug, q, rural = false, hours, ...rest }) =>
  rink({
    city: 'Rouyn-Noranda',
    name,
    slug,
    q: `${q}, Rouyn-Noranda, Québec`,
    url: RN.url,
    sources: [RN],
    hours_note: hours ?? (rural ? 'Daily 8 am-11 pm when open.' : 'Daily 10 am-11 pm when open.'),
    ...rest,
  });

const ROUYN = [
  rn({ name: 'Patinoire Mouska', slug: 'mouska', q: 'Parc Mouska', lights: true, notes: 'On 15e Rue.' }),
  rn({ name: 'Patinoire de l’école Iberville', slug: 'ecole-iberville', q: 'École Iberville', lights: true, notes: 'On rue Forbes, with a shelter.' }),
  rn({ name: 'Patinoires du terrain de balle Jacques-Laperrière', slug: 'terrain-de-balle-jacques-laperriere', q: 'Aréna Jacques-Laperrière', sheets: 2, lights: true, restrooms: true, notes: 'Two sheets and an ice ring on avenue Dallaire, with a toilet block.' }),
  rn({ name: 'Patinoire de la Montée du Sourire', slug: 'montee-du-sourire', q: 'Montée du Sourire', lights: true, notes: 'Montée du Sourire at rue Rioux.' }),
  rn({ name: 'Patinoire Marie-Victorin', slug: 'marie-victorin', q: 'Parc Marie-Victorin', lights: true, notes: 'Avenue Régaudie at rue Marie-Victorin.' }),
  rn({ name: 'Patinoire Olivier', slug: 'olivier', q: 'Parc Olivier', lights: true, notes: 'Rue Lavallée at avenue Gilles-Ricard.' }),
  rn({ name: 'Patinoire St-Luc', slug: 'st-luc', q: 'Parc St-Luc', boards: 'full', lights: true, notes: 'On chemin St-Luc, with boards and a shelter.' }),
  rn({ name: 'Patinoire du Lac-Dufault', slug: 'lac-dufault', q: 'Parc du Lac-Dufault', lights: true, notes: 'On avenue de l’Amitié, with a shelter.' }),
  rn({ name: 'Granada - Patinoire Éric-Desjardins', slug: 'granada-eric-desjardins', q: 'Patinoire Éric-Desjardins', boards: 'full', lights: true, notes: 'On rue Lafortune in Granada, with boards and a shelter.' }),
  rn({ name: 'Patinoire McWatters', slug: 'mcwatters', q: 'Parc McWatters', boards: 'full', lights: true, notes: 'On rue McWatters, with boards and a shelter.' }),
  rn({ name: 'Patinoire d’Évain (terrain de tennis)', slug: 'evain', q: 'Centre communautaire d’Évain', lights: true, notes: 'On the tennis court at the community centre, rue Yvette-Leblanc, with a shelter.' }),
  rn({ name: 'Patinoires du lac Osisko', slug: 'lac-osisko', q: 'Lac Osisko', kind: 'lake', sheets: 2, notes: 'Two sheets and an ice ring on the lake off avenue du Lac, with a shelter. Opens only if the temperature allows.' }),
  rn({ name: 'Patinoire d’Arntfield', slug: 'arntfield', address: '15, rue Fugère', q: '15, rue Fugère', rural: true, warming_house: true, lights: true, notes: 'At the community centre, with a heated shelter.' }),
  rn({ name: 'Patinoire de Beaudry', slug: 'beaudry', q: 'Rang des Cyprès', rural: true, notes: 'On rang des Cyprès.' }),
  rn({ name: 'Patinoire de Bellecombe', slug: 'bellecombe', q: 'Rue Champagne, Bellecombe', rural: true, notes: 'On rue Champagne.' }),
  rn({ name: 'Patinoire de Cadillac', slug: 'cadillac', q: '3e Avenue Ouest, Cadillac', rural: true, hours: 'Daily 8 am-10 pm when open.', notes: 'On 3e avenue Ouest.' }),
  rn({ name: 'Patinoire de Cléricy', slug: 'clericy', address: '895, route d’Aiguebelle', q: '895, route d’Aiguebelle', rural: true, boards: 'full', warming_house: true, lights: true, notes: 'With boards and a heated shelter.' }),
  rn({ name: 'Patinoire de D’Alembert', slug: 'dalembert', q: 'École de D’Alembert', rural: true, notes: 'In the D’Alembert school yard on route d’Aiguebelle.' }),
  rn({ name: 'Patinoire de Destor', slug: 'destor', q: 'Église de Destor', rural: true, notes: 'Beside the church on rang du Parc.' }),
  rn({ name: 'Patinoire de Mont-Brun', slug: 'mont-brun', q: 'École de Mont-Brun', rural: true, boards: 'full', warming_house: true, lights: true, notes: 'Beside the school on rang du Berger, with boards and a heated shelter.' }),
  rn({ name: 'Patinoire de Rollet', slug: 'rollet', q: 'Rue Arseneault, Rollet', rural: true, boards: 'full', warming_house: true, lights: true, notes: 'On rue Arseneault, with boards and a heated shelter.' }),
];

// ---------------------------------------------------------------------------
// Val-d’Or. The arenas-and-rinks page lists thirteen outdoor rinks by place and
// cross-street, open until 10:30 pm, and gives the Bleu Blanc Bouge rink a
// section of its own: refrigerated, NHL-size, roofed, free 9 am-9 pm. Nothing on
// boards, price or ice-making at the others. The Agnico Eagle ice trail is run
// by the Forêt récréative, and the city sends skaters to its site.
const VD = src2('Ville de Val-d’Or — Arénas et patinoires', 'https://www.ville.valdor.qc.ca/patinoire');
const vd = (name, slug, q, notes) =>
  rink({
    city: 'Val-d’Or',
    name,
    slug,
    q: `${q}, Val-d'Or, Québec`,
    url: VD.url,
    sources: [VD],
    hours_note: 'Open until 10:30 pm.',
    notes,
  });

const VAL_DOR = [
  vd('Patinoire du parc Lemoine', 'parc-lemoine', 'Parc Lemoine', 'On boulevard Hôtel-de-Ville.'),
  vd('Patinoire du parc Bourlamaque', 'parc-bourlamaque', 'Parc Bourlamaque', 'Perry Drive at rue St-Jacques.'),
  vd('Patinoire du parc Blouin', 'parc-blouin', 'Parc Blouin', 'On rue du Quai.'),
  vd('Patinoire du parc L’Houmeau', 'parc-lhoumeau', 'Parc L’Houmeau', 'On boulevard des Pins.'),
  vd('Patinoire de la pente de ski', 'pente-de-ski', 'Rue Ladouceur', 'At the end of rues Lefebvre and Ladouceur.'),
  vd('Patinoire Jacola', 'jacola', 'Place Jacola', 'On Place Jacola.'),
  vd('Patinoire du secteur Lemoine', 'secteur-lemoine', 'Rue Massicotte', 'Rue Massicotte at rue Morin.'),
  vd('Patinoire de Val-Senneville', 'val-senneville', 'École St-Isidore, Val-Senneville', 'At École St-Isidore.'),
  vd('Patinoire de Val-des-Bois', 'val-des-bois', 'Chemin Val-des-Bois', 'Rue Pilotte at chemin Val-des-Bois.'),
  vd('Patinoire de Vassan', 'vassan', 'École Notre-Dame-de-l’Assomption, Vassan', 'At École Notre-Dame-de-l’Assomption.'),
  vd('Patinoire de Dubuisson', 'dubuisson', 'Maison du Citoyen, Dubuisson', 'At the Maison du Citoyen.'),
  vd('Patinoire de Sullivan', 'sullivan', 'Rue Tremblay, Sullivan', 'On rue Tremblay.'),
  vd('Patinoire de Louvicourt', 'louvicourt', 'Louvicourt', 'On route 117.'),
  rink({
    city: 'Val-d’Or',
    name: 'Patinoire Bleu Blanc Bouge',
    slug: 'bleu-blanc-bouge',
    address: '1350, 6e Rue',
    q: "1350, 6e Rue, Val-d'Or, Québec",
    kind: 'refrigerated',
    size_ft: { length: 200, width: 85 },
    cost: 'free',
    pickup: true,
    skate_rental: true,
    phone: '819 824-9613 ext. 4298',
    url: VD.url,
    sources: [VD],
    hours_note: 'Free daily 9 am-9 pm, late November to mid-March, with a weekly schedule of free hockey, free skating and family hockey. School and group bookings take priority.',
    notes: 'A refrigerated (CO2) NHL-size rink under a wood and steel roof, with a pavilion. Skates, helmets and sticks are lent free against photo ID.',
  }),
];

// ---------------------------------------------------------------------------
// Mont-Tremblant. The arena-and-outdoor-rinks page (still showing "Fin de la
// saison") lists the Espace public ice ring, the covered rink and a small rink
// at parc Daniel-Lauzon and the Erik Guay sports islet rink, all free, each near
// a heated room and toilets. The lac Mercier walking ring (walking only) and the
// ice slide are not skating and are left out. Nothing on ice-making or boards.
const MT = src2('Ville de Mont-Tremblant — Aréna et patinoires extérieures', 'https://vdmt.ca/activites-et-installations-culturelles-et-sportives/installations-sportives-et-activites-de-plein-air/arena-et-patinoires-exterieures');
const MT_HOURS = 'Daily 10 am-9:30 pm; heated skate room 10 am-10 pm.';
const mt = (fields) =>
  rink({
    city: 'Mont-Tremblant',
    cost: 'free',
    lights: true,
    warming_house: true,
    restrooms: true,
    url: MT.url,
    sources: [MT],
    hours_note: MT_HOURS,
    ...fields,
  });

const MONT_TREMBLANT = [
  mt({
    name: 'Anneau de glace de l’Espace public',
    slug: 'espace-public',
    address: '885, rue de Saint-Jovite',
    q: '885, rue de Saint-Jovite, Mont-Tremblant, Québec',
    boards: 'none',
    pickup: false,
    stick_and_puck: false,
    notes: 'A free-skating ring downtown; hockey sticks not allowed. Fire pit and evening lights.',
  }),
  mt({
    name: 'Patinoire couverte au parc Daniel-Lauzon',
    slug: 'parc-daniel-lauzon',
    address: '268, rue du Couvent',
    q: 'Parc Daniel-Lauzon, Mont-Tremblant, Québec',
    pickup: true,
    notes: 'A covered rink in the Village sector, open to free hockey and free skating with hockey taking priority. Occasional supervision.',
  }),
  mt({
    name: 'Petite patinoire au parc Daniel-Lauzon',
    slug: 'parc-daniel-lauzon-petite',
    address: '268, rue du Couvent',
    q: 'Parc Daniel-Lauzon, Mont-Tremblant, Québec',
    pickup: false,
    stick_and_puck: false,
    notes: 'Free skating only at all times; hockey sticks not allowed. Occasional supervision.',
  }),
  mt({
    name: 'Patinoire de l’Îlot sportif Erik Guay',
    slug: 'ilot-sportif-erik-guay',
    address: '625, rue Cadieux',
    q: '625, rue Cadieux, Mont-Tremblant, Québec',
    pickup: true,
    hours_note: `${MT_HOURS} The skate room is closed 10 am-3 pm on school days.`,
    notes: 'Beside the Gilles-Cadieux arena; free hockey and free skating. Occasional supervision.',
  }),
];

// ---------------------------------------------------------------------------
// Magog. The ice-trail, rinks and slides page lists the two-loop lakeside ice
// trail (free), five city rinks with hours, and one neighbourhood rink kept by
// local residents. Its condition table was last updated Mar. 7, 2026.
// Nothing on boards or ice-making, and no price for the rinks.
const MAG = src2('Ville de Magog — Sentier glacé, patinoires et glissade municipale', 'https://www.ville.magog.qc.ca/batiment/sentier-glace-patinoires-et-glissades/');
const MAG_SPORTS = src2('Ville de Magog — Sports et installations sportives', 'https://www.ville.magog.qc.ca/culture-sports-communaute/sports-installations-sportives/');
const MAG_RISK = 'Outside supervised hours the rink stays open at your own risk.';
const MAG_PARK = `Mon-Fri 3:30-9 pm; Sat, Sun, holidays and school PD days 11 am-9 pm. ${MAG_RISK}`;
const mag = ({ q, ...fields }) =>
  rink({ city: 'Magog', q: `${q}, Magog, Québec`, url: MAG.url, sources: [MAG, MAG_SPORTS], ...fields });

const MAGOG = [
  mag({
    name: 'Sentier glacé',
    slug: 'sentier-glace',
    q: 'Pointe Merry',
    boards: 'none',
    cost: 'free',
    lights: true,
    warming_house: true,
    hours_note: 'Daily 8 am-9:45 pm (lit in the evening), weather and ice permitting.',
    notes: 'A lit lakeside ice trail in two loops, pointe Merry and pointe Cabana, reached from the pointe Merry and Cabana parking lots; a chalet at each end for putting on skates and warming up.',
  }),
  mag({ name: 'Patinoire de la pointe Merry', slug: 'pointe-merry', q: 'Pointe Merry', hours_note: `Daily 8 am-9:45 pm. ${MAG_RISK}` }),
  mag({ name: 'Patinoire des Hautes-Sources', slug: 'hautes-sources', q: 'Parc des Hautes-Sources', hours_note: MAG_PARK }),
  mag({ name: 'Patinoire Maurice-Théroux', slug: 'maurice-theroux', q: 'Parc Maurice-Théroux', hours_note: MAG_PARK }),
  mag({ name: 'Patinoire Omerville', slug: 'omerville', q: 'Parc Omerville', hours_note: MAG_PARK }),
  mag({
    name: 'Patinoire de l’école Princess Elizabeth',
    slug: 'princess-elizabeth',
    q: 'École Princess Elizabeth',
    hours_note: `Mon-Fri 4-9 pm; Sat, Sun, holidays and school PD days 11 am-9 pm. ${MAG_RISK}`,
  }),
  mag({
    name: 'Patinoire du Ruisseau',
    slug: 'ruisseau',
    q: 'Patinoire du Ruisseau',
    maintainer: 'volunteer',
    notes: 'A neighbourhood rink kept and watched over by local residents, who set its hours.',
  }),
];

// ---------------------------------------------------------------------------
// Westmount. The rinks-and-hockey page names six parks with outdoor rinks,
// maintained December to March, free, closed 10 pm-8 am, and shows each one's
// state (last season closed Mar. 20, 2026). No addresses, nothing on boards or
// how the ice is made.
const WM = src2('Ville de Westmount — Patinoires et hockey', 'https://westmount.org/fr/loisirs-et-communaute/activites-installations-sportives/patinoires-et-hockey');
const wm = (park) =>
  rink({
    city: 'Westmount',
    name: `Patinoire - ${park}`,
    slug: slugify(park),
    q: `${park}, Westmount, Québec`,
    cost: 'free',
    url: WM.url,
    sources: [WM],
    hours_note: 'Closed 10 pm-8 am. Can open from mid-December, weather permitting.',
    notes: 'Shared ice that cannot be booked. Warming stations vary by park.',
  });

const WESTMOUNT = ['Parc Devon', 'Parc King George', 'Parc Prince-Albert', 'Jardins Queen Elizabeth', 'Parc Staynor', 'Parc Westmount'].map(wm);

// ---------------------------------------------------------------------------
// Pointe-Claire. The outdoor rinks page gives the 2026-27 hours and loads a
// table of locations and surfaces (last updated Mar. 31, 2026, all closed for
// the season): a refrigerated ice ring in the village, a large refrigerated rink
// and a small rink at Parc Valois, one ice ring, and a large and a small rink at
// eight other parks. Nothing on boards at the unrefrigerated rinks, how that ice
// is made, or price.
const PC = src2('Ville de Pointe-Claire — Patinoires extérieures', 'https://www.pointe-claire.ca/bibliotheque-culture-sports-et-loisirs/parcs-et-installations-exterieures/patinoires-exterieures');
const PC_HOURS = 'Daily 9 am-10 pm, weather permitting. Crews keep the ice Mon-Thu 3-10 pm and Fri-Sun noon-10 pm.';
const PC_TABLE = 'The city’s table last showed it closed for the season on Mar. 31, 2026.';
const pc = ({ park, address, q, more, ...fields }) =>
  rink({
    city: 'Pointe-Claire',
    name: `Patinoire - ${park}`,
    slug: slugify(park),
    ...(address ? { address } : {}),
    q: q ?? `${address ?? park}, Pointe-Claire, Québec`,
    url: PC.url,
    sources: [PC],
    hours_note: PC_HOURS,
    notes: join(more, PC_TABLE),
    ...fields,
  });
const pcPair = (park, address, opts = {}) => pc({ park, address, sheets: 2, more: 'A large rink and a small one.', ...opts });

const POINTE_CLAIRE = [
  pc({
    park: 'Village de Pointe-Claire',
    name: 'Anneau de glace réfrigéré du village de Pointe-Claire',
    slug: 'anneau-du-village',
    q: '263 Chemin du Bord-du-Lac-Lakeshore, Pointe-Claire, Québec',
    kind: 'refrigerated',
    boards: 'none',
    more: 'A refrigerated ice ring on avenue Cartier in the village; the city’s map link points to 263, chemin du Bord-du-Lac.',
  }),
  pc({
    park: 'Parc Valois',
    name: 'Grande patinoire réfrigérée - Parc Valois',
    slug: 'parc-valois-refrigeree',
    q: 'Parc Valois, Pointe-Claire, Québec',
    kind: 'refrigerated',
    pickup: true,
    more: 'The large refrigerated rink, on avenue Belmont. A pilot schedule for 2026-27 sets aside weekend mornings for family hockey (12 and under with an adult), free skating with no sticks or pucks, and family stick-and-puck or ringette practice; only city crews shovel this ice after a snowfall.',
  }),
  pc({
    park: 'Parc Valois',
    name: 'Petite patinoire - Parc Valois',
    slug: 'parc-valois-petite',
    q: 'Parc Valois, Pointe-Claire, Québec',
    more: 'The small rink beside the refrigerated one, on avenue Belmont.',
  }),
  pcPair('Parc Seigniory', undefined, { more: 'A large rink and a small one, on avenue Whitley (the table spells it Seignory).' }),
  pcPair('Parc Northview', '111, avenue Viking', { more: 'A large rink and a small one. An iced path can lead from the chalet to the rink.' }),
  pcPair('Parc Ovide', '20, avenue Ovide'),
  pcPair('Parc Hermitage', '400, avenue Hermitage'),
  pc({ park: 'Parc Voyageur', address: '205, avenue du Voyageur', boards: 'none', more: 'An ice ring.' }),
  pcPair('Parc Clearpoint', undefined, { more: 'A large rink and a small one, on avenue De Killarney Gardens.' }),
  pcPair('Parc Cedar Park Heights', '22, avenue Robinsdale'),
  pcPair('Parc Arthur-E.-Séguin', '365, avenue Saint-Louis'),
  pcPair('Parc Alexandre-Bourgeau', '5, avenue Sainte-Anne', { more: 'A large rink and a small one. An iced path can lead from the chalet to the rink.' }),
];

// ---------------------------------------------------------------------------
// Sept-Îles. The rinks-and-slides page is a table by sector, one column each for
// a service chalet, a boarded rink (patinoire avec bandes), an ice ring or pond
// (anneau ou étang glacé), a slide and ski trails. No addresses, so places are
// geocoded by park or school name. Last updated Mar. 24, 2026 ("all our rinks
// are closed for the season"). Nothing on ice-making, hours or price; the only
// thing it calls free is the ski trail. Slide-only sites are left out.
const SI = src2('Ville de Sept-Îles — Patinoires et glissades', 'https://www.septiles.ca/fr/patinoires-et-glissades_241/');
const SI_SAY = { B: 'A boarded rink', R: 'An ice ring or pond', BR: 'A boarded rink and an ice ring or pond' };
const si = (place, gear, sector, { chalet = false, slide = false, q, more } = {}) =>
  rink({
    city: 'Sept-Îles',
    name: `Patinoire - ${place}`,
    slug: slugify(place),
    q: q ?? `${place}, Sept-Îles, Québec`,
    sheets: gear === 'BR' ? 2 : 1,
    boards: gear.startsWith('B') ? 'full' : 'none',
    url: SI.url,
    sources: [SI],
    notes: join(
      `${SI_SAY[gear]}.`,
      chalet && 'A service chalet.',
      slide && 'A sledding slide on the site.',
      `In the ${sector} sector.`,
      more,
      'The city’s list last showed every rink closed for the season on Mar. 24, 2026.',
    ),
  });

const SEPT_ILES = [
  si('Parc Blanchette', 'R', 'Centre-ville'),
  si('Parc Livingston', 'R', 'Centre-ville', { slide: true }),
  si('Parc Mathieu-Rousseau', 'R', 'Centre-ville', { slide: true }),
  si('Stade Holliday', 'BR', 'Centre-ville', { chalet: true, slide: true, more: 'An 8 km cross-country ski trail starts here.' }),
  si('Parc Rochette', 'R', 'Centre-ville'),
  si('Parc Steve-Duchesne', 'R', 'Centre-ville'),
  si('École Camille-Marcoux', 'BR', 'l’Anse', { chalet: true, slide: true }),
  si('Centre La Chapelle', 'R', 'Ferland and Canton Arnaud', { slide: true }),
  si('École Bois-Joli', 'BR', 'Ferland and Canton Arnaud', { chalet: true, slide: true }),
  si('Centre Roger-Smith', 'B', 'Clarke and Gallix', { chalet: true, slide: true, more: 'In Clarke.' }),
  si('Centre communautaire de Gallix', 'B', 'Clarke and Gallix', { chalet: true, slide: true }),
  si('Parc Ferguson', 'B', 'beaches and Moisie', { chalet: true }),
  si('Parc Champagne', 'B', 'beaches and Moisie', { chalet: true, more: 'At place La Boule.' }),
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
  // 2026-11-26: house numbers that came back as whole streets, or names spelt
  // differently in OpenStreetMap. Each answer was checked against the city's address.
  'ca-qc-saguenay-patinoire-jean-beliveau': 'Parc Jean-Béliveau, Saguenay',
  'ca-qc-saguenay-patinoire-hamel-fradette-et-gobeil': 'Parc Hamel, Saguenay',
  'ca-qc-saguenay-patinoire-plateau-deschenes': 'Parc Deschênes, Saguenay',
  'ca-qc-saguenay-patinoire-saint-laurent': 'Parc Saint-Laurent, Saguenay',
  'ca-qc-saguenay-patinoire-erables': 'Parc des Érables, Saguenay',
  'ca-qc-saguenay-patinoire-gaston-gagnon': 'Parc Gaston-Gagnon, Saguenay',
  'ca-qc-levis-parc-bellevue': 'Parc Bellevue, Lévis',
  'ca-qc-levis-parc-champigny': 'Parc Champigny, Lévis',
  'ca-qc-levis-sentier-refrigere-parc-champigny': 'Parc Champigny, Lévis',
  'ca-qc-levis-parc-des-compositeurs': 'Parc des Compositeurs, Lévis',
  'ca-qc-levis-parc-des-opales': 'Parc des Opales, Lévis',
  'ca-qc-levis-parc-du-domaine-des-bois-des-lierres': 'Parc du Domaine-des-Bois, Lévis',
  'ca-qc-levis-parc-laverdure-mercier': 'Parc Laverdure, Lévis',
  'ca-qc-levis-parc-ludger-bastien': 'Parc Ludger-Bastien, Lévis',
  'ca-qc-levis-parc-saint-telesphore': 'Parc Saint-Télesphore, Lévis',
  'ca-qc-brossard-parc-victorin': 'Parc Victorin, Brossard',
  'ca-qc-trois-rivieres-patinoire-du-parc-frontenac': 'École Notre-Dame-du-Rosaire, Trois-Rivières',
  'ca-qc-terrebonne-patinoire-du-parc-de-lile-des-lys': 'Parc Île-des-Lys, Terrebonne',
  'ca-qc-terrebonne-patinoire-du-parc-de-larc-en-ciel': 'Parc Arc-en-Ciel, Terrebonne',
  'ca-qc-terrebonne-patinoire-du-parc-du-castelet': 'Parc Castelet, Terrebonne',
  'ca-qc-repentigny-parc-de-la-tourterelle': 'Parc Tourterelle, Repentigny',
  'ca-qc-mont-tremblant-espace-public': 'Espace public, Mont-Tremblant, Québec',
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
  'ca-qc-saguenay-patinoire-sainte-anne': '"46, rue Frontenac" comes back as the whole street; the only Sainte-Anne park nearby in OpenStreetMap is the Croix Sainte-Anne lookout, a different place.',
  'ca-qc-saguenay-patinoire-trois-paliers': '"250, rue Bois-de-Boulogne" comes back as the whole street and the park is not in OpenStreetMap by name.',
  'ca-qc-saguenay-patinoire-pie-x': '"3709, rue Saint-Michel" comes back as the whole street and the park is not in OpenStreetMap by name.',
  'ca-qc-saguenay-patinoire-du-centre-multiservice-de-shipshaw':
    '"4100, rue des Ormes" answers with a rue des Ormes in Chicoutimi, not Shipshaw; the centre is not in OpenStreetMap by name.',
  'ca-qc-saguenay-anneau-de-glace-du-parc-du-150e': '"3300, rue du Prince-Albert" is not in OpenStreetMap and neither is the park by name.',
  'ca-qc-levis-parc-des-outardes-saint-louis': '"1060, rue des Outardes" comes back as the whole street and the park is not in OpenStreetMap by name.',
  'ca-qc-levis-parc-de-la-prairie-du-centre-ville': 'The city gives only "rue Arlette-Fortin", and the park is not in OpenStreetMap by name.',
  'ca-qc-levis-parc-du-capitaine-tanguay': '"640, rue de Langelier" is not in OpenStreetMap and neither is the park by name.',
  'ca-qc-trois-rivieres-patinoire-du-parc-corbeil':
    'The city gives no address, the park is not in OpenStreetMap by name, and "Parc Corbeil" answers with a care home on rue Corbeil.',
  'ca-qc-trois-rivieres-etang-du-parc-jean-guy-talbot': 'The city gives no address and the park is not in OpenStreetMap by name.',
  'ca-qc-trois-rivieres-patinoire-du-parc-de-lecole-le-ptit-bonheur': 'The city gives no address and the school is not in OpenStreetMap by name.',
  'ca-qc-terrebonne-patinoire-du-parc-gerome': 'The city gives no address and the park is not in OpenStreetMap by name.',
  'ca-qc-drummondville-patinoire-frank-gougeon': '"116, rue des Lilas" is not in OpenStreetMap, nor is the street or a park of that name.',
  'ca-qc-drummondville-patinoire-joly': '"400, rue Joly" comes back as the whole street and the rink is not in OpenStreetMap by name.',
  'ca-qc-saint-jerome-ecole-secondaire-des-studios': 'The city gives no address and the school is not in OpenStreetMap by name.',
  'ca-qc-blainville-parc-dalencon': '"1330, rue d’Alençon" comes back as the whole street and the park is not in OpenStreetMap by name.',
  'ca-qc-saint-hyacinthe-patinoire-multisports-david-savard': 'The city gives no address and the rink is not in OpenStreetMap by name.',
  'ca-qc-saint-hyacinthe-patinoire-multisports-michel-archambault': 'The city gives no address and the rink is not in OpenStreetMap by name.',
  'ca-qc-saint-hyacinthe-patinoire-multisports-bruno-gervais': 'The city gives no address and the rink is not in OpenStreetMap by name.',
  'ca-qc-saint-hyacinthe-patinoire-permanente-saint-joseph': 'The city gives no address and the rink is not in OpenStreetMap by name; the Saint-Joseph corporation’s office address is not said to be the rink.',
  'ca-qc-saint-hyacinthe-patinoire-permanente-saint-thomas-daquin': 'The city gives no address and the rink is not in OpenStreetMap by name; the corporation’s office address is not said to be the rink.',
  'ca-qc-victoriaville-parc-du-cure-larue': 'The city gives no address and the park is not in OpenStreetMap by name.',
  'ca-qc-rouyn-noranda-montee-du-sourire': 'The city gives only "Montée du Sourire, rue Rioux"; there is no park of that name in OpenStreetMap, and the query answers with the Notre-Dame-du-Sourire neighbourhood.',
  'ca-qc-rouyn-noranda-olivier': 'The city gives only "rue Lavallée / avenue Gilles-Ricard" and no park of that name is in OpenStreetMap.',
  'ca-qc-rouyn-noranda-st-luc': 'The city gives only "chemin St-Luc" and no park of that name is in OpenStreetMap.',
  'ca-qc-rouyn-noranda-lac-dufault': 'The city gives only "avenue de l’Amitié"; OpenStreetMap has the Lac-Dufault district and lake but not the rink.',
  'ca-qc-rouyn-noranda-granada-eric-desjardins': 'The city gives only "rue Lafortune"; OpenStreetMap has the Granada district but not the rink.',
  'ca-qc-rouyn-noranda-mcwatters': 'The city gives only "rue McWatters"; the park query answers with Parc des Générations, which the city does not name as the rink.',
  'ca-qc-rouyn-noranda-arntfield': '"15, rue Fugère" is not in OpenStreetMap; only the village centre is.',
  'ca-qc-rouyn-noranda-beaudry': 'The city gives only "rang des Cyprès", which comes back as the whole road.',
  'ca-qc-rouyn-noranda-bellecombe': 'The city gives only "rue Champagne", which comes back as the whole street.',
  'ca-qc-rouyn-noranda-cadillac': 'The city gives only "3e avenue Ouest", which comes back as the whole street.',
  'ca-qc-rouyn-noranda-dalembert': 'The D’Alembert school is not in OpenStreetMap; only the village centre is.',
  'ca-qc-rouyn-noranda-destor': 'The Destor church is not in OpenStreetMap; only the village centre is.',
  'ca-qc-rouyn-noranda-rollet': 'The city gives only "rue Arseneault", which comes back as the whole street.',
  'ca-qc-val-dor-pente-de-ski': 'The city gives only "the end of rues Lefebvre and Ladouceur"; a street is not a rink.',
  'ca-qc-val-dor-jacola': 'The city gives only "Place Jacola", which is a street in OpenStreetMap.',
  'ca-qc-val-dor-secteur-lemoine': 'The city gives only "Massicotte / Morin", a corner that is not in OpenStreetMap; rue Massicotte alone is the whole street.',
  'ca-qc-val-dor-val-des-bois': 'The city gives only "Pilotte / chemin Val-des-Bois", a corner that is not in OpenStreetMap; the chemin alone is the whole road.',
  'ca-qc-val-dor-sullivan': 'The city gives only "rue Tremblay", which comes back as the whole street.',
  'ca-qc-val-dor-louvicourt': 'The city gives only "route 117"; Louvicourt comes back as the village centre.',
  'ca-qc-val-dor-bleu-blanc-bouge': '"1350, 6e Rue" comes back as the whole street and the rink is not in OpenStreetMap by name.',
  'ca-qc-magog-ruisseau': 'The city links only a Google Maps short link; the rink is not in OpenStreetMap by name and no address is given.',
  'ca-qc-westmount-parc-staynor': 'The city gives no address and Parc Staynor is not in OpenStreetMap by name.',
  'ca-qc-sept-iles-parc-mathieu-rousseau': 'The city gives no address and the park is not in OpenStreetMap by name.',
  'ca-qc-sept-iles-stade-holliday':
    'The city gives no address and Stade Holliday is not in OpenStreetMap; "Parc Holliday" answers with a wood and a park a kilometre apart, and the city does not say which holds the rinks.',
  'ca-qc-sept-iles-centre-communautaire-de-gallix': 'The city gives no address and the centre is not in OpenStreetMap; only the Gallix village centre is.',
};

const ALL = [
  ...MONTREAL, ...QUEBEC, ...LAVAL_RINKS, ...GATINEAU, ...LONGUEUIL, ...SHERBROOKE,
  ...SAGUENAY, ...LEVIS, ...TROIS_RIVIERES, ...TERREBONNE, ...BROSSARD, ...REPENTIGNY,
  ...DRUMMONDVILLE, ...SAINT_JEROME, ...GRANBY, ...BLAINVILLE, ...SAINT_HYACINTHE, ...RIMOUSKI,
  ...VICTORIAVILLE, ...ROUYN, ...VAL_DOR, ...MONT_TREMBLANT, ...MAGOG, ...WESTMOUNT, ...POINTE_CLAIRE, ...SEPT_ILES,
];
const PARKED = ALL.filter((r) => BLOCKED[r.id]).map(({ q, ...r }) => ({ ...r, region: 'QC', country: 'CA', blocked_on: BLOCKED[r.id] }));

export const region = {
  file: 'ca-qc',
  region: 'QC',
  country: 'CA',
  timezone: 'America/Toronto',
  records: ALL.filter((r) => !BLOCKED[r.id]).map((r) => ({ ...r, q: BY_NAME[r.id] ?? r.q })),
  pending: PARKED,
};
