// The bundled dataset, and how to unpack it.
//
// This copy ships inside the build, which is the whole point: a skater in a
// parking lot with no signal still gets the directory, the map pins and every
// rink's detail page. It is the floor and it is never thrown away.
//
// It is not necessarily the copy on screen. `./dataset.ts` owns that, and will
// put a newer snapshot in front of this one when it has fetched one. Nothing
// here knows or cares — this module's job is the bundle and the unpacking.
//
// Regenerate with `npm run sync-data` after any change under data/rinks/.
import snapshot from '@/assets/data/rinks.json';
import type { Rink, Snapshot } from './types';

/** The copy compiled into the build. Always valid, possibly not the newest. */
export const bundledSnapshot = snapshot as unknown as Snapshot;

/**
 * The bundle is packed, not plain. Three things happen to it, and this undoes
 * all three in one pass at startup:
 *
 *  - repeated values (notes, urls, hours) are stored once in a pool and
 *    referenced by index, because one parks department page is the source for
 *    every rink it runs;
 *  - each citation is interned on its own, so two rinks sharing one source of
 *    three still share it;
 *  - the key names are gone, and each rink is a row against a shared column
 *    list — `"country":` is ten bytes on every rink, and that was 22% of the
 *    file.
 *
 * Together that is 55% off the plain form. Nothing downstream knows: `allRinks`
 * is ordinary `Rink[]`.
 *
 * This runs on every cold start, before the first screen, so it is written for
 * speed rather than for elegance. Three versions of it, measured on the same
 * fixture — the real dataset copied up to 20,000 rinks with the string fields
 * varied per copy, so the pools are as large as they would really be — on
 * desktop V8, median of 21 runs:
 *
 *   the obvious version   123.1 ms
 *   one property at a time 51.5 ms
 *   one object literal     22.1 ms   what this does now
 *
 * The obvious version is `Object.fromEntries` of a mapped, filtered row and
 * then a pool pass keyed by field name. What it spends is per-rink work that is
 * really per-dataset work: two throwaway arrays per rink from the
 * `.map().filter()`, another from `Object.keys(pool)` inside the loop, and a
 * pool lookup by field name when the column index already says which pool a
 * value came from. So the column list is walked once up front to work out, per
 * position, which pool that position draws from.
 *
 * The remaining 29 ms is the shape of the objects. The loop used to `continue`
 * past an absent field, which means a rink with no phone number is a different
 * shape from one with a phone number: by the end of 20,000 rinks the engine has
 * seen dozens of shapes, every property write on the way in is polymorphic, and
 * so is every `rink.name` read afterwards. Building one object literal with
 * every field named, present or not, gives the whole dataset one shape. The
 * values go in via `cell` first because a literal cannot be written around
 * per-position pool lookups.
 *
 * It costs two things. An absent field is now a key holding `undefined` rather
 * than no key at all — `'phone' in rink` is true where it used to be false,
 * though `rink.phone` is `undefined` either way and `JSON.stringify` still
 * leaves it out, which is what the API and the cache file see. And the field
 * list is in source rather than read off the data, so a column the builder
 * starts sending arrives through the slower `extras` path until somebody adds
 * it to `FIELDS`. A test asserts the list covers the bundle, so that is a
 * failure in CI rather than a quiet loss of speed.
 *
 * Older formats (plain rows, version 1 and 2) still load by the slower path,
 * which is fine: they are small.
 *
 * `new Function` would be faster still — a constructor compiled per column
 * list measured 7.9 ms — and it is not used, because Hermes's documentation
 * neither promises it nor rules it out and the tests run on node. It would pass
 * here and throw on a phone.
 *
 * Two further packings were prototyped against the real 521-rink dataset and
 * rejected on the numbers, so that nobody spends the afternoon again:
 *
 *  - Column-major, with every low-cardinality string pooled and sparse columns
 *    stored as `{index: value}` instead of padded with nulls. The nulls really
 *    are 21% of the row block, and `size_ft` really does occupy 2.6 KB to say
 *    something about three rinks. But it came out only 12% smaller raw and 3%
 *    smaller gzipped, with rehydrate no faster, which does not pay for a fourth
 *    format in both the packer and this function. It stayed 12% at 5,000 and
 *    20,000 rinks too, so it does not improve with scale.
 *  - Folding `byDistance`'s map into `prepare`'s, saving one full object copy
 *    per rink. Real, and 23% of that step at 20,000 rinks — but 0.1 ms at 521,
 *    and it couples `geo` to `browse` to get it.
 *    Taken on 2026-11-27, on the heap rather than the clock: the copy it
 *    removes is 8.8 MB at 20,000 rinks. The 23% held, and the coupling turned
 *    out to go the other way — `browse` imports `distanceMiles` and nothing
 *    moved. See `prepare` in ../lib/browse.ts.
 *
 * The thing that will actually matter is the size of this bundle. Metro inlines
 * this JSON as an object literal and Hermes compiles it ahead of time, so what
 * ships is 621 KB of bytecode against 593 KB of JSON -- a 3% overhead, which is
 * as good as it gets. At the 20,000 rinks the builder is aimed at the packed
 * JSON projects to 8.6 MB, so roughly 9 MB of a skater's storage for a national
 * directory of which they will look at one county. Packing does not fix that;
 * not bundling all of it does. Refreshing at runtime, which `./dataset.ts` now
 * does, fixes the staleness but not the size -- the build still carries the
 * whole directory so that the app works with no signal on the day it is
 * installed.
 *
 * Three quarters of that weight is prose only the detail screen shows. The
 * options, the four fixes that measured out as dead ends, and what would
 * trigger taking one, are in ../../../docs/BUNDLE.md.
 */
