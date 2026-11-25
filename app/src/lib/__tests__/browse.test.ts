import { matchesFilter, prepare, search } from '../browse';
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
