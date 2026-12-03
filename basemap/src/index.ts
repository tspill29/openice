/**
 * Open Ice basemap — tiles.fjallout.com
 *
 * Serves everything a MapLibre map needs and nothing else: vector tiles out of
 * a PMTiles archive in R2, the three font stacks and the sprite sheet its style
 * references, and the style document itself.
 *
 * Why this exists at all: react-native-maps draws Apple Maps on iOS, and
 * Apple's offline maps are not exposed to third-party apps, so "download this
 * area" is impossible on that engine. MapLibre can download an area, but only
 * from tiles we host. See docs/V2-PLAN.md.
 *
 * Why plain z/x/y rather than pointing the app at a pmtiles:// URL: MapLibre's
 * offline pack downloader works by walking tile URLs. A single archive read
 * over range requests is not something that walker can enumerate, so the
 * archive stays on this side of the wire and the app sees ordinary tiles.
 *
 * The tileset is OpenStreetMap data under ODbL. Attribution is not optional:
 * it is in the style document and rendered by the app.
 */
import { PMTiles, type RangeResponse, type Source, EtagMismatch } from 'pmtiles';

/**
 * Reads the archive out of R2 by range request.
 *
 * `etag` matters more than it looks. The pmtiles client caches the header and
 * the directories, which are offsets into one specific archive; if the object
 * changed under it, those offsets now point at the middle of some other tile
 * and it would serve plausible garbage. Throwing EtagMismatch is the library's
 * signal to drop its cache and retry, so a basemap refresh mid-request is a
 * slow request rather than a corrupt tile.
 */
class R2Source implements Source {
  constructor(
    private readonly bucket: R2Bucket,
    private readonly key: string,
  ) {}

  getKey() {
    return this.key;
  }

  async getBytes(offset: number, length: number, _signal?: AbortSignal, etag?: string): Promise<RangeResponse> {
    const object = await this.bucket.get(this.key, { range: { offset, length } });
    if (!object) throw new Error(`basemap archive ${this.key} is not in the bucket`);
    if (etag && object.etag !== etag) throw new EtagMismatch();
    return { data: await object.arrayBuffer(), etag: object.etag };
  }
}

/**
 * Module scope on purpose: the header and the root directory are ~100 KB of
 * range reads, and a warm isolate should pay for them once rather than once
 * per tile. `ARCHIVE` is a var, so a config change gives a fresh isolate and
 * with it a fresh cache.
 */
let archive: { key: string; pmtiles: PMTiles } | null = null;

function openArchive(env: Env): PMTiles {
  if (archive?.key !== env.ARCHIVE) {
    archive = { key: env.ARCHIVE, pmtiles: new PMTiles(new R2Source(env.BASEMAP, env.ARCHIVE)) };
  }
  return archive.pmtiles;
}

/**
 * A week. The basemap is a snapshot of OpenStreetMap cut by hand every few
 * months, so a tile is stale the moment it is made and nobody minds; what a
 * short TTL would buy is nothing, and what it costs is a Class B read per pan.
 * A re-cut that must be visible immediately is a cache purge on the zone.
 */
const TILE_CACHE = 'public, max-age=604800';

/** Fonts and sprites change only when Protomaps ships new ones, i.e. never, in practice. */
const ASSET_CACHE = 'public, max-age=2592000';

/** The style is the one thing we edit; a day keeps a palette change from taking a week to show up. */
const STYLE_CACHE = 'public, max-age=86400';

const TILE = /^\/(\d{1,2})\/(\d{1,7})\/(\d{1,7})\.mvt$/;

/**
 * Anything the style can reference, as an allowlist rather than a prefix match.
 * The bucket also holds the 1.6 GB archive, and a bucket passthrough on an open
 * route would happily stream it to anyone who guessed the key.
 */
// fonts/OFL.txt is served, not just stored: these glyph ranges are derived from
// Noto Sans, and the Open Font License wants its text to travel with the font.
const ASSET = /^\/(?:fonts\/(?:[A-Za-z0-9 _-]{1,40}\/\d{1,5}-\d{1,5}\.pbf|OFL\.txt)|sprites\/v4\/[a-z]{1,16}(?:@2x)?\.(?:json|png))$/;

/**
 * What /_ingest/object may write. Deliberately narrower than what the read
 * routes serve: the archive goes through multipart, so nothing here should ever
 * be able to replace it.
 */
const PUBLISHABLE = /^(?:style\.json|fonts\/(?:[A-Za-z0-9 _-]{1,40}\/\d{1,5}-\d{1,5}\.pbf|OFL\.txt)|sprites\/v4\/[a-z]{1,16}(?:@2x)?\.(?:json|png))$/;

function contentTypeFor(key: string): string {
  if (key.endsWith('.json')) return 'application/json';
  if (key.endsWith('.png')) return 'image/png';
  if (key.endsWith('.pbf')) return 'application/x-protobuf';
  return 'text/plain; charset=utf-8';
}