export function rehydrate(raw: Snapshot): Rink[] {
  const pool = (raw.pool ?? {}) as Record<string, unknown[]>;
  const sourcePool = raw.sourcePool;
  const columns = raw.columns;
  const packed = raw.rinks as unknown[];

  // Version 1 and 2: the rinks are objects already, pooled by field name.
  if (!columns) {
    const fields = Object.keys(pool);

    // Version 1 with nothing pooled, which is not a legacy case at all: it is
    // the shape `GET /v1/snapshot` serves by default, specified plain in
    // docs/SPEC.md §3 so that anyone reusing the open dataset does not have to
    // know the packing. With no pool and no source pool, the copy below resolves
    // nothing and returns objects identical to the ones handed in -- 12.8 ms and
    // 4.3 MB at 20,000 rinks to change nothing.
    //
    // It was once the path every launch took, because the app cached what it
    // downloaded and it downloaded plain. Since 2026-11-28 it asks
    // `?format=packed` and caches that, so a cached snapshot normally comes back
    // through the version-3 path below. This stays the path for a phone holding
    // a plain file written by an older build, for a Worker too old to know the
    // parameter, and for anyone running this code against the public endpoint.
    //
    // Still a new array, so `byName`'s in-place sort cannot reach the caller's
    // snapshot. The rink objects themselves are now shared with it, which is
    // safe for two reasons that want to stay true: nothing in the app mutates a
    // rink, and `toDataset` takes only `etag`, `generated` and `regions` off
    // the snapshot before dropping it.
    if (fields.length === 0 && !sourcePool) return (packed as Rink[]).slice();

    return packed.map((row) => {
      const rink = { ...(row as Record<string, unknown>) };
      for (const field of fields) {
        const index = rink[field];
        if (typeof index === 'number') rink[field] = pool[field][index];
      }
      if (sourcePool && Array.isArray(rink.sources)) {
        rink.sources = (rink.sources as number[]).map((i) => sourcePool[i]);
      }
      return rink as unknown as Rink;
    });
  }

  // Version 3: rows against the column list. Resolve the per-position pools once.
  const poolFor = columns.map((column) => pool[column]);
  const sourcesAt = columns.indexOf('sources');
  const width = columns.length;
  const out: Rink[] = new Array(packed.length);

  // Where each known field sits in this dataset's column list. A field the
  // snapshot does not carry points one past the end, where `cell` is never
  // written, so it reads as undefined without a branch per field per rink.
  // (`columns.indexOf` would return -1, and reading a negative index is a miss
  // on the elements store and a walk up the prototype chain.)
  const where = (field: string): number => {
    const i = columns.indexOf(field);
    return i >= 0 ? i : width;
  };
  const at = {
    id: where('id'),
    name: where('name'),
    kind: where('kind'),
    lat: where('lat'),
    lon: where('lon'),
    address: where('address'),
    city: where('city'),
    region: where('region'),
    country: where('country'),
    timezone: where('timezone'),
    elevation_ft: where('elevation_ft'),
    sheets: where('sheets'),
    size_ft: where('size_ft'),
    boards: where('boards'),
    nets: where('nets'),
    lights: where('lights'),
    warming_house: where('warming_house'),
    restrooms: where('restrooms'),
    skate_rental: where('skate_rental'),
    pickup: where('pickup'),
    stick_and_puck: where('stick_and_puck'),
    cost: where('cost'),
    cost_note: where('cost_note'),
    prices: where('prices'),
    season: where('season'),
    hours_note: where('hours_note'),
    hours: where('hours'),
    maintainer: where('maintainer'),
    phone: where('phone'),
    url: where('url'),
    notes: where('notes'),
    photos: where('photos'),
    provenance: where('provenance'),
    contributed_at: where('contributed_at'),
    sources: where('sources'),
    status: where('status'),
    verified_at: where('verified_at'),
  };
  // Anything the snapshot carries that this build has never heard of. See the
  // note above: the fast path cannot name it, so it is assigned afterwards.
  const extras: number[] = [];
  for (let i = 0; i < width; i += 1) if (!FIELD_SET.has(columns[i])) extras.push(i);

  const cell: unknown[] = new Array(width);

  for (let r = 0; r < packed.length; r += 1) {
    const row = packed[r] as unknown[];
    for (let i = 0; i < width; i += 1) {
      const value = row[i];
      // A null is a field this rink does not have, not a null value.
      if (value === null || value === undefined) cell[i] = undefined;
      else {
        const column = poolFor[i];
        if (column) cell[i] = column[value as number];
        else if (i === sourcesAt && sourcePool) cell[i] = (value as number[]).map((j) => sourcePool[j]);
        else cell[i] = value;
      }
    }

    const rink = {
      id: cell[at.id],
      name: cell[at.name],
      kind: cell[at.kind],
      lat: cell[at.lat],
      lon: cell[at.lon],
      address: cell[at.address],
      city: cell[at.city],
      region: cell[at.region],
      country: cell[at.country],
      timezone: cell[at.timezone],
      elevation_ft: cell[at.elevation_ft],
      sheets: cell[at.sheets],
      size_ft: cell[at.size_ft],
      boards: cell[at.boards],
      nets: cell[at.nets],
      lights: cell[at.lights],
      warming_house: cell[at.warming_house],
      restrooms: cell[at.restrooms],
      skate_rental: cell[at.skate_rental],
      pickup: cell[at.pickup],
      stick_and_puck: cell[at.stick_and_puck],
      cost: cell[at.cost],
      cost_note: cell[at.cost_note],
      prices: cell[at.prices],
      season: cell[at.season],
      hours_note: cell[at.hours_note],
      hours: cell[at.hours],
      maintainer: cell[at.maintainer],
      phone: cell[at.phone],
      url: cell[at.url],
      notes: cell[at.notes],
      photos: cell[at.photos],
      provenance: cell[at.provenance],
      contributed_at: cell[at.contributed_at],
      sources: cell[at.sources],
      status: cell[at.status],
      verified_at: cell[at.verified_at],
    } as Record<string, unknown>;

    for (let e = 0; e < extras.length; e += 1) rink[columns[extras[e]]] = cell[extras[e]];

    out[r] = rink as unknown as Rink;
  }

  return out;
}

