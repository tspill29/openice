import { byCheckins, matchesFilter, prepare, search } from '../browse';
import { byDistance } from '../geo';
import type { Rink } from '@/data/types';

const BASE: Rink = {
  id: 'us-mn-test-one',
  name: 'Van Cleve Park',
  kind: 'flooded',
  lat: 44.98,
  lon: -93.22,
  city: 'Minneapolis',
  region: 'MN',
  country: 'US',
  timezone: 'America/Chicago',
  sheets: 2,
  boards: 'full',
  cost: 'unknown',
  maintainer: 'district',
  sources: [],
  status: 'seasonal',
};

const rink = (over: Partial<Rink> = {}): Rink => ({ ...BASE, ...over });

const SET: Rink[] = [
  rink({ id: 'far', name: 'Far Rink', city: 'Duluth', lat: 46.79, lon: -92.1 }),
  rink({ id: 'near', name: 'Near Rink', city: 'Minneapolis', pickup: true, lights: true, cost: 'free' }),
  rink({ id: 'mid', name: 'Middle Rink', city: 'Saint Paul', lat: 44.95, lon: -93.09 }),
];

const HERE = { lat: 44.98, lon: -93.22 };

describe('prepare', () => {
  it('sorts by distance when the location is known', () => {
    const out = prepare(SET, HERE);
    expect(out.map((r) => r.id)).toEqual(['near', 'mid', 'far']);
    expect(out[0].distance_mi).toBeLessThan(out[2].distance_mi!);
  });

  it('leaves the order alone when it is not', () => {
    // A refused location is a normal answer, not an error: the list just keeps
    // whatever order it was given.
    expect(prepare(SET, null).map((r) => r.id)).toEqual(['far', 'near', 'mid']);
  });

  // `prepare` measures and tags in one pass rather than calling `byDistance`
  // and copying its result. These pin the behaviour that change could have
  // moved: the order, the distances themselves, and whether the key is there
  // at all when there is no location to measure from.
  it('orders and measures exactly as byDistance does', () => {
    const want = byDistance(SET, HERE);
    const got = prepare(SET, HERE);
    expect(got.map((r) => r.id)).toEqual(want.map((r) => r.id));
    expect(got.map((r) => r.distance_mi)).toEqual(want.map((r) => r.distance_mi));
  });

  it('agrees with byDistance when rinks sit on the same spot', () => {
    // A stable sort leaves equal distances in input order, and so must this —
    // the browse list is rebuilt whenever the location changes, and rows that
    // swap for no reason are rows that move under a thumb.
    const same = [
      rink({ id: 'a', name: 'A', lat: 45, lon: -93.1 }),
      rink({ id: 'b', name: 'B', lat: 45, lon: -93.1 }),
      rink({ id: 'c', name: 'C', lat: 44.99, lon: -93.2 }),
      rink({ id: 'd', name: 'D', lat: 45, lon: -93.1 }),
    ];
    expect(prepare(same, HERE).map((r) => r.id)).toEqual(byDistance(same, HERE).map((r) => r.id));
  });

  it('adds no distance key when there is no location', () => {
    // Not merely undefined: `byDistance` was never called, so the field was
    // never introduced, and the cache and the API see what JSON.stringify of
    // these objects gives.
    const out = prepare(SET, null);
    expect('distance_mi' in out[0]).toBe(false);
    expect('distance_mi' in prepare(SET, HERE)[0]).toBe(true);
  });
});

