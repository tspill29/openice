/**
 * A public web page per rink, off the API Worker.
 *
 * Two jobs, and they are separate.
 *
 * The first is that sharing a rink has to land somewhere. Until now the share
 * sheet sent an Apple Maps pin, because a rink had no page of its own on the
 * web — so a link to Open Ice could not be sent at all. This is that page: Open
 * Graph tags and a photo so it previews in Messages, and the same URL is the
 * universal link, so a phone with the app installed opens the app instead.
 *
 * The second is that the dataset has never had a crawlable surface. It is CC BY
 * and openly licensed and has existed only as JSON behind an API and a bundle
 * inside an app binary. These pages, and the sitemap beside them, are the first
 * time a search engine or a person without the app can read it.
 *
 * Deliberately not an app. No JavaScript, no map, no reviews, no check-ins —
 * the live, moderated, user-written half of Open Ice is not published here.
 * What a page carries is the reviewed dataset: the rink, and where it came
 * from, which is the promise the dataset makes everywhere else.
 */

/** The rink record as the dataset stores it, loosely. */
type Doc = {
  id: string;
  name: string;
  kind: string;
  lat: number;
  lon: number;
  address?: string;
  city: string;
  region: string;
  country: string;
  sheets?: number;
  boards?: string;
  cost?: string;
  cost_note?: string;
  hours_note?: string;
  lights?: boolean;
  warming_house?: boolean;
  restrooms?: boolean;
  skate_rental?: boolean;
  pickup?: boolean;
  stick_and_puck?: boolean;
  notes?: string;
  season?: { opens?: string; closes?: string };
  url?: string;
  photos?: { url: string; credit: string; license: string; license_url: string; source_url: string }[];
  sources?: { name: string; url: string; retrieved: string }[];
  provenance?: string;
  status?: string;
  verified_at?: string;
  prices?: { label: string; amount: number; currency: string; unit?: string; ages?: string }[];
};

const KIND: Record<string, string> = {
  refrigerated: 'Refrigerated outdoor rink',
  flooded: 'Flooded outdoor rink',
  natural: 'Natural ice',
  pond: 'Outdoor pond rink',
  lake: 'Lake ice',
  unknown: 'Outdoor ice',
};

const APP_STORE = 'https://apps.apple.com/app/id6841666054';

/**
 * Everything that reaches the page goes through here.
 *
 * A rink name is reviewed data and not user input, which is a reason to be
 * careful rather than a reason not to be: the dataset takes pull requests, a
 * name really does contain `&` ("Rotary & Lions Rink"), and an apostrophe in an
 * attribute would end the attribute. Escaping both quote characters is what
 * makes it safe to use one function for text and for attributes alike.
 */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** A sentence for the link preview. Short, because this is what Messages shows. */
export function shareDescription(doc: Doc): string {
  const bits: string[] = [];
  if (doc.sheets && doc.sheets > 1) bits.push(`${doc.sheets} sheets`);
  if (doc.boards === 'full') bits.push('full boards');
  else if (doc.boards === 'low') bits.push('low boards');
  if (doc.lights) bits.push('lights');
  if (doc.warming_house) bits.push('warming house');
  if (doc.pickup) bits.push('pickup hockey');
  else if (doc.stick_and_puck) bits.push('sticks allowed');
  if (doc.cost === 'free') bits.push('free');

  const where = `${KIND[doc.kind] ?? KIND.unknown} in ${doc.city}, ${doc.region}.`;
  if (!bits.length) return where;
  // The list is a second sentence, so it starts with a capital. Without this a
  // rink whose only notable fact is that it is free reads "... in Alamosa, CO.
  // free." -- which is what Messages previews and what a search result shows.
  const said = `${bits[0][0].toUpperCase()}${bits[0].slice(1)}${bits.slice(1).map((bit) => `, ${bit}`).join('')}`;
  return `${where} ${said}.`;
}

const yesNo = (value?: boolean) => (value === true ? 'Yes' : value === false ? 'No' : 'Nobody has said');

