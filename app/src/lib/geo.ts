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
