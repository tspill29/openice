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
 * speed rather than for elegance. The obvious version — `Object.fromEntries` of
 * a mapped, filtered row, then a pool pass keyed by field name — measured 71 ms
 * for 20,000 rinks; this one measures 11 ms for the same input and the same
 * output. Three things cost that 60 ms, all of them per-rink work that is
 * really per-dataset work:
 *
 *  - two throwaway arrays per rink, from the `.map().filter()` feeding
 *    `Object.fromEntries`;
 *  - `Object.keys(pool)` called inside the loop, so one more array per rink;
 *  - a pool lookup by field name, when the column index already says which
 *    pool a value came from.
 *
 * So the column list is walked once up front to work out, per position,
 * which pool that position draws from. After that each rink is one pass over
 * its own row with no allocation but the object itself.
 *
 * The column list travels with the data, so a field the builder starts using
 * needs no change here. Older formats (plain rows, version 1 and 2) still load
 * by the slower path, which is fine: they are small.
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
 *
 * The thing that will actually matter is the size of this bundle: 310 KB today,
 * but 13.6 MB raw (2.9 MB gzipped) at the 20,000 rinks the builder is aimed at,
 * all of it shipped in the binary. Packing does not fix that; not bundling all
 * of it does. Refreshing at runtime, which `./dataset.ts` now does, fixes the
 * staleness but not the size — the build still carries a whole national
 * directory so that the app works with no signal on the day it is installed.
 */
export function rehydrate(raw: Snapshot): Rink[] {
  const pool = (raw.pool ?? {}) as Record<string, unknown[]>;
  const sourcePool = raw.sourcePool;
  const columns = raw.columns;
  const packed = raw.rinks as unknown[];

  // Version 1 and 2: the rinks are objects already, pooled by field name.
  if (!columns) {
    const fields = Object.keys(pool);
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

  for (let r = 0; r < packed.length; r += 1) {
    const row = packed[r] as unknown[];
    const rink: Record<string, unknown> = {};
    for (let i = 0; i < width; i += 1) {
      const value = row[i];
      // A null is a field this rink does not have, not a null value.
      if (value === null || value === undefined) continue;
      const column = poolFor[i];
      if (column) rink[columns[i]] = column[value as number];
      else if (i === sourcesAt && sourcePool) {
        rink[columns[i]] = (value as number[]).map((j) => sourcePool[j]);
      } else rink[columns[i]] = value;
    }
    out[r] = rink as unknown as Rink;
  }

  return out;
}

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
