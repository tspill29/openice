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
    let generated: string;

    beforeEach(async () => {
      const health = await (await SELF.fetch('https://t/v1/health')).json() as {
        etag: string;
        generated: string;
      };
      etag = health.etag;
      generated = health.generated;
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

    // The condition our own client sends. An etag only says the two copies
    // differ; this says which is newer, and ours is routinely the older one --
    // production is seeded by `npm run release` while the builder only commits.
    describe('If-Modified-Since, which is how the app asks', () => {
      const httpDate = (iso: string) => new Date(iso).toUTCString();

      it('states when the dataset was built, as Last-Modified', async () => {
        const res = await SELF.fetch('https://t/v1/snapshot');
        expect(res.headers.get('last-modified')).toBe(httpDate(generated));
      });

      it('returns 304 when the client already has this build', async () => {
        const res = await SELF.fetch('https://t/v1/snapshot', {
          headers: { 'If-Modified-Since': httpDate(generated) },
        });
        expect(res.status).toBe(304);
        expect(res.headers.get('last-modified')).toBe(httpDate(generated));
        expect(res.headers.get('cache-control')).toBe('public, max-age=3600');
      });

      it('returns 304 when the client has a NEWER build than ours', async () => {
        // This is the case the etag could not answer and the reason for all of
        // it: the app's bundle gets ahead of production, and sending it 552 KB
        // it is going to throw away is pure waste on both sides.
        const ahead = httpDate(new Date(Date.parse(generated) + 86_400_000).toISOString());
        const res = await SELF.fetch('https://t/v1/snapshot', {
          headers: { 'If-Modified-Since': ahead },
        });
        expect(res.status).toBe(304);
      });

      it('returns the body when the client is behind', async () => {
        const behind = httpDate(new Date(Date.parse(generated) - 86_400_000).toISOString());
        const res = await SELF.fetch('https://t/v1/snapshot', {
          headers: { 'If-Modified-Since': behind },
        });
        expect(res.status).toBe(200);
        expect((await res.text()).length).toBeGreaterThan(0);
      });

      it('returns the body for a date it cannot parse', async () => {
        const res = await SELF.fetch('https://t/v1/snapshot', {
          headers: { 'If-Modified-Since': 'whenever' },
        });
        expect(res.status).toBe(200);
      });

      it('answers 304 without reading R2', async () => {
        await env.DATA.delete(KEY);
        const res = await SELF.fetch('https://t/v1/snapshot', {
          headers: { 'If-Modified-Since': httpDate(generated) },
        });
        expect(res.status).toBe(304);
      });

      it('is ignored when If-None-Match is also sent, as RFC 9110 13.1.3 requires', async () => {
        // Which is exactly why the app sends one and not both. A stale tag with
        // a future date must serve the body, not 304 on the date.
        const ahead = httpDate(new Date(Date.parse(generated) + 86_400_000).toISOString());
        const res = await SELF.fetch('https://t/v1/snapshot', {
          headers: { 'If-None-Match': '"something-else"', 'If-Modified-Since': ahead },
        });
        expect(res.status).toBe(200);
      });
    });

    // Plain is the default and the documented format; packed is the same dataset
    // in the app bundle's version-3 packing, served from a second R2 object.
    // The app reads packed because it pays for plain twice -- 2.3x the parse on
    // every launch after a refresh, and 2.3x the bytes in its cache directory.
    describe('?format=packed, which is what the app asks for', () => {
      const PACKED_KEY = 'snapshot.packed.json';

      beforeEach(async () => {
        await env.DATA.put(
          PACKED_KEY,
          JSON.stringify({ version: 3, etag, count: 2, regions: ['US-MN'], columns: [], rinks: [] }),
        );
      });

      it('streams the packed object, not the plain one', async () => {
        const res = await SELF.fetch('https://t/v1/snapshot?format=packed');
        expect(res.status).toBe(200);
        const body = (await res.json()) as { version: number };
        expect(body.version).toBe(3);
      });

      it('tags the two forms differently, because they are different bodies', async () => {
        // Same dataset, same `etag` field inside both files -- but an etag
        // identifies a representation. One tag over two bodies is how a client
        // that reuses it, or an intermediary that drops the query string, ends
        // up 304'd into keeping the wrong one.
        const plain = await SELF.fetch('https://t/v1/snapshot');
        const packed = await SELF.fetch('https://t/v1/snapshot?format=packed');
        expect(plain.headers.get('etag')).toBe(`"${etag}"`);
        expect(packed.headers.get('etag')).toBe(`"${etag}-packed"`);
      });

      it('does not 304 a packed request on the plain tag', async () => {
        const res = await SELF.fetch('https://t/v1/snapshot?format=packed', {
          headers: { 'If-None-Match': `"${etag}"` },
        });
        expect(res.status).toBe(200);
      });

      it('answers the If-Modified-Since the app sends the same way', async () => {
        const res = await SELF.fetch('https://t/v1/snapshot?format=packed', {
          headers: { 'If-Modified-Since': new Date(generated).toUTCString() },
        });
        expect(res.status).toBe(304);
      });

      // What a Worker deployed before the packed object was ever uploaded looks
      // like. It must not fall back to plain: the app would parse plain rinks
      // as packed rows and fail a long way from here.
      it('answers 503 when only the packed object is missing', async () => {
        await env.DATA.delete(PACKED_KEY);
        const packed = await SELF.fetch('https://t/v1/snapshot?format=packed');
        expect(packed.status).toBe(503);
        expect((await SELF.fetch('https://t/v1/snapshot')).status).toBe(200);
      });

      it('serves plain for format=plain and for no format at all', async () => {
        for (const url of ['https://t/v1/snapshot', 'https://t/v1/snapshot?format=plain']) {
          const res = await SELF.fetch(url);
          expect(res.status).toBe(200);
          expect(((await res.json()) as { version: number }).version).toBe(3);
          expect(res.headers.get('etag')).toBe(`"${etag}"`);
        }
      });

      // Not a quiet fall back to plain. A client asking for a format it is not
      // going to get should hear about it here rather than at `JSON.parse`.
      it('refuses a format it does not serve', async () => {
        const res = await SELF.fetch('https://t/v1/snapshot?format=xml');
        expect(res.status).toBe(400);
        expect(((await res.json()) as { error: string }).error).toMatch(/plain or packed/i);
      });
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
