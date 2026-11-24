import { env, SELF } from 'cloudflare:test';
import { beforeEach, describe, expect, it } from 'vitest';
import { distanceMiles, seedRinks } from './helpers';

const DOWNTOWN = { lat: 44.9778, lon: -93.265 };

// Distances from DOWNTOWN, roughly: Near 0.7mi, Mid 7mi, Far 35mi, Away 400mi.
const RINKS = [
  { id: 'far', name: 'Far Rink', lat: 45.4778, lon: -93.265, kind: 'pond', lights: true },
  { id: 'near', name: 'Near Rink', lat: 44.9878, lon: -93.265, kind: 'flooded', pickup: true },
  { id: 'away', name: 'Away Rink', lat: 44.9778, lon: -101.265, kind: 'flooded', region: 'SD' },
  { id: 'mid', name: 'Mid Rink', lat: 45.0778, lon: -93.265, kind: 'refrigerated', pickup: true, lights: true },
];

async function near(query: string) {
  const res = await SELF.fetch(
    `https://t/v1/rinks?near=${DOWNTOWN.lat},${DOWNTOWN.lon}&${query}`,
  );
  expect(res.status).toBe(200);
  return (await res.json()) as { count: number; rinks: { id: string; distance_mi: number }[] };
}

describe('GET /v1/rinks?near=', () => {
  beforeEach(() => seedRinks(RINKS));

  // The distance is computed in SQL now. This is the test that it is the same
  // haversine the app uses, not an approximation that happens to sort right.
  it('returns the true distance, agreeing with the app to two decimals', async () => {
    const { rinks } = await near('radius=500&limit=10');
    for (const got of rinks) {
      const seed = RINKS.find((r) => r.id === got.id)!;
      const expected = Number(distanceMiles(DOWNTOWN.lat, DOWNTOWN.lon, seed.lat, seed.lon).toFixed(2));
      expect(got.distance_mi).toBe(expected);
    }
  });

  it('orders by distance, nearest first', async () => {
    const { rinks } = await near('radius=500&limit=10');
    expect(rinks.map((r) => r.id)).toEqual(['near', 'mid', 'far', 'away']);
  });

  it('excludes anything beyond the radius', async () => {
    expect((await near('radius=10&limit=10')).rinks.map((r) => r.id)).toEqual(['near', 'mid']);
    expect((await near('radius=1&limit=10')).rinks.map((r) => r.id)).toEqual(['near']);
  });

  // `limit` is applied in SQL after the ordering. Applied before, this would
  // return an arbitrary rink rather than the closest one.
  it('applies limit to the nearest, not to an arbitrary slice', async () => {
    const { count, rinks } = await near('radius=500&limit=2');
    expect(count).toBe(2);
    expect(rinks.map((r) => r.id)).toEqual(['near', 'mid']);
  });

  // Every filter shifts the bind order of the distance parameters. Getting that
  // wrong returns plausible-looking wrong answers, so each one is checked, and
  // then two together.
  describe('combined with each filter', () => {
    it('region', async () => {
      expect((await near('radius=500&limit=10&region=SD')).rinks.map((r) => r.id)).toEqual(['away']);
    });

    it('kind', async () => {
      expect((await near('radius=500&limit=10&kind=flooded')).rinks.map((r) => r.id)).toEqual(['near', 'away']);
    });

    it('pickup', async () => {
      expect((await near('radius=500&limit=10&pickup=1')).rinks.map((r) => r.id)).toEqual(['near', 'mid']);
    });

    it('lights', async () => {
      expect((await near('radius=500&limit=10&lights=1')).rinks.map((r) => r.id)).toEqual(['mid', 'far']);
    });

    it('q, matching name', async () => {
      expect((await near('radius=500&limit=10&q=Mid')).rinks.map((r) => r.id)).toEqual(['mid']);
    });

    it('cost', async () => {
      expect((await near('radius=500&limit=10&cost=free')).rinks).toHaveLength(4);
    });

    it('two at once, with the distance still correct', async () => {
      const { rinks } = await near('radius=500&limit=10&pickup=1&lights=1');
      expect(rinks.map((r) => r.id)).toEqual(['mid']);
      const seed = RINKS.find((r) => r.id === 'mid')!;
      expect(rinks[0].distance_mi).toBe(
        Number(distanceMiles(DOWNTOWN.lat, DOWNTOWN.lon, seed.lat, seed.lon).toFixed(2)),
      );
    });
  });

  it('rejects a malformed or out-of-range origin', async () => {
    // `44.9,` and `,` are the ones worth having a test for. `Number('')` is 0,
    // so before this was fixed a client that lost half its coordinate got a
    // cheerful list of rinks near the Gulf of Guinea rather than an error.
    for (const bad of ['abc', '200,0', '0,200', '44.9', '44.9,', ',44.9', ',', 'a,b', '1,2,3']) {
      const res = await SELF.fetch(`https://t/v1/rinks?near=${encodeURIComponent(bad)}`);
      expect(res.status, `near=${JSON.stringify(bad)}`).toBe(400);
    }
  });

  it('treats an empty near= as no origin at all, not as an error', async () => {
    // Deliberate, and the one case that is not a 400: an absent value behaves
    // like an absent parameter, so the response is the plain name-sorted list.
    const res = await SELF.fetch('https://t/v1/rinks?near=&limit=10');
    expect(res.status).toBe(200);
    const { rinks } = (await res.json()) as { rinks: { name: string; distance_mi?: number }[] };
    expect(rinks.map((r) => r.name)).toEqual(['Away Rink', 'Far Rink', 'Mid Rink', 'Near Rink']);
    expect(rinks.every((r) => r.distance_mi === undefined)).toBe(true);
  });
});