function cors(headers: Headers): Headers {
  // A public basemap. The app sends no Origin; this is for the share pages,
  // which will render the same map in a browser.
  headers.set('Access-Control-Allow-Origin', '*');
  headers.set('Vary', 'Accept-Encoding');
  return headers;
}

/** Compares without leaking the answer in the timing. */
function secretsMatch(given: string, expected: string): boolean {
  if (given.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < given.length; i++) diff |= given.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}

/**
 * `url.pathname` keeps percent-escapes, and MapLibre encodes the fontstack: it
 * asks for /fonts/Noto%20Sans%20Regular/0-255.pbf. Matching the raw pathname
 * against a pattern with a literal space in it 404s every glyph range, which
 * renders as a map with no labels anywhere — so decode first, and route on the
 * decoded path. The allowlists exclude both `/` and `.` inside the name
 * segments, so a decoded `..` cannot walk out of the prefix.
 */
function decodePath(pathname: string): string | null {
  try {
    return decodeURIComponent(pathname);
  } catch {
    return null; // malformed escape, e.g. a bare % — not a key we hold
  }
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const path = decodePath(url.pathname);

    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: cors(new Headers({ 'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS', 'Access-Control-Max-Age': '86400' })),
      });
    }

    if (url.pathname.startsWith('/_ingest/')) return ingest(request, env, url);

    if (path === null) return new Response('not found', { status: 404, headers: cors(new Headers()) });

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('method not allowed', { status: 405, headers: { Allow: 'GET, HEAD, OPTIONS' } });
    }

    if (path === '/') {
      return new Response(
        'Open Ice basemap. Vector tiles at /{z}/{x}/{y}.mvt, style at /style.json.\n' +
          'Map data from OpenStreetMap, under ODbL: https://www.openstreetmap.org/copyright\n',
        { headers: cors(new Headers({ 'Content-Type': 'text/plain; charset=utf-8' })) },
      );
    }

    // Served from the edge cache where possible. Tiles are the only route that
    // costs real work, and a map pan asks for dozens at a time.
    const cache = caches.default;
    const hit = await cache.match(request);
    if (hit) return hit;

    let response: Response;
    const tile = TILE.exec(path);
    if (tile) {
      response = await serveTile(env, Number(tile[1]), Number(tile[2]), Number(tile[3]));
    } else if (ASSET.test(path)) {
      response = await serveObject(env, path.slice(1), ASSET_CACHE, path.endsWith('.png') ? 'image/png' : 'application/json');
    } else if (path === '/style.json') {
      response = await serveObject(env, 'style.json', STYLE_CACHE, 'application/json');
    } else if (path === '/tiles.json') {
      response = await serveTileJson(env, url);
    } else {
      response = new Response('not found', { status: 404, headers: cors(new Headers()) });
    }

    if (response.status === 200 || response.status === 204) {
      ctx.waitUntil(cache.put(request, response.clone()));
    }
    return response;
  },
} satisfies ExportedHandler<Env>;

/**
 * An unreadable archive is a 503, not an exception.
 *
 * Throwing gets the caller a Cloudflare 1101 error page: HTML, with a 500, from
 * every tile route at once. That is the hardest possible thing to diagnose and
 * the worst thing to hand MapLibre, which will keep retrying it. A named 503
 * with Retry-After says which object is missing and tells the client to back
 * off, which is exactly the right behaviour while a new archive is uploading.
 */
function unavailable(env: Env, error: unknown): Response {
  const detail = error instanceof Error ? error.message : String(error);
  console.error(`archive ${env.ARCHIVE} unreadable: ${detail}`);
  return new Response(`basemap archive ${env.ARCHIVE} is not readable: ${detail}
`, {
    status: 503,
    headers: cors(new Headers({ 'Content-Type': 'text/plain; charset=utf-8', 'Retry-After': '60' })),
  });
}

async function serveTile(env: Env, z: number, x: number, y: number): Promise<Response> {
  const pmtiles = openArchive(env);
  let header;
  try {
    header = await pmtiles.getHeader();
  } catch (error) {
    // The cached instance holds a header promise that has now rejected; drop it
    // so the next request after the archive lands does not keep failing.
    archive = null;
    return unavailable(env, error);
  }

  // Above the archive's maxzoom MapLibre overzooms the z14 tile itself, so a
  // request for z15 is a client that has not read the style. Below minzoom
  // there is nothing to draw.
  if (z < header.minZoom || z > header.maxZoom) {
    return new Response(null, { status: 204, headers: cors(new Headers({ 'Cache-Control': TILE_CACHE })) });
  }

  let tile;
  try {
    tile = await pmtiles.getZxy(z, x, y);
  } catch (error) {
    archive = null;
    return unavailable(env, error);
  }

  // 204 rather than 404 for a tile the extract does not cover: the region is
  // cut to boxes around rinks, so most of the world is legitimately absent and
  // MapLibre treats 204 as empty rather than as an error worth retrying.
  if (!tile) {
    return new Response(null, { status: 204, headers: cors(new Headers({ 'Cache-Control': TILE_CACHE })) });
  }

  // getZxy hands back decompressed bytes. Re-gzipping here to save the edge the
  // work would be wrong: the same decompress function serves the directories,
  // which must be inflated, and the library gives no way to tell the two apart.
  // Cloudflare compresses the response on the way out instead.
  return new Response(tile.data, {
    headers: cors(
      new Headers({
        'Content-Type': 'application/vnd.mapbox-vector-tile',
        'Cache-Control': TILE_CACHE,
      }),
    ),
  });
}

