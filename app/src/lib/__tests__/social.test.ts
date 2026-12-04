import { localDay } from '../api';

let mockStored: Record<string, string> = {};

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: async (key: string) => mockStored[key] ?? null,
    setItem: async (key: string, value: string) => {
      mockStored[key] = value;
    },
  },
}));

describe('localDay', () => {
  // The whole reason this function exists rather than
  // `toISOString().slice(0, 10)`: a check-in is keyed on the day the skater
  // thinks they skated, and an evening skate west of Greenwich is already
  // tomorrow in UTC. The API keys on this value for exactly that reason.
  it('is the phone’s day, not UTC’s', () => {
    // 9 pm on the 4th in Denver is 04:00 on the 5th in UTC.
    const evening = new Date(Date.UTC(2026, 11, 5, 4, 0, 0));
    expect(evening.toISOString().slice(0, 10)).toBe('2026-12-05');

    const local = localDay(evening);
    const expected = `${evening.getFullYear()}-${String(evening.getMonth() + 1).padStart(2, '0')}-${String(
      evening.getDate(),
    ).padStart(2, '0')}`;
    expect(local).toBe(expected);
  });

  it('pads a single-digit month and day', () => {
    expect(localDay(new Date(2026, 0, 5, 12))).toBe('2026-01-05');
    expect(localDay(new Date(2026, 10, 30, 12))).toBe('2026-11-30');
  });
});

describe('remembering your own review', () => {
  // `require` after resetModules, not a dynamic import: the module keeps the
  // store in a module-scope variable, so each test needs a fresh copy, and
  // import() needs --experimental-vm-modules under this Jest.
  type Module = typeof import('../myreviews');
  const fresh = (): Module => {
    jest.resetModules();
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('../myreviews') as Module;
  };

  beforeEach(() => {
    mockStored = {};
  });

  it('gives back what this phone last said about a rink', async () => {
    const { rememberReview, useMyReview } = fresh();
    await rememberReview('us-mn-a', { stars: 4, review: 'Boards all the way round' });
    await rememberReview('us-mn-b', { stars: 2, review: null });

    const stored = JSON.parse(mockStored['openice.myreviews']) as Record<string, unknown>;
    expect(stored['us-mn-a']).toEqual({ stars: 4, review: 'Boards all the way round' });
    expect(stored['us-mn-b']).toEqual({ stars: 2, review: null });
    expect(typeof useMyReview).toBe('function');
  });

  it('replaces rather than appends, the way the API does', async () => {
    const { rememberReview } = fresh();
    await rememberReview('us-mn-a', { stars: 4, review: 'First go' });
    await rememberReview('us-mn-a', { stars: 5, review: 'Thought about it more' });

    const stored = JSON.parse(mockStored['openice.myreviews']) as Record<string, unknown>;
    expect(Object.keys(stored)).toEqual(['us-mn-a']);
    expect(stored['us-mn-a']).toEqual({ stars: 5, review: 'Thought about it more' });
  });

  it('drops a stored shape it cannot read instead of handing it to the sheet', async () => {
    // A half-written file, or a shape from an older build. The sheet would show
    // a star count of `undefined` and post it, so these are dropped on load.
    mockStored['openice.myreviews'] = JSON.stringify({
      'us-mn-good': { stars: 3, review: 'Fine' },
      'us-mn-nostars': { review: 'Words but no stars' },
      'us-mn-silly': { stars: 9 },
      'us-mn-notanobject': 'four stars',
    });

    const { rememberReview } = fresh();
    await rememberReview('us-mn-new', { stars: 1 });

    const stored = JSON.parse(mockStored['openice.myreviews']) as Record<string, unknown>;
    expect(Object.keys(stored).sort()).toEqual(['us-mn-good', 'us-mn-new']);
  });

  it('survives a storage file that is not JSON at all', async () => {
    mockStored['openice.myreviews'] = 'not json';
    const { rememberReview } = fresh();
    await expect(rememberReview('us-mn-a', { stars: 3 })).resolves.toBeUndefined();
  });
});
