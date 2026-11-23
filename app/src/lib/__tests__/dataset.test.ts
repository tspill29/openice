import { allRinks, DATASET_REGIONS, getRink, regionSummary, rehydrate } from '@/data/rinks';
import type { Snapshot } from '@/data/types';

describe('the bundled dataset', () => {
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

  it('can find every rink by id', () => {
    expect(getRink(allRinks[0].id)).toBe(allRinks[0]);
    expect(getRink('us-zz-nowhere')).toBeUndefined();
  });

  it('names every region it ships', () => {
    // This caught a real bug: the name map held only Colorado while the dataset
    // had grown to nine states, so the More tab listed them as "US-MN".
    const summary = regionSummary();
    expect(summary.length).toBe(DATASET_REGIONS.length);
    for (const region of summary) {
      expect(region.label).not.toMatch(/^US-/);
      expect(region.count).toBeGreaterThan(0);
    }
  });
});

describe('rehydrate, on each packed format', () => {
  // The real bundle is version 3, so the tests above only ever walk that path.
  // Version 1 and 2 bundles still exist in the wild — an app that has not been
  // updated holds one in its cache — and the slower branch that reads them is
  // otherwise never run. These two cases are the only thing standing between a
  // change to the fast path and a silent regression on the slow one.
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
    expect('notes' in beta).toBe(false);
    expect(beta.sources).toEqual([]);
    expect(beta.lights).toBe(false);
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
});