async function serveObject(env: Env, key: string, cacheControl: string, contentType: string): Promise<Response> {
  const object = await env.BASEMAP.get(key);
  if (!object) return new Response('not found', { status: 404, headers: cors(new Headers()) });
  return new Response(object.body, {
    headers: cors(
      new Headers({
        'Content-Type': object.httpMetadata?.contentType ?? contentType,
        'Cache-Control': cacheControl,
        ETag: object.httpEtag,
      }),
    ),
  });
}

/** TileJSON, so the archive's own bounds and zoom range can be checked without a client. */
async function serveTileJson(env: Env, url: URL): Promise<Response> {
  let header;
  try {
    header = await openArchive(env).getHeader();
  } catch (error) {
    archive = null;
    return unavailable(env, error);
  }
  return new Response(
    JSON.stringify(
      {
        tilejson: '3.0.0',
        scheme: 'xyz',
        tiles: [`${url.origin}/{z}/{x}/{y}.mvt`],
        minzoom: header.minZoom,
        maxzoom: header.maxZoom,
        bounds: [header.minLon, header.minLat, header.maxLon, header.maxLat],
        attribution: '<a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      },
      null,
      2,
    ),
    { headers: cors(new Headers({ 'Content-Type': 'application/json', 'Cache-Control': STYLE_CACHE })) },
  );
}

/**
 * Multipart upload, because the archive is 1.6 GB.
 *
 * `wrangler r2 object put` refuses anything over 300 MiB, and R2's multipart
 * API is S3-only, which would mean minting an R2 access key and keeping the
 * secret somewhere. The Worker already has an R2 binding that does multipart
 * natively, so the upload comes through here instead and the only credential
 * involved is one Worker secret that can do nothing but write this bucket.
 *
 * Driven by scripts/publish-archive.mjs. Stateless: R2 hands back an uploadId
 * and the client keeps the part list, so no two requests need to share memory.
 */
async function ingest(request: Request, env: Env, url: URL): Promise<Response> {
  if (!env.INGEST_SECRET) return new Response('ingest is not configured', { status: 503 });

  const offered = (request.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (!secretsMatch(offered, env.INGEST_SECRET)) return new Response('unauthorized', { status: 401 });

  const key = url.searchParams.get('key');
  if (!key) return new Response('key is required', { status: 400 });

  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

  const route = url.pathname.slice('/_ingest/'.length);

  // The small stuff: the style, the font stacks and the sprite sheet, 774
  // objects and 11 MB in all. One request each, written straight through,
  // because at that size multipart is all overhead and a failed object can be
  // retried on its own. Keys are an allowlist for the same reason the read
  // routes are: this is the bucket the archive lives in.
  if (route === 'object' && request.method === 'PUT') {
    if (!PUBLISHABLE.test(key)) return new Response('key is not a publishable asset', { status: 400 });
    if (!request.body) return new Response('empty object', { status: 400 });
    const object = await env.BASEMAP.put(key, request.body, {
      httpMetadata: { contentType: contentTypeFor(key) },
    });
    return json({ key, size: object?.size ?? 0, etag: object?.etag ?? null });
  }

  if (!/^[A-Za-z0-9._-]{1,120}\.pmtiles$/.test(key)) {
    return new Response('key must name a .pmtiles object', { status: 400 });
  }

  const uploadId = url.searchParams.get('uploadId');

  if (route === 'start' && request.method === 'POST') {
    const upload = await env.BASEMAP.createMultipartUpload(key, {
      httpMetadata: { contentType: 'application/octet-stream' },
    });
    return json({ key, uploadId: upload.uploadId });
  }

  if (!uploadId) return new Response('uploadId is required', { status: 400 });
  const upload = env.BASEMAP.resumeMultipartUpload(key, uploadId);

  if (route === 'part' && request.method === 'PUT') {
    const n = Number(url.searchParams.get('n'));
    if (!Number.isInteger(n) || n < 1 || n > 10_000) return new Response('n must be 1..10000', { status: 400 });
    if (!request.body) return new Response('empty part', { status: 400 });
    const part = await upload.uploadPart(n, request.body);
    return json({ partNumber: part.partNumber, etag: part.etag });
  }

  if (route === 'complete' && request.method === 'POST') {
    const parts = (await request.json()) as R2UploadedPart[];
    if (!Array.isArray(parts) || parts.length === 0) return new Response('parts are required', { status: 400 });
    const object = await upload.complete(parts);
    return json({ key, size: object.size, etag: object.etag });
  }

  if (route === 'abort' && request.method === 'POST') {
    await upload.abort();
    return json({ key, aborted: true });
  }

  return new Response('not found', { status: 404 });
}
