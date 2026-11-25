import { env } from 'cloudflare:test';
import { SEARCH_REBUILD, SEED_ANALYZE } from '../scripts/seed-sql.mjs';

/** A device id the Worker will accept: it insists on a real UUID. */
export function device(): string {
  return crypto.randomUUID();
}

export type SeedRink = {
  id: string;
  name: string;
  lat: number;
  lon: number;
  city?: string;
  region?: string;
  country?: string;
  kind?: string;
  cost?: string;
  pickup?: boolean;
  lights?: boolean;
};

/**
 * Put rinks in the D1 cache the way `scripts/seed.mjs` does, including the
 * `doc` column — the API returns `doc` verbatim, so a test that skipped it
 * would pass while the endpoint returned nothing useful.
 *
 * That includes rebuilding the `rink_fts` search index, using the release's own
 * statements rather than a copy of them. `/v1/rinks?q=` reads the index and
 * nothing else, so a helper that filled `rink` alone would make every search
 * test pass against an empty index — which is to say, pass while finding
 * nothing.
 */
export async function seedRinks(rinks: SeedRink[]): Promise<void> {
  for (const r of rinks) {
    const full = {
      id: r.id,
      name: r.name,
      lat: r.lat,
      lon: r.lon,
      city: r.city ?? 'Testville',
      region: r.region ?? 'MN',
      country: r.country ?? 'US',
      kind: r.kind ?? 'flooded',
      cost: r.cost ?? 'free',
      pickup: r.pickup ?? null,
      lights: r.lights ?? null,
      timezone: 'America/Chicago',
      status: 'open',
      sources: [],
    };
    // OR REPLACE so a `beforeEach` in a file can call this more than once:
    // storage is shared within a test file (see the note in vitest.config.ts).
    await env.DB.prepare(
      `INSERT OR REPLACE INTO rink (id, name, kind, lat, lon, city, region, country, timezone, doc,
                                    status, pickup, stick_and_puck, lights, cost, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
    )
      .bind(
        full.id, full.name, full.kind, full.lat, full.lon, full.city, full.region,
        full.country, full.timezone, JSON.stringify(full), full.status,
        full.pickup === null ? null : full.pickup ? 1 : 0,
        null,
        full.lights === null ? null : full.lights ? 1 : 0,
        full.cost,
      )
      .run();
  }

  // ANALYZE as well as the index rebuild, so a plan test here sees the plans
  // production will use. Without statistics SQLite picks a different index for
  // a two-filter query than it picks with them, and a test that seeded without
  // this would assert the wrong one and pass.
  await env.DB.batch([...SEARCH_REBUILD, ...SEED_ANALYZE].map((sql) => env.DB.prepare(sql)));
}

/** The haversine the app uses, kept here so tests assert against an independent copy. */
export function distanceMiles(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const R = 3958.8;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(bLat - aLat);
  const dLon = toRad(bLon - aLon);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function jpeg(bytes = 64): Uint8Array {
  const out = new Uint8Array(bytes);
  out[0] = 0xff;
  out[1] = 0xd8;
  out[2] = 0xff;
  return out;
}

export const json = (body: unknown, dev = device()) => ({
  method: 'POST',
  headers: { 'content-type': 'application/json', 'X-Device-Id': dev },
  body: JSON.stringify(body),
});

/** Post a condition report and return its id. */
export async function postReport(rinkId: string, dev = device()): Promise<string> {
  const { SELF } = await import('cloudflare:test');
  const res = await SELF.fetch(
    `https://t/v1/rinks/${rinkId}/conditions`,
    json({ ice: 'good' }, dev),
  );
  if (res.status !== 201) throw new Error(`report failed: ${res.status} ${await res.text()}`);
  return ((await res.json()) as { id: string }).id;
}