function facts(doc: Doc): [string, string][] {
  const rows: [string, string][] = [
    ['Kind', KIND[doc.kind] ?? KIND.unknown],
    ['Where', doc.address ? `${doc.address}, ${doc.city}, ${doc.region}` : `${doc.city}, ${doc.region}`],
    ['Sheets', String(doc.sheets ?? 1)],
  ];
  if (doc.boards) rows.push(['Boards', doc.boards === 'unknown' ? 'Nobody has said' : doc.boards]);
  if (doc.cost_note) rows.push(['Cost', doc.cost_note]);
  else if (doc.cost && doc.cost !== 'unknown') rows.push(['Cost', doc.cost]);
  rows.push(['Lights', yesNo(doc.lights)]);
  rows.push(['Warming house', yesNo(doc.warming_house)]);
  rows.push(['Restrooms', yesNo(doc.restrooms)]);
  rows.push(['Skate rental', yesNo(doc.skate_rental)]);
  return rows;
}

/**
 * The page.
 *
 * `origin` comes from the request rather than being written down, so the same
 * code serves rinks.fjallout.com and the workers.dev URL and the photo in the
 * Open Graph tag is absolute on both — a relative og:image is ignored by every
 * scraper that matters.
 */
export function sharePage(doc: Doc, origin: string): string {
  const title = `${doc.name} — ${doc.city}, ${doc.region}`;
  const description = shareDescription(doc);
  const url = `${origin}/r/${doc.id}`;
  const photo = doc.photos?.[0];
  const image = photo ? `${origin}${photo.url}` : null;
  const e = escapeHtml;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(title)} | Open Ice</title>
<meta name="description" content="${e(description)}">
<link rel="canonical" href="${e(url)}">
<meta property="og:type" content="place">
<meta property="og:site_name" content="Open Ice">
<meta property="og:title" content="${e(title)}">
<meta property="og:description" content="${e(description)}">
<meta property="og:url" content="${e(url)}">
${image ? `<meta property="og:image" content="${e(image)}">\n<meta name="twitter:card" content="summary_large_image">` : '<meta name="twitter:card" content="summary">'}
<meta property="place:location:latitude" content="${doc.lat}">
<meta property="place:location:longitude" content="${doc.lon}">
<!-- The universal link is this page's own URL, so a phone with the app never
     reaches this HTML. The button below is for a phone that has the app and did
     not take the universal link, which happens after a long-press "Open in
     browser". -->
<meta name="apple-itunes-app" content="app-id=6841666054, app-argument=${e(url)}">
<style>
:root { color-scheme: light }
* { box-sizing: border-box }
body { margin: 0; background: #f7fafc; color: #1b2733;
  font: 16px/1.55 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif }
main { max-width: 42rem; margin: 0 auto; padding: 1.5rem 1.25rem 4rem }
h1 { font-size: 1.6rem; line-height: 1.2; margin: 0 0 .25rem }
.where { color: #5b6b7c; margin: 0 0 1.5rem }
img.hero { width: 100%; border-radius: .75rem; background: #e3e9ef; display: block }
figure { margin: 0 0 1.5rem }
figcaption { font-size: .8rem; color: #7a8795; padding-top: .4rem }
section { background: #fff; border: 1px solid #e3e9ef; border-radius: .75rem;
  padding: 1rem 1.1rem; margin-bottom: 1rem }
h2 { font-size: .78rem; text-transform: uppercase; letter-spacing: .06em;
  color: #5b6b7c; margin: 0 0 .6rem }
dl { margin: 0; display: grid; grid-template-columns: auto 1fr; gap: .35rem 1rem }
dt { color: #5b6b7c; font-size: .9rem }
dd { margin: 0; text-align: right; font-weight: 600; font-size: .9rem }
a { color: #0b6bcb }
ul { margin: 0; padding-left: 1.1rem }
.cta { display: inline-block; background: #0b6bcb; color: #fff; text-decoration: none;
  font-weight: 600; padding: .7rem 1.1rem; border-radius: .6rem; margin-right: .5rem }
.cta.quiet { background: #fff; color: #0b6bcb; border: 1.5px solid #0b6bcb }
footer { color: #7a8795; font-size: .82rem; margin-top: 2rem }
p { margin: 0 0 .7rem }
</style>
</head>
<body>
<main>
<h1>${e(doc.name)}</h1>
<p class="where">${e(description)}</p>

${
  photo && image
    ? `<figure>
<img class="hero" src="${e(image)}" alt="${e(doc.name)}" width="1200" height="800">
<figcaption>Photo by <a href="${e(photo.source_url)}" rel="nofollow">${e(photo.credit)}</a>, <a href="${e(photo.license_url)}" rel="license nofollow">${e(photo.license)}</a></figcaption>
</figure>`
    : ''
}

<p>
<a class="cta" href="${APP_STORE}">Get Open Ice</a>
<a class="cta quiet" href="openice://rink/${e(doc.id)}">Open in the app</a>
</p>

<section>
<h2>The rink</h2>
<dl>
${facts(doc).map(([key, value]) => `<dt>${e(key)}</dt><dd>${e(value)}</dd>`).join('\n')}
</dl>
</section>

${doc.hours_note ? `<section><h2>Hours</h2><p>${e(doc.hours_note)}</p></section>` : ''}
${doc.notes ? `<section><h2>Notes</h2><p>${e(doc.notes)}</p></section>` : ''}

<section>
<h2>Getting there</h2>
<p><a href="https://www.openstreetmap.org/?mlat=${doc.lat}&amp;mlon=${doc.lon}#map=16/${doc.lat}/${doc.lon}" rel="nofollow">${doc.lat.toFixed(5)}, ${doc.lon.toFixed(5)}</a></p>
${doc.url ? `<p><a href="${e(doc.url)}" rel="nofollow">Official page</a></p>` : ''}
</section>

<section>
<h2>Where this came from</h2>
<p>${
    doc.provenance === 'contributed'
      ? 'A skater added this one through the app. '
      : ''
  }${
    doc.verified_at
      ? `Last checked by a person on ${e(doc.verified_at)}.`
      : 'Not yet checked by a person.'
  }</p>
${
  doc.sources?.length
    ? `<ul>${doc.sources
        .map((s) => `<li><a href="${e(s.url)}" rel="nofollow">${e(s.name)}</a> (${e(s.retrieved)})</li>`)
        .join('')}</ul>`
    : ''
}
</section>

<footer>
<p>From the Open Ice dataset, published under
<a href="https://creativecommons.org/licenses/by/4.0/" rel="license">CC BY 4.0</a>.
Something wrong here? Tell us in the app and a person will look at it.</p>
<p>Conditions, reviews and check-ins are in the app and not on this page.</p>
</footer>
</main>
</body>
</html>
`;
}

/**
 * The Apple App Site Association, which is what makes the URL above open the
 * app instead of this page.
 *
 * Served from `/.well-known/apple-app-site-association`, as JSON, over HTTPS,
 * with no redirect — Apple fetches it through its own CDN and does not follow
 * one. `paths` is the modern `components` form; `/r/*` only, so the API's own
 * endpoints are not claimed by the app.
 */
export const APP_SITE_ASSOCIATION = {
  applinks: {
    details: [
      {
        appIDs: ['FZ359Z482G.com.fjallout.openice'],
        components: [{ '/': '/r/*', comment: 'A rink share page' }],
      },
    ],
  },
};

/**
 * Every rink, for a crawler.
 *
 * One file, because 1,901 URLs is a long way inside the 50,000 and 50 MB a
 * sitemap is allowed. If the dataset reaches the size the builder is aimed at
 * this needs splitting into an index, and that is the number to watch.
 *
 * `updated_at` on the row is when the seed last wrote it, which is a release,
 * so it is the honest `lastmod`: the page changes when the dataset does.
 */
export function sitemap(rows: { id: string; updated_at: string }[], origin: string): string {
  const urls = rows
    .map(
      (row) =>
        `<url><loc>${escapeHtml(`${origin}/r/${row.id}`)}</loc><lastmod>${escapeHtml(
          row.updated_at.slice(0, 10),
        )}</lastmod></url>`,
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

export const ROBOTS = (origin: string) => `User-agent: *
Allow: /r/
# The API is for clients, not crawlers: /v1/snapshot is the whole dataset and
# there is no reason for anybody to walk the rinks one request at a time.
Disallow: /v1/
Sitemap: ${origin}/sitemap.xml
`;
