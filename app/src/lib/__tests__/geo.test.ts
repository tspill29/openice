import { anyWithin, byDistance, distanceMiles, nearest } from '../geo';
import type { Rink } from '@/data/types';

const DOWNTOWN = { lat: 44.9778, lon: -93.265 };

function at(id: string, lat: number, lon: number): Rink {
  return { id, name: id, lat, lon } as unknown as Rink;
}

// A straightforward distance, as a guard on everything below: the two helpers
// are only correct if they agree with this, and this is only useful if it is
// right. 44.9778,-93.265 to 45.0,-93.0 is 13.04 miles.
describe('distanceMiles', () => {
  it('measures a known pair', () => {
    expect(distanceMiles(DOWNTOWN, { lat: 45, lon: -93 })).toBeCloseTo(13.04, 2);
  });

  it('is zero for a point against itself, and symmetric', () => {
    expect(distanceMiles(DOWNTOWN, DOWNTOWN)).toBe(0);
    const far = { lat: 21.3, lon: -157.8 };
    expect(distanceMiles(DOWNTOWN, far)).toBeCloseTo(distanceMiles(far, DOWNTOWN), 6);
  });
});

// anyWithin skips candidates on latitude before measuring them. A band that is
// too NARROW is a wrong answer, and a wrong answer here means the map does not
// move to a skater who has a rink down the road. So these are mostly about the
// band never excluding something the real distance would include.
describe('anyWithin', () => {
  it('finds a rink inside the radius and not one outside it', () => {
    const rinks = [at('far', 21.3, -157.8), at('near', 45, -93)];
    expect(anyWithin(rinks, DOWNTOWN, 150)).toBe(true);
    expect(anyWithin([at('far', 21.3, -157.8)], DOWNTOWN, 150)).toBe(false);
  });

  it('says no for an empty list', () => {
    expect(anyWithin([], DOWNTOWN, 150)).toBe(false);
  });

  it('agrees with distanceMiles on either side of the boundary', () => {
    // Due north: 1 degree of latitude is 69.05 miles, so 2 degrees is ~138 and
    // 3 is ~207.
    const inside = at('in', DOWNTOWN.lat + 2, DOWNTOWN.lon);
    const outside = at('out', DOWNTOWN.lat + 3, DOWNTOWN.lon);
    expect(distanceMiles(DOWNTOWN, inside)).toBeLessThan(150);
    expect(distanceMiles(DOWNTOWN, outside)).toBeGreaterThan(150);
    expect(anyWithin([inside], DOWNTOWN, 150)).toBe(true);
    expect(anyWithin([outside], DOWNTOWN, 150)).toBe(false);
  });

  // The band is a filter, so the only bug that matters is a false negative: a
  // rink thrown out before it was measured. Sweep every bearing at radii either
  // side of the limit, at a few latitudes, and demand that the answer is the
  // exact distance's answer every time. A filter that is merely loose shows up
  // as nothing here, which is the point -- it costs a haversine that says no.
  it('answers exactly what the real distance answers', () => {
    const R = 3958.8;
    const disagreed: string[] = [];
    for (const lat of [0, 21.3, 44.9778, 64.8, 82]) {
      for (const miles of [1, 10, 150, 400]) {
        for (let bearing = 0; bearing < 360; bearing += 5) {
          for (const factor of [0.5, 0.9, 0.999, 1.001, 1.5]) {
            // Place the point by true great-circle bearing and distance, not by
            // a miles-per-degree approximation -- otherwise the test and the
            // code share an assumption and agree for the wrong reason.
            const d = (miles * factor) / R;
            const b = (bearing * Math.PI) / 180;
            const lat1 = (lat * Math.PI) / 180;
            const lat2 = Math.asin(
              Math.sin(lat1) * Math.cos(d) + Math.cos(lat1) * Math.sin(d) * Math.cos(b),
            );
            const lon2 =
              Math.atan2(
                Math.sin(b) * Math.sin(d) * Math.cos(lat1),
                Math.cos(d) - Math.sin(lat1) * Math.sin(lat2),
              ) * (180 / Math.PI);

            const from = { lat, lon: 0 };
            const rink = at('x', (lat2 * 180) / Math.PI, lon2);
            const filtered = anyWithin([rink], from, miles);
            const exact = distanceMiles(from, rink) <= miles;
            // Collected rather than asserted one at a time, because jest's
            // `expect` takes no message and a bare `false !== true` would not
            // say which of the 2,000 cases broke.
            if (filtered !== exact) {
              disagreed.push(`lat ${lat}, ${miles}mi, bearing ${bearing}, x${factor}`);
            }
          }
        }
      }
    }
    expect(disagreed).toEqual([]);
  });

  // Latitude does not wrap, so a skater west of the antimeridian and a rink
  // east of it are no harder than any other pair. This is here because the
  // first version of this function filtered on longitude too, where 179 and
  // -179 look 358 degrees apart, and the Aleutians are real US land out there.
  it('crosses the antimeridian', () => {
    const here = { lat: 52.9, lon: 179.5 };
    const across = at('attu', 52.9, -179.5);
    expect(distanceMiles(here, across)).toBeLessThan(50);
    expect(anyWithin([across], here, 50)).toBe(true);
  });

  it('stops at the first rink close enough', () => {
    // Not a timing assertion -- just that it does not need the whole list. The
    // second entry would throw if it were read.
    const poison = new Proxy(at('poison', 45, -93), {
      get() {
        throw new Error('anyWithin kept going after it had its answer');
      },
    });
    expect(anyWithin([at('near', 45, -93.265), poison], DOWNTOWN, 150)).toBe(true);
  });
});

