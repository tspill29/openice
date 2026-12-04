import { SELF, env } from 'cloudflare:test';
import { beforeEach, describe, expect, it } from 'vitest';
import { seedRinks } from './helpers';
import { escapeHtml, shareDescription } from '../src/share';

const RINK = 'us-mn-share-rink';

beforeEach(() =>
  seedRinks([{ id: RINK, name: 'Share Rink', lat: 44.9778, lon: -93.265, city: 'Testville' }]),
);

describe('a rink has a page on the web', () => {
  it('serves HTML a scraper can read', async () => {
    const res = await SELF.fetch(`https://t/r/${RINK}`);
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('text/html');

    const html = await res.text();
    expect(html).toContain('<h1>Share Rink</h1>');
    // The tags that make it preview in Messages. An absolute og:url, because a
    // relative one is ignored by every scraper that matters.
    expect(html).toContain('property="og:title"');
    expect(html).toContain(`content="https://t/r/${RINK}"`);
    expect(html).toContain('name="twitter:card"');
  });

  it('builds its own origin, so it works on both hostnames', async () => {
    // The Worker answers on rinks.fjallout.com and on a workers.dev URL, and
    // the canonical link and og:url have to be whichever one was asked.
    const html = await (await SELF.fetch(`https://elsewhere.example/r/${RINK}`)).text();
    expect(html).toContain('href="https://elsewhere.example/r/');
    expect(html).not.toContain('https://t/r/');
  });

  it('answers an HTML 404, not a JSON one', async () => {
    const res = await SELF.fetch('https://t/r/us-xx-nowhere');
    expect(res.status).toBe(404);
    // A JSON error body here would be what a crawler indexed as the page.
    expect(res.headers.get('content-type')).toContain('text/html');
    expect(await res.text()).toContain('No such rink');
  });

  it('says where the rink came from, like everywhere else does', async () => {
    const html = await (await SELF.fetch(`https://t/r/${RINK}`)).text();
    expect(html).toContain('Where this came from');
    expect(html).toContain('CC BY 4.0');
  });

  // The live half of Open Ice is not published here. Conditions, reviews and
  // check-ins are user-written and moderated in the app; a crawlable copy of
  // them is a different product with different obligations.
  it('publishes the dataset and not the user content', async () => {
    const html = await (await SELF.fetch(`https://t/r/${RINK}`)).text();
    expect(html).not.toMatch(/condition report|skater review|checked in/i);
    expect(html).toContain('not on this page');
  });
});

describe('what makes the link open the app', () => {
  it('serves the site association as JSON with no redirect', async () => {
    const res = await SELF.fetch('https://t/.well-known/apple-app-site-association');
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('application/json');

    const body = await res.json<{ applinks: { details: { appIDs: string[]; components: unknown[] }[] } }>();
    expect(body.applinks.details[0].appIDs).toEqual(['FZ359Z482G.com.fjallout.openice']);
    // Only /r/*. Claiming the whole host would hand the app every API path too.
    expect(JSON.stringify(body.applinks.details[0].components)).toContain('/r/*');
  });
});

describe('the dataset gets a crawlable surface', () => {
  it('lists every rink in the sitemap', async () => {
    await seedRinks([
      { id: 'us-mn-share-two', name: 'Second Rink', lat: 44.98, lon: -93.27 },
    ]);
    const res = await SELF.fetch('https://t/sitemap.xml');
    expect(res.headers.get('content-type')).toContain('xml');

    const xml = await res.text();
    expect(xml).toContain(`<loc>https://t/r/${RINK}</loc>`);
    expect(xml).toContain('<loc>https://t/r/us-mn-share-two</loc>');
    expect(xml).toContain('<lastmod>');
  });

  it('points robots at the sitemap and away from the API', async () => {
    const robots = await (await SELF.fetch('https://t/robots.txt')).text();
    expect(robots).toContain('Allow: /r/');
    // /v1/snapshot is the whole dataset in one request; there is no reason for a
    // crawler to walk the rinks one at a time.
    expect(robots).toContain('Disallow: /v1/');
    expect(robots).toContain('Sitemap: https://t/sitemap.xml');
  });
});

describe('escaping', () => {
  // A rink name is reviewed data, not user input — which is a reason to be
  // careful rather than a reason not to be. The dataset takes pull requests,
  // and "Rotary & Lions Rink" and "St. Mary's Pond" are both real shapes.
  it('closes both quote characters, so an attribute cannot be ended', () => {
    expect(escapeHtml(`Rotary & Lions "Big" Rink`)).toBe('Rotary &amp; Lions &quot;Big&quot; Rink');
    expect(escapeHtml("St. Mary's Pond")).toBe('St. Mary&#39;s Pond');
    expect(escapeHtml('<script>alert(1)</script>')).toBe(
      '&lt;script&gt;alert(1)&lt;/script&gt;',
    );
  });

  it('escapes the ampersand before anything else, so entities are not doubled', () => {
    // Replacing `<` first and `&` second would turn `<` into `&amp;lt;`.
    expect(escapeHtml('&lt;')).toBe('&amp;lt;');
  });

  it('carries a name with an apostrophe through to the page intact', async () => {
    await seedRinks([
      { id: 'us-mn-apostrophe', name: `St. Mary's & "Co"`, lat: 44.99, lon: -93.28 },
    ]);
    const html = await (await SELF.fetch('https://t/r/us-mn-apostrophe')).text();
    expect(html).toContain('St. Mary&#39;s &amp; &quot;Co&quot;');
    expect(html).not.toContain(`St. Mary's & "Co"`);
  });
});

describe('shareDescription', () => {
  it('leads with what the rink is and where', () => {
    expect(
      shareDescription({
        id: 'x', name: 'X', kind: 'flooded', lat: 0, lon: 0, city: 'Ely', region: 'MN', country: 'US',
      }),
    ).toBe('Flooded outdoor rink in Ely, MN.');
  });

  it('adds only what the dataset actually asserts', () => {
    const text = shareDescription({
      id: 'x', name: 'X', kind: 'refrigerated', lat: 0, lon: 0, city: 'Ely', region: 'MN',
      country: 'US', sheets: 2, boards: 'full', lights: true, cost: 'free',
      // Unknown, and therefore absent from the sentence rather than denied.
      warming_house: undefined,
    });
    expect(text).toBe('Refrigerated outdoor rink in Ely, MN. 2 sheets, full boards, lights, free.');
    expect(text).not.toContain('warming');
  });

  // The list is the sentence after a full stop, so it is capitalised. A rink
  // whose only notable fact is being free is the case that exposes it: the
  // description read "... in Ely, MN. free." on the first deploy.
  it('capitalises the list, whatever happens to be first in it', () => {
    expect(
      shareDescription({
        id: 'x', name: 'X', kind: 'flooded', lat: 0, lon: 0, city: 'Ely', region: 'MN',
        country: 'US', cost: 'free',
      }),
    ).toBe('Flooded outdoor rink in Ely, MN. Free.');
  });

  it('calls an unstated kind outdoor ice rather than guessing', () => {
    const text = shareDescription({
      id: 'x', name: 'X', kind: 'unknown', lat: 0, lon: 0, city: 'Ely', region: 'MN', country: 'US',
    });
    expect(text).toBe('Outdoor ice in Ely, MN.');
  });
});
