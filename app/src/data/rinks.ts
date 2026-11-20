// The bundled dataset. This ships inside the build, which is the whole point:
// a skater in a parking lot with no signal still gets the directory, the map pins
// and every rink's detail page. The API only adds what can't be bundled — other
// people's condition reports and ratings.
//
// Regenerate with `npm run sync-data` after any change under data/rinks/.
import snapshot from '@/assets/data/rinks.json';
import type { Rink, Snapshot } from './types';

const data = snapshot as Snapshot;

export const DATASET_ETAG = data.etag;
export const DATASET_REGIONS = data.regions;

/** Every rink, name-sorted. Stable across launches, so list order never jumps. */
export const allRinks: Rink[] = [...data.rinks].sort((a, b) => a.name.localeCompare(b.name));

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

/** Only what the dataset actually covers. Add a row when a region file lands. */
const REGION_NAMES: Record<string, string> = {
  'US-CO': 'Colorado',
};