describe('nearest', () => {
  const rinks = [
    at('far', 46.5, -93.265),
    at('close', 45.0, -93.265),
    at('closest', 44.99, -93.265),
    at('middling', 45.5, -93.265),
  ];

  it('returns the nearest first', () => {
    expect(nearest(rinks, DOWNTOWN, 4).map((r) => r.id)).toEqual([
      'closest',
      'close',
      'middling',
      'far',
    ]);
  });

  it('cuts to max', () => {
    expect(nearest(rinks, DOWNTOWN, 2).map((r) => r.id)).toEqual(['closest', 'close']);
  });

  it('asks for more than it has, and for none at all', () => {
    expect(nearest(rinks, DOWNTOWN, 99)).toHaveLength(4);
    expect(nearest(rinks, DOWNTOWN, 0)).toEqual([]);
    expect(nearest([], DOWNTOWN, 10)).toEqual([]);
  });

  it('hands back the objects it was given, not copies', () => {
    // The map puts these straight into Markers keyed by id, and the detail
    // screen is opened with the object. A copy would still work and would
    // quietly double the allocation on every pan.
    expect(nearest(rinks, DOWNTOWN, 1)[0]).toBe(rinks[2]);
  });

  it('agrees with byDistance about the order', () => {
    const tagged = byDistance(rinks, DOWNTOWN).map((r) => r.id);
    expect(nearest(rinks, DOWNTOWN, rinks.length).map((r) => r.id)).toEqual(tagged);
  });

  // `nearest` keeps only `max` candidates rather than sorting all of them, so
  // the thing worth testing is not that the answer is close to sorting -- it is
  // that it IS sorting, every time, down to which of two equally distant rinks
  // it picks. Anything less and the map swaps pins between two pans that landed
  // on the same frame.
  describe('selects exactly what sorting would', () => {
    /** A spread of rinks with no clustering, so no `max` lands on a tie. */
    function spread(n: number): Rink[] {
      const out: Rink[] = [];
      for (let i = 0; i < n; i += 1) {
        // Irrational-ish steps, so distances are distinct and the input order
        // has nothing to do with the distance order.
        out.push(at(`r${i}`, 30 + ((i * 7.13) % 25), -120 + ((i * 11.37) % 50)));
      }
      return out;
    }

    it.each([1, 2, 7, 249, 250, 251, 999, 1000])('for max = %i', (max) => {
      const rinks = spread(1000);
      const want = byDistance(rinks, DOWNTOWN)
        .slice(0, max)
        .map((r) => r.id);
      expect(nearest(rinks, DOWNTOWN, max).map((r) => r.id)).toEqual(want);
    });

    it('breaks a tie by input order, as a stable sort does', () => {
      // Three rinks on the same spot. Whichever two come first in the input are
      // the two that must come back, in that order.
      const same = [
        at('third', 45, -93.265),
        at('first', 44.99, -93.265),
        at('second', 44.99, -93.265),
      ];
      expect(nearest(same, DOWNTOWN, 2).map((r) => r.id)).toEqual(['first', 'second']);
      expect(nearest(same, DOWNTOWN, 3).map((r) => r.id)).toEqual(['first', 'second', 'third']);
    });

    it('still matches sorting when most of the set is duplicated coordinates', () => {
      // The real dataset holds rinks at identical coordinates -- a plaza with
      // two surfaces, a park that flooded two sheets -- so the tie-break has to
      // hold when ties are the common case and the cut falls inside one.
      const clustered: Rink[] = [];
      for (let i = 0; i < 600; i += 1) {
        clustered.push(at(`c${i}`, 45 + Math.floor(i / 40) * 0.5, -93.265));
      }
      const want = byDistance(clustered, DOWNTOWN)
        .slice(0, 250)
        .map((r) => r.id);
      expect(nearest(clustered, DOWNTOWN, 250).map((r) => r.id)).toEqual(want);
    });
  });
});
