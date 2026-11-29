// What the phone does with a second copy of the dataset.
//
// This is the part that can lose rinks. The directory used to be fixed at build
// time and therefore could only be wrong by being old; now a snapshot off the
// network or off mockDisk can replace it, and a bad one would replace a working
// directory with a broken or a smaller one. So the rules worth pinning here are
// mostly refusals: what the app declines to adopt, and that declining leaves it
// showing exactly what it had.
//
// The whole path is under test -- the conditional request, the decision, and the
// file -- with only the filesystem, AsyncStorage and `fetch` standing in. Those
// three are the parts jest cannot have.
import type { Rink } from '@/data/types';

// The `mock` prefix is not decoration: jest forbids a mock factory from
// touching an outer variable unless it is named this way, since a factory runs
// before the file's own initialisers.
/** The one file `data/cache.ts` writes, in memory. */
let mockDisk: string | null = null;

jest.mock('expo-file-system', () => ({
  Paths: { cache: 'file:///cache/' },
  File: class {
    get exists() {
      return mockDisk !== null;
    }
    create() {
      mockDisk ??= '';
    }
    write(text: string) {
      mockDisk = text;
    }
    delete() {
      mockDisk = null;
    }
    async text() {
      if (mockDisk === null) throw new Error('no such file');
      return mockDisk;
    }
  },
}));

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

const CHECKED_AT = 'openice.dataset.checkedAt';

// Deliberately absurd, so these never depend on when the bundle was built.
const LATER = '2099-01-01T00:00:00.000Z';
const EARLIER = '2000-01-01T00:00:00.000Z';

type DatasetModule = typeof import('@/data/dataset');

/**
 * A fresh copy of the module under test.
 *
 * The current dataset is module state, unpacked from the bundle the moment the
 * module is first imported — which is the right shape for the app and means
 * every test here needs its own instance.
 */
function load(): DatasetModule {
  let module!: DatasetModule;
  jest.isolateModules(() => {
    // isolateModules hands back a fresh module graph synchronously; an import
    // would be hoisted out of it and every test would share one dataset.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    module = require('@/data/dataset') as DatasetModule;
  });
  return module;
}

function rink(id: string, over: Partial<Rink> = {}): Partial<Rink> {
  return {
    id,
    name: id.toUpperCase(),
    kind: 'flooded',
    lat: 44.9,
    lon: -93.2,
    city: 'Nowhere',
    region: 'MN',
    country: 'US',
    timezone: 'America/Chicago',
    sheets: 1,
    boards: 'none',
    cost: 'free',
    maintainer: 'city',
    sources: [],
    status: 'active',
    ...over,
  };
}

/** A served snapshot: version 1 and plain, which is what /v1/snapshot returns. */
function snapshot(generated: string, rinks: Partial<Rink>[] = [rink('a'), rink('b')]) {
  return {
    version: 1,
    etag: `etag-${generated}`,
    generated,
    count: rinks.length,
    regions: ['US-MN'],
    rinks,
  };
}

/**
 * The same snapshot in the app bundle's version-3 packing, which is what
 * `?format=packed` answers. Built from the plain form rather than written out by
 * hand, so the two cannot drift into describing different rinks.
 */
function packed(generated: string, rinks: Partial<Rink>[] = [rink('a'), rink('b')]) {
  const columns: string[] = [];
  for (const r of rinks) for (const key of Object.keys(r)) if (!columns.includes(key)) columns.push(key);
  return {
    ...snapshot(generated, rinks),
    version: 3,
    columns,
    pool: {},
    sourcePool: [],
    rinks: rinks.map((r) => columns.map((c) => (r as Record<string, unknown>)[c] ?? null)),
  };
}

function reply(status: number, body?: unknown) {
  const text = body === undefined ? '' : JSON.stringify(body);
  return { status, ok: status >= 200 && status < 300, text: async () => text };
}