describe('GET /v1/rinks without near', () => {
  beforeEach(() => seedRinks(RINKS));

  it('sorts by name and carries no distance', async () => {
    const res = await SELF.fetch('https://t/v1/rinks?limit=10');
    const { rinks } = (await res.json()) as { rinks: { name: string; distance_mi?: number }[] };
    expect(rinks.map((r) => r.name)).toEqual(['Away Rink', 'Far Rink', 'Mid Rink', 'Near Rink']);
    expect(rinks.every((r) => r.distance_mi === undefined)).toBe(true);
  });

  it('honours limit, and clamps it to the maximum', async () => {
    const two = await (await SELF.fetch('https://t/v1/rinks?limit=2')).json() as { count: number };
    expect(two.count).toBe(2);
    // 9999 is over MAX_LIMIT; it must not error, just cap.
    const lots = await (await SELF.fetch('https://t/v1/rinks?limit=9999')).json() as { count: number };
    expect(lots.count).toBe(4);
  });

  it('filters by region without a near origin', async () => {
    const { rinks } = await (await SELF.fetch('https://t/v1/rinks?region=SD')).json() as { rinks: { id: string }[] };
    expect(rinks.map((r) => r.id)).toEqual(['away']);
  });

  it('accepts a region with or without the country prefix', async () => {
    const bare = await (await SELF.fetch('https://t/v1/rinks?region=sd')).json() as { count: number };
    const full = await (await SELF.fetch('https://t/v1/rinks?region=US-SD')).json() as { count: number };
    expect(bare.count).toBe(1);
    expect(full.count).toBe(1);
  });
});

// The listing is `ORDER BY name LIMIT ?`, and before migration 0005 nothing
// could satisfy that order: SQLite scanned, then built a temp B-tree to sort
// what it had read, so the work was proportional to the table rather than to
// the 50 rows asked for. Production reported 1042 rows read to return 50 of
// 521 rinks, and D1 bills rows read.
//
// Nothing about the ANSWERS changed, which is why this is a test about the
// plan. Dropping the index, or ordering by a column that has none, would leave
// every assertion in this file passing and quietly put the cost back.
describe('the listing orders from an index, not a sort', () => {
  async function planFor(sql: string): Promise<string> {
    const { results } = await env.DB.prepare(`EXPLAIN QUERY PLAN ${sql}`).all<{
      detail: string;
    }>();
    return (results ?? []).map((row) => row.detail).join(' | ');
  }

  it('walks rink_name_idx for an unfiltered page', async () => {
    const plan = await planFor('SELECT doc FROM rink ORDER BY name LIMIT 50');
    expect(plan).toContain('rink_name_idx');
    expect(plan).not.toContain('TEMP B-TREE');
  });

  it('gets the region filter and the order from one index', async () => {
    // rink_region_idx carries `name` as its last column for exactly this.
    const plan = await planFor(
      "SELECT doc FROM rink WHERE country = 'US' AND region = 'MN' ORDER BY name LIMIT 50",
    );
    expect(plan).toContain('rink_region_idx');
    expect(plan).not.toContain('TEMP B-TREE');
  });
});
