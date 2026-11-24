import { env, SELF } from 'cloudflare:test';
import { beforeEach, describe, expect, it } from 'vitest';

// The snapshot moved out of the Worker bundle and into R2. These are the cases
// that move created, and the 503 is the one that would otherwise only show up
// in production: the Worker deploys fine with no object behind it.
describe('GET /v1/snapshot', () => {
  const KEY = 'snapshot.json';

  it('answers 503 with a plain message when the object is not published', async () => {
    const res = await SELF.fetch('https://t/v1/snapshot');
    expect(res.status).toBe(503);
    const body = (await res.json()) as { error: string };
    expect(body.error).toMatch(/not published yet/i);
  });

  describe('once the object is there', () => {
    // The etag the Worker reports comes from snapshot-meta.json, compiled in at
    // build time. It must not be invented per request, or a conditional request
    // could never match.
    let etag: string;

    beforeEach(async () => {
      const health = await (await SELF.fetch('https://t/v1/health')).json() as { etag: string };
      etag = health.etag;
      await env.DATA.put(KEY, JSON.stringify({ version: 3, etag, count: 2, regions: ['US-MN'], rinks: [] }));
    });

    it('streams it with the etag, content type and cache header', async () => {
      const res = await SELF.fetch('https://t/v1/snapshot');
      expect(res.status).toBe(200);
      expect(res.headers.get('etag')).toBe(`"${etag}"`);
      expect(res.headers.get('content-type')).toBe('application/json; charset=utf-8');
      expect(res.headers.get('cache-control')).toBe('public, max-age=3600');
    });

    it('returns 304 for a matching If-None-Match', async () => {
      const res = await SELF.fetch('https://t/v1/snapshot', {
        headers: { 'If-None-Match': `"${etag}"` },
      });
      expect(res.status).toBe(304);
      expect(await res.text()).toBe('');
    });

    // Cloudflare hands clients `W/"<etag>"` once it has compressed the body, so
    // this is the tag a well-behaved client actually sends back. It used to be
    // answered with the whole 80 KB; see etagMatches in src/index.ts.
    it('returns 304 for the weak tag Cloudflare hands out', async () => {
      const res = await SELF.fetch('https://t/v1/snapshot', {
        headers: { 'If-None-Match': `W/"${etag}"` },
      });
      expect(res.status).toBe(304);
    });

    it('returns 304 for a list that contains the tag', async () => {
      const res = await SELF.fetch('https://t/v1/snapshot', {
        headers: { 'If-None-Match': `"stale", W/"${etag}"` },
      });
      expect(res.status).toBe(304);
    });

    it('returns 304 for If-None-Match: *, which matches any existing resource', async () => {
      const res = await SELF.fetch('https://t/v1/snapshot', {
        headers: { 'If-None-Match': '*' },
      });
      expect(res.status).toBe(304);
    });

    it('repeats the caching headers on the 304', async () => {
      // A 304 is a cache validation, so it carries what the 200 would have.
      const res = await SELF.fetch('https://t/v1/snapshot', {
        headers: { 'If-None-Match': `"${etag}"` },
      });
      expect(res.headers.get('etag')).toBe(`"${etag}"`);
      expect(res.headers.get('cache-control')).toBe('public, max-age=3600');
    });

    it('returns the body for an unquoted tag, which is malformed', async () => {
      // Not leniency we want: accepting it would mean guessing at a header the
      // client got wrong, and the cost of guessing wrong is a stale directory.
      const res = await SELF.fetch('https://t/v1/snapshot', {
        headers: { 'If-None-Match': etag },
      });
      expect(res.status).toBe(200);
    });

    it('returns the body again for a stale If-None-Match', async () => {
      const res = await SELF.fetch('https://t/v1/snapshot', {
        headers: { 'If-None-Match': '"something-else"' },
      });
      expect(res.status).toBe(200);
      expect((await res.text()).length).toBeGreaterThan(0);
    });

    // A 304 must not need R2 at all — that is the whole reason the etag lives in
    // the Worker. Deleting the object and still getting a 304 proves it.
    it('answers 304 without reading R2', async () => {
      await env.DATA.delete(KEY);
      const res = await SELF.fetch('https://t/v1/snapshot', {
        headers: { 'If-None-Match': `"${etag}"` },
      });
      expect(res.status).toBe(304);
    });
  });
});

describe('GET /v1/health', () => {
  it('reports the built-in count and etag without touching R2 or D1', async () => {
    const res = await SELF.fetch('https://t/v1/health');
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      ok: boolean;
      rinks: number;
      etag: string;
      generated: string;
    };
    expect(body.ok).toBe(true);
    // The database is empty here, so a count read from D1 would be 0.
    expect(body.rinks).toBeGreaterThan(0);
    expect(body.etag).toMatch(/^[0-9a-f]{8,}$/);
  });

  it('reports when the dataset was built', async () => {
    // The app orders its copies of the dataset by this stamp and refuses one it
    // cannot order, so a build that stopped emitting it would quietly freeze
    // every phone on whatever it already held -- with nothing failing anywhere.
    const res = await SELF.fetch('https://t/v1/health');
    const { generated } = (await res.json()) as { generated: string };
    expect(generated).toMatch(/^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/);
  });
});
