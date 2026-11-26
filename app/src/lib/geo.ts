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
 * The map calls this on every pan and zoom, and only when more rinks are in
 * frame than it will draw -- so `max` is 250 and the input is everything
 * visible, which zoomed out is the whole dataset. That asymmetry is the whole
 * design: this keeps the best 250 seen so far in a max-heap keyed on distance,
 * so slot 0 is the worst one kept and one compare rejects a candidate that
 * cannot make the cut. The 19,750 rinks that lose are never copied and never
 * sorted.
 *
 * It replaced a version that measured each rink once into a `{mi, item}` pair
 * -- already the right call, and the reason the haversine count is unchanged
 * here -- but then sorted all of them to take the first 250. Same real dataset
 * grown by jittering coordinates, the lower-48 frame the map opens on, median
 * of 200 runs and 40 at the largest size:
 *
 *             in frame    sorting all    keeping 250
 *    1,899       1,525        0.47 ms        0.21 ms    2.2x
 *    5,000       4,020        1.34 ms        0.38 ms    3.5x
 *   20,000      15,860        6.40 ms        1.10 ms    5.8x
 *
 * Desktop V8; a phone is three to five times slower, so at the size the builder
 * is aimed at this is the difference between a pan that drops frames and one
 * that does not. It also allocates 250 slots in two typed arrays instead of
 * 20,000 objects, which is the part that matters on a device under memory
 * pressure: the old version made garbage proportional to the dataset on every
 * gesture.
 *
 * Ties are broken by input order, so the result is exactly what sorting gave --
 * not merely the same rinks. That is not tidiness. Two pans that land on the
 * same frame must choose the same pins, or pins swap places under the skater's
 * thumb for no reason; and the dataset really does hold rinks at identical
 * coordinates, so the tie is not hypothetical. Since `i` only grows, a
 * candidate tied with the worst one kept always loses, which is why the
 * `d < mi[0]` test below needs no tie case of its own.
 *
 * The items come back as they went in, untagged. The map wants rinks to put
 * pins on and `byDistance` is the one that tags, so adding `distance_mi` here
 * would mean copying every candidate to throw all but `max` of them away.
 */
export function nearest<T extends Coords>(items: readonly T[], from: Coords, max: number): T[] {
  const n = items.length;
  const k = Math.min(max, n);
  if (k <= 0) return [];

  // The best `k` seen so far, as a max-heap on (distance, input index). Two
  // parallel typed arrays rather than an array of objects: the heap is the one
  // thing here that is touched n times, and this way nothing is allocated per
  // candidate.
  const mi = new Float64Array(k);
  const idx = new Int32Array(k);
  let size = 0;

  /** Does slot `a` come later than slot `b` in the order being selected by? */
  function after(a: number, b: number): boolean {
    return mi[a] > mi[b] || (mi[a] === mi[b] && idx[a] > idx[b]);
  }

  function swap(a: number, b: number): void {
    const d = mi[a];
    mi[a] = mi[b];
    mi[b] = d;
    const i = idx[a];
    idx[a] = idx[b];
    idx[b] = i;
  }

  /** Sift the leaf at `leaf` up until its parent is no nearer than it. */
  function up(leaf: number): void {
    let j = leaf;
    while (j > 0) {
      const parent = (j - 1) >> 1;
      if (!after(j, parent)) break;
      swap(parent, j);
      j = parent;
    }
  }

  /** Sift the root down until both children are nearer than it. */
  function down(): void {
    let j = 0;
    for (;;) {
      const left = 2 * j + 1;
      if (left >= size) break;
      const right = left + 1;
      const child = right < size && after(right, left) ? right : left;
      if (!after(child, j)) break;
      swap(j, child);
      j = child;
    }
  }

  for (let i = 0; i < n; i += 1) {
    const d = distanceMiles(from, items[i]);
    if (size < k) {
      mi[size] = d;
      idx[size] = i;
      size += 1;
      up(size - 1);
    } else if (d < mi[0]) {
      mi[0] = d;
      idx[0] = i;
      down();
    }
  }

  // A heap is ordered at its root and nowhere else, and the caller wants them
  // nearest first. Sorting `k` slots is the only sort left.
  const slots = Array.from({ length: size }, (_, i) => i).sort(
    (a, b) => mi[a] - mi[b] || idx[a] - idx[b],
  );

  const out = new Array<T>(size);
  for (let i = 0; i < size; i += 1) out[i] = items[idx[slots[i]]];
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
