import * as Location from 'expo-location';
import type { Rink, NearbyRink } from '@/data/types';

export type Coords = { lat: number; lon: number };

/** Miles between two points. Haversine — plenty for "which rink is closest". */
export function distanceMiles(a: Coords, b: Coords): number {
  const R = 3958.8;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Sort a list by distance from `from`, nearest first, and tag each with its miles. */
export function byDistance(rinks: Rink[], from: Coords): NearbyRink[] {
  return rinks
    .map((rink) => ({ ...rink, distance_mi: distanceMiles(from, { lat: rink.lat, lon: rink.lon }) }))
    .sort((a, b) => a.distance_mi - b.distance_mi);
}

/**
 * Is anything here within `miles` of `from`?
 *
 * The map asks this to decide whether to move the camera onto the skater, and
 * the answer is a boolean, so there is no reason to measure every rink. This
 * stops at the first one close enough, and skips most of the rest on latitude
 * before any haversine runs.
 *
 * It replaced `Math.min(...rinks.map(...))`, which measured every rink to find
 * the smallest and then compared it once. At 20,000 rinks, desktop V8, median
 * of 15: 2.08 ms against 0.00 with a rink nearby, and 1.93 against 0.04 with
 * nothing within range. It also built a 20,000-element array and spread it as
 * 20,000 arguments into a call. V8 raises RangeError at about 200,000 of those,
 * so the directory as aimed is a fifth of the way to a crash on an engine we do
 * not ship; Hermes's own limit is not documented, which is the same reason
 * `rehydrate` does not use `new Function`.
 *
 * The prefilter is latitude only, and deliberately loose. A longitude box would
 * reject more, but a correct one needs `asin(sin(r/R) / cos(lat))` and then has
 * to handle longitudes wrapping at the antimeridian and a box wider than the
 * world near the poles -- three things that can be wrong, to save a few
 * milliseconds in the one case where nothing is nearby and the camera is not
 * going to move anyway. Latitude does not wrap and has no polar case.
 *
 * 68 rather than 69 because the filter must never reject something the exact
 * distance would keep. A degree of latitude is shortest at the equator, 68.70
 * miles, so dividing by 68 makes the band wider than it needs to be everywhere.
 * Being generous costs a haversine that then says no; being tight would leave
 * the map sitting on a national view with a rink down the road.
 */
export function anyWithin(rinks: readonly Coords[], from: Coords, miles: number): boolean {
  const dLat = miles / 68;

  for (let i = 0; i < rinks.length; i += 1) {
    const rink = rinks[i];
    if (Math.abs(rink.lat - from.lat) > dLat) continue;
    if (distanceMiles(from, rink) <= miles) return true;
  }
  return false;
}

/**
 * The `max` nearest to `from`, nearest first.
 *
 * Each distance is computed once and sorted on, rather than recomputed inside
 * the comparator. A comparator that measures is the easiest version to write
 * and does O(n log n) haversines instead of n: sorting 20,000 candidates took
 * 35.55 ms that way and 10.83 ms this way, and the map does it on every pan and
 * zoom, so it is the difference between a gesture that settles and one that
 * stutters.
 *
 * The items come back as they went in, untagged. The map wants rinks to put
 * pins on and `byDistance` is the one that tags, so adding `distance_mi` here
 * would mean copying every candidate to throw all but `max` of them away.
 */
export function nearest<T extends Coords>(items: readonly T[], from: Coords, max: number): T[] {
  const keyed = new Array<{ mi: number; item: T }>(items.length);
  for (let i = 0; i < items.length; i += 1) {
    keyed[i] = { mi: distanceMiles(from, items[i]), item: items[i] };
  }
  keyed.sort((a, b) => a.mi - b.mi);

  const out = new Array<T>(Math.min(max, keyed.length));
  for (let i = 0; i < out.length; i += 1) out[i] = keyed[i].item;
  return out;
}

export type LocationResult =
  | { ok: true; coords: Coords }
  | { ok: false; reason: 'denied' | 'disabled' | 'failed' };

/**
 * Where the skater is, if they'll say. Asks once; a refusal is a normal answer,
 * not an error state — every screen works without it, just unsorted.
 */
export async function currentLocation(): Promise<LocationResult> {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== Location.PermissionStatus.GRANTED) return { ok: false, reason: 'denied' };

    if (!(await Location.hasServicesEnabledAsync())) return { ok: false, reason: 'disabled' };

    // Balanced, not Best: we are choosing between rinks miles apart, and the
    // high-accuracy fix costs battery in the cold for no benefit.
    const fix = await Location.getLastKnownPositionAsync({ maxAge: 5 * 60 * 1000 })
      ?? (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));

    return { ok: true, coords: { lat: fix.coords.latitude, lon: fix.coords.longitude } };
  } catch {
    return { ok: false, reason: 'failed' };
  }
}
