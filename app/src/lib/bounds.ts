/**
 * The map's visible rectangle, and who is inside it.
 *
 * Map-first means the question "what is on screen" is asked on every pan, so it
 * lives here with the rest of the testable logic rather than inside a component
 * that only a device can run.
 *
 * Bounds are MapLibre's own order — [west, south, east, north] — so what comes
 * off `onRegionDidChange` can be passed straight in without being reshaped.
 */
import { distanceMiles, type Coords } from './geo';

export type Bounds = [west: number, south: number, east: number, north: number];

/** Degrees of latitude per mile. Good enough for a camera box; see `distanceMiles` for real distances. */
const LAT_DEG_PER_MILE = 1 / 69;

/**
 * Does this rectangle cross the antimeridian?
 *
 * The dataset runs from -152 to -52 so no rink is near 180, but the *camera*
 * can be: zoom out over the Pacific and MapLibre hands back a box whose west
 * is greater than its east. Read naively that box excludes everything, so the
 * sheet would empty out at the exact zoom where it should be fullest.
 */
export function wrapsAntimeridian(bounds: Bounds): boolean {
  return bounds[0] > bounds[2];
}

/**
 * How many degrees of longitude the box spans, the short way round.
 *
 * Modulo rather than a branch on `wrapsAntimeridian`, because padding can push
 * a box past ±180 without its west ending up greater than its east, and that
 * case needs the same arithmetic as a genuine wrap.
 */
export function lonSpan(bounds: Bounds): number {
  return (((bounds[2] - bounds[0]) % 360) + 360) % 360;
}

export function boundsCenter(bounds: Bounds): Coords {
  const [west, south, east, north] = bounds;
  const lon = wrapsAntimeridian(bounds) ? ((west + east + 360) / 2 + 180) % 360 - 180 : (west + east) / 2;
  return { lat: (south + north) / 2, lon };
}

/**
 * Grows the box by a fraction of its own size, so pins a little off-screen are
 * already drawn and do not pop in during a small pan.
 */
export function padBounds(bounds: Bounds, ratio: number): Bounds {
  const [west, south, east, north] = bounds;
  const latPad = (north - south) * ratio;
  const lonPad = lonSpan(bounds) * ratio;
  return [
    west - lonPad,
    Math.max(-90, south - latPad),
    east + lonPad,
    Math.min(90, north + latPad),
  ];
}

/**
 * Is a point inside the box?
 *
 * Latitude is a plain comparison. Longitude is measured as the point's offset
 * east of the box's west edge, wrapped into one turn of the globe, and compared
 * against the box's own span. That one expression covers the ordinary case, a
 * camera straddling the antimeridian, and a box that padding pushed past ±180
 * — which the obvious `lon >= west && lon <= east` gets wrong in both of the
 * last two.
 */
export function withinBounds(point: Coords, bounds: Bounds): boolean {
  const [, south, , north] = bounds;
  if (point.lat < south || point.lat > north) return false;
  // Zoomed out far enough to see the whole world: everything is in frame, and
  // the span arithmetic below would read a full turn as no turn at all.
  if (bounds[2] - bounds[0] >= 360) return true;
  const offset = (((point.lon - bounds[0]) % 360) + 360) % 360;
  return offset <= lonSpan(bounds);
}

/**
 * The rinks inside the box, in the order they were given.
 *
 * Order is the caller's business: the browse screen hands in an array already
 * sorted by distance from the skater, and filtering a sorted array leaves it
 * sorted — the same reason `search` can rely on `prepare` having sorted once.
 */
export function inBounds<T extends Coords>(rinks: readonly T[], bounds: Bounds): T[] {
  const found: T[] = [];
  for (const rink of rinks) if (withinBounds(rink, bounds)) found.push(rink);
  return found;
}

/**
 * A box of roughly this many miles around a point, for pointing the camera.
 *
 * Longitude degrees shrink towards the poles, so the longitude span is divided
 * by the cosine of the latitude; without that, a box over Yellowknife comes out
 * three times wider on the ground than the same box over Denver.
 */
export function boundsAround(center: Coords, miles: number): Bounds {
  const latPad = miles * LAT_DEG_PER_MILE;
  const shrink = Math.max(0.1, Math.cos((center.lat * Math.PI) / 180));
  const lonPad = latPad / shrink;
  return [center.lon - lonPad, center.lat - latPad, center.lon + lonPad, center.lat + latPad];
}

/** The box that holds every one of these points, padded a little so nothing sits on the edge. */
export function boundsOf(points: readonly Coords[], ratio = 0.15): Bounds | null {
  if (points.length === 0) return null;
  let [west, south, east, north] = [180, 90, -180, -90];
  for (const p of points) {
    if (p.lon < west) west = p.lon;
    if (p.lon > east) east = p.lon;
    if (p.lat < south) south = p.lat;
    if (p.lat > north) north = p.lat;
  }
  // A single point, or a row of them, gives a box with no height or no width,
  // which fitBounds cannot zoom to. Give it something to work with.
  const flat = 0.02;
  if (east - west < flat) {
    west -= flat / 2;
    east += flat / 2;
  }
  if (north - south < flat) {
    south -= flat / 2;
    north += flat / 2;
  }
  return padBounds([west, south, east, north], ratio);
}

/** How far the nearest of these is from the middle of the box, for the sheet's summary line. */
export function nearestWithin<T extends Coords>(rinks: readonly T[], bounds: Bounds): number | null {
  const center = boundsCenter(bounds);
  let best: number | null = null;
  for (const rink of rinks) {
    const d = distanceMiles(center, rink);
    if (best === null || d < best) best = d;
  }
  return best;
}