describe('search', () => {
  const prepared = prepare(SET, HERE);

  it('keeps the distance order after filtering', () => {
    // This is the property the whole optimisation rests on. If filtering ever
    // stopped preserving order, the list would look randomly sorted and the
    // sort-once trick would be silently wrong.
    const out = search(prepared, 'rink', 'all');
    expect(out.map((r) => r.id)).toEqual(['near', 'mid', 'far']);
  });

  it('matches a name or a town', () => {
    expect(search(prepared, 'duluth', 'all').map((r) => r.id)).toEqual(['far']);
    expect(search(prepared, 'middle', 'all').map((r) => r.id)).toEqual(['mid']);
  });

  it('treats a bare state code as the state', () => {
    expect(search(prepared, 'mn', 'all')).toHaveLength(3);
    expect(search(prepared, 'MN', 'all')).toHaveLength(3);
  });

  it('ignores case and surrounding space', () => {
    expect(search(prepared, '  DuLuTh ', 'all').map((r) => r.id)).toEqual(['far']);
  });

  it('finds an accented name typed plainly, and the other way round', () => {
    const set = prepare([rink({ id: 'mtl', name: 'Parc La Fontaine', city: 'Montréal', region: 'QC', country: 'CA' })], null);
    for (const q of ['montreal', 'Montréal', 'MONTREAL', 'qc']) {
      expect(search(set, q, 'all').map((r) => r.id)).toEqual(['mtl']);
    }
    const nl = prepare([rink({ id: 'stj', name: 'The Loop', city: 'St. John’s' })], null);
    expect(search(nl, "st. john's", 'all')).toHaveLength(1);
  });

  it('returns everything for an empty query', () => {
    expect(search(prepared, '', 'all')).toHaveLength(3);
    expect(search(prepared, '   ', 'all')).toHaveLength(3);
  });

  it('applies the filter as well as the query', () => {
    expect(search(prepared, 'rink', 'hockey').map((r) => r.id)).toEqual(['near']);
    expect(search(prepared, 'duluth', 'hockey')).toHaveLength(0);
  });
});

describe('matchesFilter', () => {
  it('only calls a rink hockey when the dataset says so', () => {
    expect(matchesFilter(rink({ pickup: true }), 'hockey')).toBe(true);
    expect(matchesFilter(rink({ stick_and_puck: true }), 'hockey')).toBe(true);
    // Unknown is not a yes — the same rule the rest of the app follows.
    expect(matchesFilter(rink(), 'hockey')).toBe(false);
  });

  it('does not call an unknown cost free', () => {
    expect(matchesFilter(rink({ cost: 'free' }), 'free')).toBe(true);
    expect(matchesFilter(rink({ cost: 'unknown' }), 'free')).toBe(false);
  });

  it('does not call unknown lighting lit', () => {
    expect(matchesFilter(rink({ lights: true }), 'lights')).toBe(true);
    expect(matchesFilter(rink(), 'lights')).toBe(false);
    expect(matchesFilter(rink({ lights: false }), 'lights')).toBe(false);
  });
});

describe('byCheckins', () => {
  const rinks = [
    { id: 'near-quiet' },
    { id: 'middling-busy' },
    { id: 'far-quiet' },
    { id: 'far-busiest' },
  ];

  it('puts the busiest first', () => {
    const order = byCheckins(rinks, { 'middling-busy': 4, 'far-busiest': 9 }).map((r) => r.id);
    expect(order).toEqual(['far-busiest', 'middling-busy', 'near-quiet', 'far-quiet']);
  });

  it('keeps the order it was given where counts tie', () => {
    // The input arrives distance-sorted, so two rinks with the same tally are
    // still listed nearest first.
    const order = byCheckins(rinks, { 'near-quiet': 3, 'far-quiet': 3 }).map((r) => r.id);
    expect(order).toEqual(['near-quiet', 'far-quiet', 'middling-busy', 'far-busiest']);
  });

  it('treats a rink nobody checked into as zero, not as missing', () => {
    // The API leaves quiet rinks out of the counts entirely, so absent and zero
    // have to mean the same thing here or those rinks fall off the list.
    const order = byCheckins(rinks, {});
    expect(order.map((r) => r.id)).toEqual(rinks.map((r) => r.id));
    expect(order).toHaveLength(rinks.length);
  });

  it('does not reorder the array it was handed', () => {
    const input = [...rinks];
    byCheckins(input, { 'far-busiest': 9 });
    // `visible` is a memo the map screen hands straight to the list; sorting it
    // in place would change what the other order shows.
    expect(input.map((r) => r.id)).toEqual(rinks.map((r) => r.id));
  });
});
