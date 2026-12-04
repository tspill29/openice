import { bundledSnapshot, rehydrate } from '@/data/rinks';
import { matchesFilter, type Filter } from '../browse';
import {
  CLUSTER_PROPERTIES,
  chipFilter,
  clusterCount,
  clusterFilter,
  pinProperties,
  pinSource,
  type Chip,
  type PinFilter,
} from '../pins';
import type { Rink } from '@/data/types';

const RINKS: Rink[] = rehydrate(bundledSnapshot);
const FILTERS: Filter[] = ['all', 'hockey', 'free', 'lights'];
const CHIPS: Chip[] = ['hockey', 'free', 'lights'];

/**
 * A reader for the handful of expression shapes this module emits.
 *
 * Not a MapLibre implementation — just enough to answer "would the map draw
 * this pin", so the answer can be held against `matchesFilter` over the whole
 * dataset. If `pins.ts` ever emits a shape this does not know, it throws rather
 * than quietly passing.
 */
function draws(filter: PinFilter | null, props: Record<string, number | string>): boolean {
  if (filter === null) return true;
  const [op, left, right] = filter as [string, unknown[], unknown];
  const [get, key] = left as [string, string];
  if (get !== 'get') throw new Error(`unknown operand ${JSON.stringify(left)}`);
  if (op === '==') return props[key] === right;
  if (op === '>') return (props[key] as number) > (right as number);
  throw new Error(`unknown operator ${op}`);
}

/**
 * What a cluster of these rinks would carry, by running the aggregates the
 * source is configured with rather than by assuming what they add up to.
 */
function clusterOf(rinks: readonly Rink[]): Record<string, number> {
  const totals: Record<string, number> = { point_count: rinks.length };
  for (const chip of CHIPS) {
    const [operator, map] = CLUSTER_PROPERTIES[chip];
    const [plus, accumulated] = operator as [string, unknown[]];
    expect(plus).toBe('+');
    expect(accumulated).toEqual(['accumulated']);
    const [get, key] = map as [string, string];
    expect(get).toBe('get');
    totals[chip] = rinks.reduce(
      (sum, rink) => sum + (pinProperties(rink) as unknown as Record<string, number>)[key],
      0,
    );
  }
  return totals;
}

describe('pinSource', () => {
  it('carries every rink once', () => {
    const source = pinSource(RINKS);
    expect(source.features).toHaveLength(RINKS.length);
    expect(new Set(source.features.map((f) => f.id)).size).toBe(RINKS.length);
  });

  it('puts the point where the rink is', () => {
    const [first] = pinSource([RINKS[0]]).features;
    expect(first.geometry.coordinates).toEqual([RINKS[0].lon, RINKS[0].lat]);
  });

  it('carries only what the layers and the filters need', () => {
    // The source is built once and lives for the life of the dataset, so what
    // is on a feature is what the app pays for 1,901 times over.
    const [first] = pinSource([RINKS[0]]).features;
    expect(Object.keys(first.properties).sort()).toEqual(['free', 'hockey', 'id', 'lights']);
  });
});

describe('chipFilter agrees with matchesFilter', () => {
  // The whole reason pins.ts is allowed to exist. If these diverge, the map and
  // the sheet below it are showing different sets of rinks.
  it.each(FILTERS)('over every rink in the dataset: %s', (filter) => {
    const expression = chipFilter(filter);
    const disagreements = RINKS.filter(
      (rink) =>
        draws(expression, pinProperties(rink) as unknown as Record<string, number | string>) !==
        matchesFilter(rink, filter),
    );
    expect(disagreements.map((rink) => rink.id)).toEqual([]);
  });

  it('filters nothing for "all"', () => {
    expect(chipFilter('all')).toBeNull();
    expect(clusterFilter('all')).toBeNull();
  });

  it('actually narrows for each chip', () => {
    for (const chip of CHIPS) {
      const drawn = RINKS.filter((rink) =>
        draws(chipFilter(chip), pinProperties(rink) as unknown as Record<string, number | string>),
      );
      expect(drawn.length).toBeGreaterThan(0);
      expect(drawn.length).toBeLessThan(RINKS.length);
    }
  });
});

describe('clusters answer for themselves', () => {
  // A cluster hides the pins inside it, so a filtered map depends entirely on
  // the aggregates: the bubble must appear when it holds a match and say how
  // many, with no chance to look at the points again.
  it.each(CHIPS)('draws a cluster if and only if it holds one: %s', (chip) => {
    const cluster = clusterFilter(chip);
    for (let start = 0; start + 40 <= RINKS.length; start += 173) {
      const batch = RINKS.slice(start, start + 40);
      const held = batch.filter((rink) => matchesFilter(rink, chip)).length;
      expect(draws(cluster, clusterOf(batch))).toBe(held > 0);
    }
  });

  it.each(CHIPS)('counts what it holds, not what it contains: %s', (chip) => {
    const batch = RINKS.slice(0, 300);
    const totals = clusterOf(batch);
    expect(totals[chip]).toBe(batch.filter((rink) => matchesFilter(rink, chip)).length);
    expect(totals[chip]).toBeLessThan(totals.point_count);
    expect(clusterCount(chip)).toEqual(['to-string', ['get', chip]]);
  });

  it('uses MapLibre’s own abbreviated count when nothing is filtered', () => {
    expect(clusterCount('all')).toEqual(['get', 'point_count_abbreviated']);
  });
});
