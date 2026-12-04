import {
  boundsAround,
  boundsCenter,
  boundsOf,
  inBounds,
  lonSpan,
  nearestWithin,
  padBounds,
  withinBounds,
  wrapsAntimeridian,
  type Bounds,
} from '../bounds';

/** Colorado Springs and a box around it, the same one the spike downloads. */
const SPRINGS: Bounds = [-105.05, 38.72, -104.6, 38.96];
const PALMER = { lat: 38.8339, lon: -104.8214 };

describe('withinBounds', () => {
  it('finds a point inside', () => {
    expect(withinBounds(PALMER, SPRINGS)).toBe(true);
  });

  it('rejects a point outside on longitude', () => {
    expect(withinBounds({ lat: 38.8, lon: -103 }, SPRINGS)).toBe(false);
  });

  it('rejects a point outside on latitude', () => {
    expect(withinBounds({ lat: 40, lon: -104.8 }, SPRINGS)).toBe(false);
  });

  it('includes the edges', () => {
    expect(withinBounds({ lat: 38.72, lon: -105.05 }, SPRINGS)).toBe(true);
    expect(withinBounds({ lat: 38.96, lon: -104.6 }, SPRINGS)).toBe(true);
  });

  /**
   * The case the obvious comparison gets wrong. No rink is near 180 — the
   * dataset stops at -152 — but the camera reaches it the moment you zoom out
   * over the Pacific, and a naive read empties the sheet at exactly the zoom
   * where it should be fullest.
   */
  describe('across the antimeridian', () => {
    const WRAPPED: Bounds = [170, -10, -170, 10];

    it('is recognised as wrapping', () => {
      expect(wrapsAntimeridian(WRAPPED)).toBe(true);
      expect(wrapsAntimeridian(SPRINGS)).toBe(false);
    });

    it('spans 20 degrees, not 340', () => {
      expect(lonSpan(WRAPPED)).toBe(20);
    });

    it('holds points on both sides of the line', () => {
      expect(withinBounds({ lat: 0, lon: 175 }, WRAPPED)).toBe(true);
      expect(withinBounds({ lat: 0, lon: -175 }, WRAPPED)).toBe(true);
      expect(withinBounds({ lat: 0, lon: 180 }, WRAPPED)).toBe(true);
    });

    it('does not hold the far side of the world', () => {
      expect(withinBounds({ lat: 0, lon: 0 }, WRAPPED)).toBe(false);
      expect(withinBounds({ lat: 0, lon: -104 }, WRAPPED)).toBe(false);
    });

    it('centres on the line rather than halfway round the globe', () => {
      expect(boundsCenter(WRAPPED).lon).toBeCloseTo(-180, 6);
      expect(boundsCenter([170, -10, -150, 10]).lon).toBeCloseTo(-170, 6);
    });
  });

  /** Padding can push a box past ±180 while leaving west below east. */
  it('handles a box padded past the date line', () => {
    const padded = padBounds([-179, 30, -175, 35], 0.6);
    expect(padded[0]).toBeLessThan(-180);
    expect(wrapsAntimeridian(padded)).toBe(false);
    expect(withinBounds({ lat: 32, lon: 179 }, padded)).toBe(true);
    expect(withinBounds({ lat: 32, lon: 0 }, padded)).toBe(false);
  });

  it('holds everything when the whole world is in frame', () => {
    expect(withinBounds({ lat: 0, lon: 0 }, [-180, -90, 180, 90])).toBe(true);
    expect(withinBounds(PALMER, [-180, -90, 180, 90])).toBe(true);
  });
});

describe('padBounds', () => {
  it('grows the box by a fraction of its own size', () => {
    const [west, south, east, north] = padBounds([-10, -10, 10, 10], 0.5);
    expect(west).toBe(-20);
    expect(east).toBe(20);
    expect(south).toBe(-20);
    expect(north).toBe(20);
  });

  it('does not pad latitude past the poles', () => {
    const [, south, , north] = padBounds([-10, -80, 10, 80], 1);
    expect(south).toBe(-90);
    expect(north).toBe(90);
  });
});

describe('inBounds', () => {
  const rinks = [
    { id: 'a', lat: 38.83, lon: -104.82 },
    { id: 'b', lat: 44.98, lon: -93.26 },
    { id: 'c', lat: 38.9, lon: -104.7 },
  ];

  it('keeps only what is in frame', () => {
    expect(inBounds(rinks, SPRINGS).map((r) => r.id)).toEqual(['a', 'c']);
  });

  /**
   * The browse screen hands in an array already sorted by distance from the
   * skater and relies on the order surviving, the same way `search` relies on
   * `prepare` having sorted once.
   */
  it('preserves the order it was given', () => {
    const reversed = [...rinks].reverse();
    expect(inBounds(reversed, SPRINGS).map((r) => r.id)).toEqual(['c', 'a']);
  });

  it('returns nothing rather than throwing on an empty set', () => {
    expect(inBounds([], SPRINGS)).toEqual([]);
  });
});

describe('boundsAround', () => {
  it('makes a box of about the requested size', () => {
    const [west, south, east, north] = boundsAround(PALMER, 69);
    expect(north - south).toBeCloseTo(2, 3);
    // Wider in degrees than it is tall, because longitude degrees are shorter
    // this far north.
    expect(east - west).toBeGreaterThan(north - south);
  });

  it('widens further towards the pole', () => {
    const denver = boundsAround({ lat: 39, lon: -105 }, 50);
    const yellowknife = boundsAround({ lat: 62, lon: -114 }, 50);
    expect(yellowknife[2] - yellowknife[0]).toBeGreaterThan(denver[2] - denver[0]);
  });
});

describe('boundsOf', () => {
  it('is null for nothing', () => {
    expect(boundsOf([])).toBeNull();
  });

  it('holds every point given', () => {
    const points = [
      { lat: 38.83, lon: -104.82 },
      { lat: 44.98, lon: -93.26 },
    ];
    const box = boundsOf(points, 0)!;
    for (const point of points) expect(withinBounds(point, box)).toBe(true);
  });

  it('gives a single point a box with area, so a camera can fit it', () => {
    const box = boundsOf([PALMER], 0)!;
    expect(box[2]).toBeGreaterThan(box[0]);
    expect(box[3]).toBeGreaterThan(box[1]);
    expect(withinBounds(PALMER, box)).toBe(true);
  });
});

describe('nearestWithin', () => {
  it('measures from the middle of the box', () => {
    const miles = nearestWithin([PALMER], SPRINGS);
    expect(miles).not.toBeNull();
    expect(miles!).toBeLessThan(5);
  });

  it('is null when there is nothing to measure', () => {
    expect(nearestWithin([], SPRINGS)).toBeNull();
  });
});
