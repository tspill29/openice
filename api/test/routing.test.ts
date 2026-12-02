import { createScheduledController, env, SELF } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';
import { device, jpeg, json, postReport, seedRinks } from './helpers';
import worker from '../src/index';

describe('method handling', () => {
  // `/` and `/v1/health` once answered any verb, so DELETE / returned 200 OK.
  // Harmless, but it reads as an endpoint that accepts deletes.
  it('allows only GET and HEAD on the read-only endpoints', async () => {
    for (const path of ['/', '/v1/health', '/v1/contributor-terms']) {
      for (const method of ['DELETE', 'PUT', 'PATCH', 'POST']) {
        const res = await SELF.fetch(`https://t${path}`, { method });
        expect(res.status, `${method} ${path}`).toBe(405);
      }
      const ok = await SELF.fetch(`https://t${path}`);
      expect(ok.status, `GET ${path}`).toBe(200);
    }
  });

  // `/` and `/v1` are both the index, on purpose, so neither is in this list.
  it('404s an unknown endpoint rather than guessing', async () => {
    for (const path of ['/v1/nope', '/v2/rinks', '/v1/rinks/x/y/z', '/v1/photos/']) {
      const res = await SELF.fetch(`https://t${path}`);
      expect(res.status, path).toBe(404);
    }
  });

  it('ignores trailing slashes', async () => {
    const bare = await SELF.fetch('https://t/v1/health');
    const slashed = await SELF.fetch('https://t/v1/health/');
    expect(slashed.status).toBe(bare.status);
  });

  // The data endpoints take the method as part of the route, so a wrong method
  // there falls through to the 404 rather than reaching a 405. Recorded as it
  // is rather than quietly expected to be 405.
  it('404s a wrong method on the data endpoints', async () => {
    expect((await SELF.fetch('https://t/v1/snapshot', { method: 'POST' })).status).toBe(404);
    expect((await SELF.fetch('https://t/v1/rinks', { method: 'DELETE' })).status).toBe(404);
  });

  it('answers OPTIONS without a body, for the browser preflight', async () => {
    const res = await SELF.fetch('https://t/v1/rinks', { method: 'OPTIONS' });
    expect(res.status).toBe(204);
    expect(await res.text()).toBe('');
  });
});

describe('errors', () => {
  it('reports a 404 as JSON with a message, not as HTML', async () => {
    const res = await SELF.fetch('https://t/v1/nope');
    expect(res.headers.get('content-type')).toMatch(/application\/json/);
    expect(((await res.json()) as { error: string }).error).toBeTruthy();
  });

  it('404s a rink that is not in the cache', async () => {
    const res = await SELF.fetch('https://t/v1/rinks/not-a-rink');
    expect(res.status).toBe(404);
  });
});

describe('CORS', () => {
  it('echoes an allowed origin', async () => {
    const res = await SELF.fetch('https://t/v1/health', {
      headers: { Origin: 'https://fjallout.com' },
    });
    expect(res.headers.get('access-control-allow-origin')).toBe('https://fjallout.com');
  });

  it('does not hand its headers to an origin that is not on the list', async () => {
    const res = await SELF.fetch('https://t/v1/health', {
      headers: { Origin: 'https://not-us.example' },
    });
    expect(res.headers.get('access-control-allow-origin')).not.toBe('https://not-us.example');
  });

  // The iOS app sends no Origin at all and must not need one.
  it('serves a request with no Origin', async () => {
    const res = await SELF.fetch('https://t/v1/health');
    expect(res.status).toBe(200);
  });
});