function serve(...replies: ReturnType<typeof reply>[]) {
  const fetchMock = jest.fn();
  for (const r of replies) fetchMock.mockResolvedValueOnce(r);
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  return fetchMock;
}

beforeEach(() => {
  mockDisk = null;
  mockStored = {};
  // The default is a dead network, so a test that does not care about the
  // request cannot accidentally depend on one.
  globalThis.fetch = jest.fn().mockRejectedValue(new Error('no network')) as unknown as typeof fetch;
});

describe('a snapshot off the network', () => {
  it('adopts one built after the copy in the build, and keeps it', async () => {
    const api = load();
    const fresh = snapshot(LATER);
    serve(reply(200, fresh));

    await expect(api.refreshDataset()).resolves.toBe('updated');

    const dataset = api.getDataset();
    expect(dataset.source).toBe('fetched');
    expect(dataset.rinks.map((r) => r.id)).toEqual(['a', 'b']);
    // The exact bytes that arrived, so the next launch starts from them.
    expect(JSON.parse(mockDisk as string)).toEqual(fresh);
  });

  it('refuses one built before the copy in the build', async () => {
    // The case this whole mechanism exists for. The hourly builder commits but
    // does not deploy, so production can sit behind the bundle for days —
    // adopting it would delete rinks off a skater's map.
    const api = load();
    const before = api.getDataset();
    serve(reply(200, snapshot(EARLIER)));

    await expect(api.refreshDataset()).resolves.toBe('unchanged');
    expect(api.getDataset()).toBe(before);
    expect(mockDisk).toBeNull();
  });

  it('refuses one with no build stamp at all', async () => {
    // Any snapshot built before the stamp existed. There is no way to order it
    // against what we hold, so it is not adopted rather than guessed about.
    const api = load();
    const unstamped = { ...snapshot(LATER), generated: undefined };
    serve(reply(200, unstamped));

    await expect(api.refreshDataset()).resolves.toBe('rejected');
    expect(api.getDataset().source).toBe('bundled');
  });

  it('refuses a body that was cut off mid-download', async () => {
    // A truncated stream usually fails to parse. One that happens to end on a
    // row boundary does not, and would quietly delete half the directory —
    // which is why the count travels with the rinks and is checked against them.
    const api = load();
    const truncated = { ...snapshot(LATER), count: 3 };
    serve(reply(200, truncated));

    await expect(api.refreshDataset()).resolves.toBe('rejected');
    expect(api.getDataset().source).toBe('bundled');
  });

  it('refuses rinks that could not be put on a map', async () => {
    const api = load();
    serve(reply(200, snapshot(LATER, [rink('a'), rink('b', { lat: undefined })])));

    await expect(api.refreshDataset()).resolves.toBe('rejected');
    expect(api.getDataset().source).toBe('bundled');
  });

  it('asks for anything newer than the copy it holds, and asks that way only', async () => {
    // An etag mismatch does not say which copy is newer, and ours is often the
    // newer one -- so the condition is the build stamp. Sending If-None-Match
    // as well would put us back on the etag, because RFC 9110 13.1.3 makes a
    // server ignore If-Modified-Since when both arrive.
    const api = load();
    const fetchMock = serve(reply(304));

    await expect(api.refreshDataset()).resolves.toBe('unchanged');

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const headers = init.headers as Record<string, string>;
    expect(url).toMatch(/\/v1\/snapshot\?format=packed$/);
    expect(headers['if-modified-since']).toBe(new Date(api.getDataset().generated).toUTCString());
    expect(headers['if-none-match']).toBeUndefined();
  });

  it('does not unpack a body that is not newer, however it got here', async () => {
    // The Worker answers 304 to anything not newer, so this is a cache in
    // between or a Worker older than its own header. Unpacking a snapshot to
    // find out it is stale costs the whole dataset.
    const api = load();
    const before = api.getDataset();
    serve(reply(200, snapshot(EARLIER)));

    await expect(api.refreshDataset()).resolves.toBe('unchanged');
    expect(api.getDataset()).toBe(before);
  });

  it('refuses a stamp that is not a date, so the request header stays valid', async () => {
    // Refused, not "nothing new": a stamp we cannot format is a broken answer,
    // and the cheap stamp check deliberately leaves that judgement to
    // `datasetFrom` rather than reporting it as no news.
    const api = load();
    serve(reply(200, { ...snapshot(LATER), generated: 'whenever' }));

    await expect(api.refreshDataset()).resolves.toBe('rejected');
    expect(api.getDataset().source).toBe('bundled');
  });

  it('leaves the dataset alone when there is no signal', async () => {
    const api = load();
    const before = api.getDataset();

    await expect(api.refreshDataset()).resolves.toBe('offline');
    expect(api.getDataset()).toBe(before);
    // Nothing was learned, so the clock does not restart.
    expect(mockStored[CHECKED_AT]).toBeUndefined();
  });

  it('shares one request between callers that arrive together', async () => {
    // Startup checks, and the skater taps Check for new rinks. Two downloads of
    // the same half-megabyte would be a waste of somebody's data.
    const api = load();
    const fetchMock = serve(reply(304));

    const [first, second] = await Promise.all([api.refreshDataset(), api.refreshDataset()]);
    expect(first).toBe('unchanged');
    expect(second).toBe('unchanged');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

// The app asks for the dataset in the bundle's packing rather than the plain
// form the endpoint serves by default: it is 2.3x the parse and 2.3x the bytes
// on disk to hold plain, and the app is the one client that already knows the
// packing. Plain stays the documented default for everybody else, so the thing
// worth pinning here is that the app still works against a Worker that answers
// plain -- which every Worker older than the parameter does.
describe('asking for the packed form', () => {
  it('adopts a packed body and caches it as it arrived', async () => {
    const api = load();
    const body = packed(LATER);
    serve(reply(200, body));

    await expect(api.refreshDataset()).resolves.toBe('updated');
    expect(api.getDataset().rinks.map((r) => r.id)).toEqual(['a', 'b']);
    // The bytes, not a re-serialisation of the unpacked rinks: next launch
    // parses the packed form, which is the saving.
    expect(JSON.parse(mockDisk as string)).toEqual(body);
  });

  it('still adopts a plain body, because an older Worker ignores the parameter', async () => {
    const api = load();
    serve(reply(200, snapshot(LATER)));

    await expect(api.refreshDataset()).resolves.toBe('updated');
    expect(api.getDataset().rinks.map((r) => r.id)).toEqual(['a', 'b']);
  });

  it.each([400, 503])('asks again for plain after a %i', async (status) => {
    // 400 is a Worker that does not know this value; 503 is one deployed
    // without the second R2 object behind it. Both mean this Worker will never
    // serve packed, so the second ask is worth its bytes.
    const api = load();
    const fetchMock = serve(reply(status), reply(200, snapshot(LATER)));

    await expect(api.refreshDataset()).resolves.toBe('updated');
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[0][0]).toMatch(/format=packed$/);
    expect(fetchMock.mock.calls[1][0]).not.toMatch(/format=/);
    expect(api.getDataset().source).toBe('fetched');
  });

  it('does not ask twice after a 500 or a 304', async () => {
    // A 500 is a bad moment, not a Worker that cannot do this, and spending
    // 2.3x the bytes on a second attempt over a connection that just failed is
    // the wrong instinct at a cold rink. A 304 is the normal answer and needs
    // nothing: both forms carry the same build stamp.
    for (const [status, outcome] of [[500, 'offline'], [304, 'unchanged']] as const) {
      const api = load();
      const fetchMock = serve(reply(status));
      await expect(api.refreshDataset()).resolves.toBe(outcome);
      expect(fetchMock).toHaveBeenCalledTimes(1);
    }
  });

  it('keeps the condition on the retry, so the Worker can still answer 304', async () => {
    const api = load();
    const fetchMock = serve(reply(503), reply(304));

    await expect(api.refreshDataset()).resolves.toBe('unchanged');
    const [, init] = fetchMock.mock.calls[1] as [string, RequestInit];
    const headers = init.headers as Record<string, string>;
    expect(headers['if-modified-since']).toBe(new Date(api.getDataset().generated).toUTCString());
  });
});

describe('the snapshot left on disk by an earlier launch', () => {
  it('is adopted when it is newer than the build', async () => {
    mockDisk = JSON.stringify(snapshot(LATER));
    const api = load();

    await api.startDataset();

    expect(api.getDataset().source).toBe('cached');
    expect(api.getDataset().rinks).toHaveLength(2);
  });

  it('is thrown away when the build has overtaken it', async () => {
    // The app was updated since this file was written, so the bundle is the
    // better copy and the file is megabytes of dead weight.
    mockDisk = JSON.stringify(snapshot(EARLIER));
    const api = load();

    await api.startDataset();

    expect(api.getDataset().source).toBe('bundled');
    expect(mockDisk).toBeNull();
  });

  it('is thrown away when it is damaged', async () => {
    // The write is one call and is not atomic, so a crash mid-write leaves a
    // half-written file. It must read as "no cache", not as a crash on launch.
    mockDisk = '{"version":1,"etag":"x","gener';
    const api = load();

    await api.startDataset();

    expect(api.getDataset().source).toBe('bundled');
    expect(mockDisk).toBeNull();
  });

  it('does not ask the Worker again within the check interval', async () => {
    const fetchMock = serve(reply(304));
    mockStored[CHECKED_AT] = String(Date.now());
    const api = load();

    await api.startDataset();

    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('finding a rink in whatever copy is current', () => {
  it('looks up by id, and says so when there is no such rink', () => {
    const api = load();
    const first = api.getDataset().rinks[0];
    expect(api.getRink(first.id)).toBe(first);
    expect(api.getRink('us-zz-nowhere')).toBeUndefined();
  });

  it('looks in the copy that replaced the bundle, not the bundle', async () => {
    const api = load();
    const wasThere = api.getDataset().rinks[0].id;
    serve(reply(200, snapshot(LATER)));

    await api.refreshDataset();

    expect(api.getRink('a')?.name).toBe('A');
    expect(api.getRink(wasThere)).toBeUndefined();
  });
});

// The list is shown in name order, and the sort that guarantees it is skipped
// when the snapshot already arrives in that order -- see `byName` in
// ./dataset.ts. What must hold is that the answer does not depend on which of
// those happened.
describe('name order, however the snapshot arrives', () => {
  const snapshot = (names: string[]) =>
    ({
      version: 3,
      etag: 'x',
      generated: '2026-11-24T00:00:00.000Z',
      count: names.length,
      regions: ['US-CO'],
      columns: ['id', 'name', 'lat', 'lon'],
      rinks: names.map((name, i) => [`r${i}`, name, 40 + i / 100, -105]),
    }) as unknown;

  it('sorts a snapshot that arrives in some other order', () => {
    const dataset = load().datasetFrom(snapshot(['Zamboni Pond', 'Aardvark Rink', 'Middle Rink']), 'fetched');
    expect(dataset?.rinks.map((rink) => rink.name)).toEqual([
      'Aardvark Rink',
      'Middle Rink',
      'Zamboni Pond',
    ]);
  });

  it('gives the same answer whether or not it had to sort', () => {
    const { datasetFrom } = load();
    const names = (value: unknown) => datasetFrom(value, 'fetched')?.rinks.map((rink) => rink.name);
    expect(names(snapshot(['Aardvark Rink', 'Middle Rink', 'Zamboni Pond']))).toEqual(
      names(snapshot(['Middle Rink', 'Zamboni Pond', 'Aardvark Rink'])),
    );
  });
});