/**
 * Every field a rink can have, in one fixed order, mirroring `Rink` in
 * ./types.ts -- which mirrors data/rink.schema.json. Change one, change all
 * three; `npm test` says so if you miss this one.
 *
 * It is a list in source rather than something read off the data because its
 * whole purpose is to be known at compile time. See `rehydrate`.
 */
const FIELDS = [
  'id', 'name', 'kind', 'lat', 'lon', 'address', 'city', 'region', 'country', 'timezone',
  'elevation_ft', 'sheets', 'size_ft', 'boards', 'nets', 'lights', 'warming_house', 'restrooms',
  'skate_rental', 'pickup', 'stick_and_puck', 'cost', 'cost_note', 'prices', 'season',
  'hours_note', 'hours', 'maintainer', 'phone', 'url', 'notes', 'photos', 'provenance',
  'contributed_at', 'sources', 'status', 'verified_at',
] as const;

const FIELD_SET: ReadonlySet<string> = new Set(FIELDS);

/** The fields `rehydrate` builds directly, for the test that keeps the list honest. */
export const REHYDRATED_FIELDS: readonly string[] = FIELDS;

/**
 * Regions present in a dataset, as `{ code: 'US-CO', label: 'Colorado', count }`.
 *
 * Takes the rinks rather than reading a module-level list, because which rinks
 * are on screen is now a runtime question — see `./dataset.ts`.
 */
