// The bundled dataset. This ships inside the build, which is the whole point:
// a skater in a parking lot with no signal still gets the directory, the map pins
// and every rink's detail page. The API only adds what can't be bundled — other
// people's condition reports and ratings.
//
// Regenerate with `npm run sync-data` after any change under data/rinks/.
import snapshot from '@/assets/data/rinks.json';
import type { Rink, Snapshot } from './types';

const data = snapshot as unknown as Snapshot;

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
 * The column list travels with the data, so a field the builder starts using
 * needs no change here. Older formats (plain rows, version 1 and 2) still load.
 */
function rehydrate(raw: Snapshot): Rink[] {
  const pool = (raw.pool ?? {}) as Record<string, unknown[]>;
  const sourcePool = raw.sourcePool;
  const columns = raw.columns;

  return (raw.rinks as unknown[]).map((packed) => {
    const rink: Record<string, unknown> = columns
      ? Object.fromEntries(
          (packed as unknown[])
            .map((value, i) => [columns[i], value] as const)
            // A null is a field this rink does not have, not a null value.
            .filter(([, value]) => value !== null),
        )
      : { ...(packed as Record<string, unknown>) };

    for (const field of Object.keys(pool)) {
      const index = rink[field];
      if (typeof index === 'number') rink[field] = pool[field][index];
    }

    if (sourcePool && Array.isArray(rink.sources)) {
      rink.sources = (rink.sources as number[]).map((i) => sourcePool[i]);
    }

    return rink as unknown as Rink;
  });
}

export const DATASET_ETAG = data.etag;
export const DATASET_REGIONS = data.regions;

/** Every rink, name-sorted. Stable across launches, so list order never jumps. */
export const allRinks: Rink[] = rehydrate(data).sort((a, b) => a.name.localeCompare(b.name));

const byId = new Map(allRinks.map((rink) => [rink.id, rink]));

export function getRink(id: string): Rink | undefined {
  return byId.get(id);
}

/** Regions present in the bundle, as `{ code: 'US-CO', label: 'Colorado', count }`. */
export function regionSummary(): { code: string; label: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const rink of allRinks) {
    const code = `${rink.country}-${rink.region}`;
    counts.set(code, (counts.get(code) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([code, count]) => ({ code, label: REGION_NAMES[code] ?? code, count }))
    .sort((a, b) => a.label.localeCompare(b.label));
}

/**
 * Every US state, not only the ones covered.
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
};
