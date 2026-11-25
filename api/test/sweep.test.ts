import { env } from 'cloudflare:test';
import { beforeEach, describe, expect, it } from 'vitest';
import { sweepOrphanedPhotos } from '../src/index';
import { seedRinks } from './helpers';

// The nightly sweep took one page of the bucket and stopped. R2 caps a page at
// 1000 objects, so from the 1001st photo on the rest could never be swept.
// These run the loop with a page size of 2 so the pagination is exercised
// without putting a thousand objects in a bucket.
describe('sweeping orphaned photos', () => {
  async function put(key: string): Promise<void> {
    await env.PHOTOS.put(key, new Uint8Array([0xff, 0xd8, 0xff]), {
      httpMetadata: { contentType: 'image/jpeg' },
    });
  }

  async function report(id: string, key: string | null, hidden = 0): Promise<void> {
    await env.DB.prepare(
      `INSERT OR REPLACE INTO condition_report (id, rink_id, device_id, ice, photo_url, hidden)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
      .bind(id, 'sweep-rink', crypto.randomUUID(), 'good', key ? `/v1/photos/${key}` : null, hidden)
      .run();
  }

  async function keysInBucket(): Promise<string[]> {
    const listed = await env.PHOTOS.list({ limit: 1000 });
    return listed.objects.map((o) => o.key).sort();
  }

  beforeEach(async () => {
    await seedRinks([{ id: 'sweep-rink', name: 'Sweep', lat: 44.9, lon: -93.2 }]);
    await env.DB.prepare('DELETE FROM condition_report').run();
    for (const key of await keysInBucket()) await env.PHOTOS.delete(key);
  });

  it('does not query D1 for an empty bucket', async () => {
    expect(await sweepOrphanedPhotos(env)).toBe(0);
  });

  it('deletes orphans past the first page and keeps the rest', async () => {
    // Five objects over three pages of two, with the kept ones deliberately
    // placed so one falls on the last page: list returns keys in order, so a
    // first-page-only sweep would have deleted b and e and missed nothing to
    // prove the point unless a keeper sits at the end.
    for (const key of ['a', 'b', 'c', 'd', 'e']) await put(key);
    await report('r-a', 'a');
    await report('r-e', 'e');

    expect(await sweepOrphanedPhotos(env, { pageSize: 2 })).toBe(3);
    expect(await keysInBucket()).toEqual(['a', 'e']);
  });

  it('keeps the photo of a hidden report, because hiding is reversible', async () => {
    await put('hidden-one');
    await report('r-hidden', 'hidden-one', 1);

    expect(await sweepOrphanedPhotos(env, { pageSize: 1 })).toBe(0);
    expect(await keysInBucket()).toEqual(['hidden-one']);
  });

  it('sweeps a photo whose report was deleted outright', async () => {
    await put('was-attached');
    await report('r-gone', 'was-attached');
    await env.DB.prepare('DELETE FROM condition_report WHERE id = ?').bind('r-gone').run();

    expect(await sweepOrphanedPhotos(env)).toBe(1);
    expect(await keysInBucket()).toEqual([]);
  });
});