export function regionSummary(rinks: Rink[]): { code: string; label: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const rink of rinks) {
    const code = `${rink.country}-${rink.region}`;
    counts.set(code, (counts.get(code) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([code, count]) => ({ code, label: REGION_NAMES[code] ?? code, count }))
    .sort((a, b) => a.label.localeCompare(b.label));
}

/**
 * Every US state and Canadian province, not only the ones covered.
 *
 * This used to hold one row — Colorado — and was supposed to grow with the
 * dataset. It didn't, so for a while the More tab listed eight states as
 * "US-MN" and the like. A list that must be edited in step with another list
 * will eventually not be; states do not change, so hold all of them.
 */
const REGION_NAMES: Record<string, string> = {
  'US-AK': 'Alaska',
  'US-AL': 'Alabama',
  'US-AR': 'Arkansas',
  'US-AZ': 'Arizona',
  'US-CA': 'California',
  'US-CO': 'Colorado',
  'US-CT': 'Connecticut',
  'US-DC': 'District of Columbia',
  'US-DE': 'Delaware',
  'US-FL': 'Florida',
  'US-GA': 'Georgia',
  'US-HI': 'Hawaii',
  'US-IA': 'Iowa',
  'US-ID': 'Idaho',
  'US-IL': 'Illinois',
  'US-IN': 'Indiana',
  'US-KS': 'Kansas',
  'US-KY': 'Kentucky',
  'US-LA': 'Louisiana',
  'US-MA': 'Massachusetts',
  'US-MD': 'Maryland',
  'US-ME': 'Maine',
  'US-MI': 'Michigan',
  'US-MN': 'Minnesota',
  'US-MO': 'Missouri',
  'US-MS': 'Mississippi',
  'US-MT': 'Montana',
  'US-NC': 'North Carolina',
  'US-ND': 'North Dakota',
  'US-NE': 'Nebraska',
  'US-NH': 'New Hampshire',
  'US-NJ': 'New Jersey',
  'US-NM': 'New Mexico',
  'US-NV': 'Nevada',
  'US-NY': 'New York',
  'US-OH': 'Ohio',
  'US-OK': 'Oklahoma',
  'US-OR': 'Oregon',
  'US-PA': 'Pennsylvania',
  'US-RI': 'Rhode Island',
  'US-SC': 'South Carolina',
  'US-SD': 'South Dakota',
  'US-TN': 'Tennessee',
  'US-TX': 'Texas',
  'US-UT': 'Utah',
  'US-VA': 'Virginia',
  'US-VT': 'Vermont',
  'US-WA': 'Washington',
  'US-WI': 'Wisconsin',
  'US-WV': 'West Virginia',
  'US-WY': 'Wyoming',
  'CA-AB': 'Alberta',
  'CA-BC': 'British Columbia',
  'CA-MB': 'Manitoba',
  'CA-NB': 'New Brunswick',
  'CA-NL': 'Newfoundland and Labrador',
  'CA-NS': 'Nova Scotia',
  'CA-NT': 'Northwest Territories',
  'CA-NU': 'Nunavut',
  'CA-ON': 'Ontario',
  'CA-PE': 'Prince Edward Island',
  'CA-QC': 'Québec',
  'CA-SK': 'Saskatchewan',
  'CA-YT': 'Yukon',
};
