import { allRinks, DATASET_REGIONS, getRink, regionSummary } from '@/data/rinks';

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