describe('the nightly sweep', () => {
  // The Worker's `scheduled` takes (event, env) -- it has no use for the
  // execution context, so there is none to wait on.
  async function run(): Promise<void> {
    await worker.scheduled(createScheduledController(), env);
  }

  it('deletes a photo whose report is gone', async () => {
    await seedRinks([{ id: 'r', name: 'R', lat: 44.9, lon: -93.2 }]);
    const dev = device();
    const reportId = await postReport('r', dev);
    const res = await SELF.fetch(`https://t/v1/conditions/${reportId}/photo`, {
      method: 'POST',
      headers: { 'content-type': 'image/jpeg', 'X-Device-Id': dev },
      body: jpeg(),
    });
    const { photo_url } = (await res.json()) as { photo_url: string };
    const key = photo_url.slice('/v1/photos/'.length);

    await env.DB.prepare('DELETE FROM condition_report WHERE id = ?').bind(reportId).run();
    await run();
    expect(await env.PHOTOS.head(key)).toBeNull();
  });

  it('keeps the photo of a report that was only hidden', async () => {
    await seedRinks([{ id: 'r2', name: 'R2', lat: 44.9, lon: -93.2 }]);
    const dev = device();
    const reportId = await postReport('r2', dev);
    const res = await SELF.fetch(`https://t/v1/conditions/${reportId}/photo`, {
      method: 'POST',
      headers: { 'content-type': 'image/jpeg', 'X-Device-Id': dev },
      body: jpeg(),
    });
    const { photo_url } = (await res.json()) as { photo_url: string };
    const key = photo_url.slice('/v1/photos/'.length);

    // Hidden, not deleted: a human can still reverse it, so the evidence stays.
    await SELF.fetch(`https://t/v1/conditions/${reportId}/flag`, json({ reason: 'wrong' }, device()));
    await SELF.fetch(`https://t/v1/conditions/${reportId}/flag`, json({ reason: 'wrong' }, device()));
    await run();
    expect(await env.PHOTOS.head(key)).not.toBeNull();
  });

  // This is the test that justifies two buckets. The sweep deletes any object
  // in PHOTOS it cannot tie to a report; the dataset lives in DATA for exactly
  // that reason, and sharing one bucket would have had the first nightly run
  // delete the thing the app downloads.
  it('cannot touch the dataset, because the dataset is in another bucket', async () => {
    await env.DATA.put('snapshot.json', JSON.stringify({ rinks: [] }));
    await env.PHOTOS.put('an-orphan-photo', jpeg());
    await run();
    expect(await env.DATA.head('snapshot.json')).not.toBeNull();
    expect(await env.PHOTOS.head('an-orphan-photo')).toBeNull();
  });
});

describe('curated rink photos', () => {
  // These are editorial, licensed photos of a rink, not skater content. They
  // live in the data bucket, under their own path, for a reason the sweep test
  // below makes concrete.
  it('serves a rink photo from the data bucket', async () => {
    await env.DATA.put('rink-photos/us-ny-new-york-bryant-park.jpg', jpeg(), {
      httpMetadata: { contentType: 'image/jpeg' },
    });

    const res = await SELF.fetch('https://t/v1/rink-photos/us-ny-new-york-bryant-park.jpg');

    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toBe('image/jpeg');
    expect(res.headers.get('cache-control')).toContain('86400');
  });

  it('404s a photo that is not there, and a key of the wrong shape', async () => {
    for (const path of [
      '/v1/rink-photos/no-such-rink.jpg',
      '/v1/rink-photos/',
      '/v1/rink-photos/../snapshot.json',
      '/v1/rink-photos/Capitals.jpg',
      '/v1/rink-photos/rink.png',
    ]) {
      expect((await SELF.fetch(`https://t${path}`)).status, path).toBe(404);
    }
  });

  // The whole reason for the separate bucket. No report points at a curated
  // photo, so had it gone in the photos bucket the orphan sweep would have been
  // right to delete it, and would have, on the next cron run.
  it('survives the orphan sweep that would have deleted it', async () => {
    await env.DATA.put('rink-photos/us-ny-new-york-wollman-rink.jpg', jpeg());
    await env.PHOTOS.put('0123456789abcdef0123456789abcdef', jpeg());

    await worker.scheduled(createScheduledController(), env, {
      waitUntil() {},
      passThroughOnException() {},
    } as ExecutionContext);

    expect(await env.DATA.get('rink-photos/us-ny-new-york-wollman-rink.jpg')).not.toBeNull();
    expect(await env.PHOTOS.get('0123456789abcdef0123456789abcdef')).toBeNull();
  });
});
