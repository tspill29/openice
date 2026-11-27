import { REHYDRATED_FIELDS, bundledSnapshot, regionSummary, rehydrate } from '@/data/rinks';
import type { Snapshot } from '@/data/types';

// The copy in the build, unpacked the same way the app unpacks it. Which copy a
// skater is actually looking at is a runtime question now, and lives in
// refresh.test.ts; this file is about the bundle and the unpacking.
const allRinks = rehydrate(bundledSnapshot);

describe('the bundled dataset', () => {
  it('carries the stamp that orders it against a fetched copy', () => {
    // Without this the builder has stopped stamping, and a phone would have no
    // way to tell a newer snapshot from an older one. Nothing else would fail.
    expect(bundledSnapshot.generated).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it('rehydrates the interned fields', () => {
    // The bundle stores `sources` and friends as an index into a pool, because
    // one parks department page is the source for every rink it runs. If the
    // rehydration ever breaks, these come through as raw numbers and every
    // "Where this came from" card renders nothing — silently.
    const withSources = allRinks.filter((rink) => rink.sources.length > 0);
    expect(withSources.length).toBeGreaterThan(0);

    for (const rink of withSources) {
      expect(Array.isArray(rink.sources)).toBe(true);
      for (const source of rink.sources) {
        expect(typeof source.url).toBe('string');
        expect(source.url).toMatch(/^https?:\/\//);
      }
    }
  });

  it('leaves no pooled field holding a number', () => {
    for (const rink of allRinks) {
      for (const field of ['notes', 'url', 'hours_note', 'cost_note', 'timezone'] as const) {
        const value = rink[field];
        if (value !== undefined) expect(typeof value).toBe('string');
      }
    }
  });

  it('names every region it ships', () => {
    // This caught a real bug: the name map held only Colorado while the dataset
    // had grown to nine states, so the More tab listed them as "US-MN".
    const summary = regionSummary(allRinks);
    expect(summary.length).toBe(bundledSnapshot.regions.length);
    for (const region of summary) {
      expect(region.label).not.toMatch(/^[A-Z]{2}-/);
      expect(region.count).toBeGreaterThan(0);
    }
  });
});

describe('rehydrate, on each packed format', () => {
  // The real bundle is version 3, so the tests above only ever walk that path.
  // Version 1 is not a museum piece: GET /v1/snapshot serves the plain form, so
  // every dataset the app fetches at runtime comes through that branch. Version
  // 2 is the one nothing exercises any more, and it stays because a cache
  // written by an older build can still hold one.
  const source = { url: 'https://example.gov/rinks', title: 'Parks' };

  it('reads a version 3 bundle: rows against a column list', () => {
    const snapshot = {
      version: 3,
      etag: 'x',
      regions: ['US-CO'],
      columns: ['id', 'name', 'notes', 'sources', 'lights'],
      pool: { notes: ['Lit until 10pm'] },
      sourcePool: [source],
      rinks: [
        ['a', 'Alpha', 0, [0], true],
        // A null is an absent field, and must not survive as a null value.
        ['b', 'Beta', null, [], false],
      ],
    } as unknown as Snapshot;

    const [alpha, beta] = rehydrate(snapshot);
    expect(alpha.name).toBe('Alpha');
    expect(alpha.notes).toBe('Lit until 10pm');
    expect(alpha.sources).toEqual([source]);
    expect(alpha.lights).toBe(true);
    // An absent field reads as undefined. The KEY is now there holding
    // undefined, rather than absent: `rehydrate` builds every rink as one
    // object literal with every field named, because one shape for the whole
    // dataset is most of what makes it fast. What leaves the app is unchanged
    // -- JSON.stringify drops an undefined value -- so this asserts the
    // substance rather than the shape.
    expect(beta.notes).toBeUndefined();
    expect(JSON.parse(JSON.stringify(beta))).not.toHaveProperty('notes');
    expect(beta.sources).toEqual([]);
    expect(beta.lights).toBe(false);
  });

  // The fast path names its fields in source, so a column the builder starts
  // sending is not in that list. It still has to arrive -- through the `extras`
  // pass -- or a new field would simply vanish from the app with nothing said.
  it('passes through a column this build has never heard of', () => {
    const snapshot = {
      version: 3,
      etag: 'x',
      regions: ['US-CO'],
      columns: ['id', 'name', 'zamboni_brand'],
      rinks: [['a', 'Alpha', 'Olympia']],
    } as unknown as Snapshot;

    const [alpha] = rehydrate(snapshot) as unknown as Record<string, unknown>[];
    expect(alpha.name).toBe('Alpha');
    expect(alpha.zamboni_brand).toBe('Olympia');
  });

  // And the other half of that: the list has to cover what the bundle actually
  // carries, or every rink goes through `extras` and the shape the fast path
  // exists for is lost -- with every test still passing.
  it('names every column the bundle carries', () => {
    const columns = (bundledSnapshot as unknown as { columns: string[] }).columns;
    expect(columns.length).toBeGreaterThan(0);
    expect(columns.filter((column) => !REHYDRATED_FIELDS.includes(column))).toEqual([]);
  });

  it('reads a version 2 bundle: whole objects, pooled by field name', () => {
    const snapshot = {
      version: 2,
      etag: 'x',
      regions: ['US-CO'],
      pool: { notes: ['Lit until 10pm'] },
      sourcePool: [source],
      rinks: [{ id: 'a', name: 'Alpha', notes: 0, sources: [0] }],
    } as unknown as Snapshot;

    const [alpha] = rehydrate(snapshot);
    expect(alpha.notes).toBe('Lit until 10pm');
    expect(alpha.sources).toEqual([source]);
  });

  it('reads a version 1 bundle: nothing interned at all', () => {
    const snapshot = {
      version: 1,
      etag: 'x',
      regions: ['US-CO'],
      rinks: [{ id: 'a', name: 'Alpha', notes: 'Lit until 10pm', sources: [source] }],
    } as unknown as Snapshot;

    const [alpha] = rehydrate(snapshot);
    expect(alpha.notes).toBe('Lit until 10pm');
    expect(alpha.sources).toEqual([source]);
  });

  // With no pool and no source pool there is nothing to resolve, so the plain
  // form is handed back rather than copied row by row -- which is the path
  // every launch after the first refresh takes. These pin the two halves of
  // that: the array is fresh, so an in-place sort cannot reach the snapshot,
  // and the rinks are the snapshot's own objects, which is only sound while
  // nothing mutates one.
  it('hands back the plain form without copying each rink', () => {
    const snapshot = {
      version: 1,
      etag: 'x',
      regions: ['US-CO'],
      rinks: [
        { id: 'b', name: 'Beta' },
        { id: 'a', name: 'Alpha' },
      ],
    } as unknown as Snapshot;

    const out = rehydrate(snapshot);
    const rows = (snapshot as unknown as { rinks: unknown[] }).rinks;

    expect(out[0]).toBe(rows[0]);
    expect(out).not.toBe(rows);

    // And a sort of the result leaves the snapshot's own order alone.
    out.sort((x, y) => x.name.localeCompare(y.name));
    expect(out.map((r) => r.id)).toEqual(['a', 'b']);
    expect((rows as { id: string }[]).map((r) => r.id)).toEqual(['b', 'a']);
  });

  it('still copies when there is a pool to resolve', () => {
    // The shortcut must not reach version 2: here the copy is what carries the
    // resolved values, and handing back the rows would leave `notes` as 0.
    const snapshot = {
      version: 2,
      etag: 'x',
      regions: ['US-CO'],
      pool: { notes: ['Lit until 10pm'] },
      rinks: [{ id: 'a', name: 'Alpha', notes: 0 }],
    } as unknown as Snapshot;

    const rows = (snapshot as unknown as { rinks: { notes: unknown }[] }).rinks;
    const [alpha] = rehydrate(snapshot);
    expect(alpha.notes).toBe('Lit until 10pm');
    expect(rows[0].notes).toBe(0);
  });
});

// The bundle is what makes the sort skippable. `scripts/snapshot.mjs` emits
// name order; if it stops, nothing breaks -- `byName` in ./dataset.ts sorts
// instead -- but the reason the sort can be skipped is gone, and no other test
// would notice. The ordering of a FETCHED snapshot is in refresh.test.ts, which
// has the mocks for the modules ./dataset.ts pulls in.
describe('the order the bundle arrives in', () => {
  it('is name order', () => {
    const bundled = allRinks.map((rink) => rink.name);
    expect(bundled).toEqual([...bundled].sort((a, b) => a.localeCompare(b)));
  });
});
