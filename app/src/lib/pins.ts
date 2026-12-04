// Rinks as map pins, and how the map narrows them.
//
// This exists because of one measurement. The map was handed a FeatureCollection
// built from whatever the search and the chips had left, which meant a new
// collection — 352 KB at today's 1,901 rinks, 4,006 KB at the 20,000 the builder
// is heading for — crossed the bridge and was re-clustered natively every time
// either changed.
//
// Nothing about the pins changes when you tap a chip. The same rinks are in the
// same places; some of them should stop being drawn. That is a filter, and
// MapLibre applies filters to a source it already holds, for free. So the chips
// are expressions now and the source stays put.
//
// Typed search is the one case that still rebuilds the source, and that is not
// an oversight. A clustered source replaces the points inside a cluster with the
// cluster, so below the clustering zoom the individual matches are not in the
// tile to filter down to; narrowing by id would simply lose them. Rebuilding
// with the matches keeps the counts honest, and a real query for a town sends a
// few features where the old code sent all of them.
//
// Which means there are now two ways to say "only free rinks" — `matchesFilter`
// in browse.ts for the sheet, and `chipFilter` here for the map — and if they
// ever disagree the map and the list are showing different things, which is the
// exact bug that killing the List/Map toggle was meant to end. They are tested
// against each other over the real dataset in __tests__/pins.test.ts. Keep that
// test passing or take one of them out.
import { playable } from './format';
import type { Filter } from './browse';
import type { Rink } from '@/data/types';

/**
 * A MapLibre filter or style expression.
 *
 * Typed loosely on purpose: this module has no business importing the map
 * library, and an expression is a JSON array either way.
 */
export type PinFilter = unknown[];

/** The chips that actually narrow anything. `all` is the absence of one. */
export type Chip = Exclude<Filter, 'all'>;

/**
 * What travels with each pin.
 *
 * Kept to what the layers paint with and what a filter asks about. The booleans
 * are 0/1 because that is what a GL expression compares cleanly and what the
 * cluster aggregates below can sum, and they are computed here, in JavaScript,
 * by the same `playable` the rest of the app uses — the expressions only read
 * them back.
 */
export type PinProperties = {
  id: string;
  hockey: 0 | 1;
  free: 0 | 1;
  lights: 0 | 1;
};

export function pinProperties(rink: Rink): PinProperties {
  return {
    id: rink.id,
    hockey: playable(rink) ? 1 : 0,
    free: rink.cost === 'free' ? 1 : 0,
    lights: rink.lights === true ? 1 : 0,
  };
}

/** One FeatureCollection. Built once per dataset, not per chip. */
export function pinSource(rinks: readonly Rink[]) {
  return {
    type: 'FeatureCollection' as const,
    features: rinks.map((rink) => ({
      type: 'Feature' as const,
      id: rink.id,
      properties: pinProperties(rink),
      geometry: { type: 'Point' as const, coordinates: [rink.lon, rink.lat] },
    })),
  };
}

/**
 * How many of each kind a cluster holds.
 *
 * Without these a cluster is just a count, and a filtered map would show "47"
 * over a bubble holding four free rinks. Each entry sums its own 0/1 property up
 * the cluster tree, so the cluster knows its own answer for every chip and the
 * clustered source never has to be rebuilt to narrow it.
 */
export const CLUSTER_PROPERTIES: Record<Chip, [unknown[], unknown[]]> = {
  hockey: [['+', ['accumulated'], ['get', 'hockey']], ['get', 'hockey']],
  free: [['+', ['accumulated'], ['get', 'free']], ['get', 'free']],
  lights: [['+', ['accumulated'], ['get', 'lights']], ['get', 'lights']],
};

/**
 * The filter for a chip over single pins, or null for "everything".
 *
 * Mirrors `matchesFilter`. Null rather than a tautological expression because
 * MapLibre skips filtering entirely when there is none, and "all" is the common
 * case.
 */
export function chipFilter(filter: Filter): PinFilter | null {
  return filter === 'all' ? null : ['==', ['get', filter], 1];
}

/** The same chip, asked of a cluster: draw it only if it holds one. */
export function clusterFilter(filter: Filter): PinFilter | null {
  return filter === 'all' ? null : ['>', ['get', filter], 0];
}

/**
 * What a cluster bubble says.
 *
 * Unfiltered that is MapLibre's own abbreviated count. Under a chip it has to be
 * the aggregate, which has no abbreviated twin — acceptable, because a chip
 * narrows enough that four digits do not come up.
 */
export function clusterCount(filter: Filter): PinFilter {
  return filter === 'all'
    ? ['get', 'point_count_abbreviated']
    : ['to-string', ['get', filter]];
}
