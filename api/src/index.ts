/**
 * Open Ice API — rinks.fjallout.com
 *
 * Reads come from the `rink` table, which is a cache of data/rinks/*.json.
 * Writes (condition reports, ratings, submissions) are the only data that
 * originates here, and none of it edits a rink: submissions are reviewed and
 * promoted into the dataset by pull request.
 *
 * No accounts in v1. A client identifies itself with an opaque X-Device-Id it
 * generated and keeps in the keychain. That buys us one rating per device and a
 * write throttle, and nothing else — we never learn who anyone is.
 */
import snapshotJson from './snapshot.json';

export interface Env {
  DB: D1Database;
  /** Comma-separated origins allowed to call this from a browser. The app doesn't need it. */
  ALLOWED_ORIGINS?: string;
}

type Snapshot = {
  version: number;
  etag: string;
  count: number;
  regions: string[];
  rinks: Rink[];
};

type Rink = {
  id: string;
  name: string;
  kind: string;
  lat: number;
  lon: number;
  city: string;
  region: string;
  country: string;
  timezone: string;
  cost: string;
  status: string;
  pickup?: boolean;
  stick_and_puck?: boolean;
  lights?: boolean;
  [key: string]: unknown;
};

const snapshot = snapshotJson as Snapshot;

/** Writes allowed per device per hour, by action. Deliberately tight. */
const WRITE_LIMITS: Record<string, number> = {
  condition: 6,
  rating: 4,
  submission: 3,
  flag: 10,
};

/**
 * Flags that hide a condition report from everyone, pending human review.
 * Two is low on purpose: the content is a one-line note about ice, so hiding a
 * false positive for a day costs nothing and leaving abuse up costs a lot.
 */
const FLAG_THRESHOLD = 2;

const MAX_NOTE = 500;
const MAX_LIMIT = 200;
const DEFAULT_LIMIT = 50;

// ---------------------------------------------------------------- helpers

class HttpError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

const json = (body: unknown, init: ResponseInit = {}) =>
  new Response(JSON.stringify(body), {
    ...init,
    headers: { 'content-type': 'application/json; charset=utf-8', ...(init.headers ?? {}) },
  });

function corsHeaders(request: Request, env: Env): Record<string, string> {
  const origin = request.headers.get('Origin');
  const allowed = (env.ALLOWED_ORIGINS ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  if (!origin || !allowed.includes(origin)) return {};
  return {
    'access-control-allow-origin': origin,
    'access-control-allow-headers': 'content-type, x-device-id',
    'access-control-allow-methods': 'GET, POST, OPTIONS',
    'access-control-max-age': '86400',
    vary: 'Origin',
  };
}

/** Miles between two points. Good enough for "rinks near me". */
function distanceMiles(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const R = 3958.8;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(bLat - aLat);
  const dLon = toRad(bLon - aLon);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function deviceId(request: Request): string {
  const id = request.headers.get('X-Device-Id')?.trim() ?? '';
  // A UUID the client generated. We don't care which, only that it's stable and opaque.
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    throw new HttpError(400, 'X-Device-Id must be a UUID');
  }
  return id.toLowerCase();
}

/**
 * Bump this device's budget for `action` and refuse once it's spent. One row per
 * device per action per hour; old rows are harmless and get swept by the cron.
 */
async function spendWrite(env: Env, device: string, action: keyof typeof WRITE_LIMITS) {
  const bucket = new Date().toISOString().slice(0, 13); // YYYY-MM-DDTHH
  const row = await env.DB.prepare(
    `INSERT INTO write_budget (device_id, action, bucket, n) VALUES (?, ?, ?, 1)
     ON CONFLICT (device_id, action, bucket) DO UPDATE SET n = n + 1
     RETURNING n`,
  )
    .bind(device, action, bucket)
    .first<{ n: number }>();

  if ((row?.n ?? 1) > WRITE_LIMITS[action]) {
    throw new HttpError(429, `Too many ${action} writes this hour. Try again later.`);
  }
}

async function readJson<T>(request: Request): Promise<T> {
  if (!request.headers.get('content-type')?.includes('application/json')) {
    throw new HttpError(415, 'Send application/json');
  }
  try {
    return (await request.json()) as T;
  } catch {
    throw new HttpError(400, 'Body is not valid JSON');
  }
}

function str(value: unknown, field: string, { max = MAX_NOTE, required = false } = {}): string | null {
  if (value === undefined || value === null || value === '') {
    if (required) throw new HttpError(400, `${field} is required`);
    return null;
  }
  if (typeof value !== 'string') throw new HttpError(400, `${field} must be a string`);
  const trimmed = value.trim();
  if (trimmed.length > max) throw new HttpError(400, `${field} must be ${max} characters or fewer`);
  return trimmed || null;
}

function oneOf<T extends string>(value: unknown, allowed: readonly T[], field: string, required = false): T | null {
  const s = str(value, field, { max: 40, required });
  if (s === null) return null;
  if (!allowed.includes(s as T)) {
    throw new HttpError(400, `${field} must be one of: ${allowed.join(', ')}`);
  }
  return s as T;
}

const ICE = ['great', 'good', 'fair', 'rough', 'unskateable', 'no_ice'] as const;
const CROWD = ['empty', 'light', 'busy', 'packed'] as const;

// ---------------------------------------------------------------- routes

async function listRinks(url: URL, env: Env): Promise<Response> {
  const params = url.searchParams;
  const limit = Math.min(Number(params.get('limit') ?? DEFAULT_LIMIT) || DEFAULT_LIMIT, MAX_LIMIT);

  const where: string[] = [];
  const binds: unknown[] = [];

  const region = params.get('region');
  if (region) {
    const [country, code] = region.includes('-') ? region.split('-') : ['US', region];
    where.push('country = ? AND region = ?');
    binds.push(country.toUpperCase(), code.toUpperCase());
  }

  const kind = params.get('kind');
  if (kind) {
    where.push('kind = ?');
    binds.push(kind);
  }

  if (params.get('cost')) {
    where.push('cost = ?');
    binds.push(params.get('cost'));
  }

  // pickup=1 means "somebody has confirmed hockey here" — NULL is unknown, and
  // unknown is not a yes, so it is excluded on purpose.
  if (params.get('pickup') === '1') where.push('pickup = 1');
  if (params.get('lights') === '1') where.push('lights = 1');

  const q = params.get('q')?.trim();
  if (q) {
    where.push('(name LIKE ? OR city LIKE ?)');
    binds.push(`%${q}%`, `%${q}%`);
  }

  // `near` needs the whole candidate set ordered by true distance, so filter to a
  // generous bounding box in SQL and sort in JS.
  const near = params.get('near');
  let origin: { lat: number; lon: number } | null = null;
  let radius = Number(params.get('radius') ?? 50) || 50;

  if (near) {
    const [latRaw, lonRaw] = near.split(',');
    const lat = Number(latRaw);
    const lon = Number(lonRaw);
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
      throw new HttpError(400, 'near must be "lat,lon"');
    }
    origin = { lat, lon };
    radius = Math.min(Math.max(radius, 1), 500);
    const dLat = radius / 69;
    const dLon = radius / Math.max(Math.cos((lat * Math.PI) / 180) * 69, 1);
    where.push('lat BETWEEN ? AND ? AND lon BETWEEN ? AND ?');
    binds.push(lat - dLat, lat + dLat, lon - dLon, lon + dLon);
  }

  const sql =
    `SELECT doc FROM rink${where.length ? ` WHERE ${where.join(' AND ')}` : ''}` +
    (origin ? '' : ' ORDER BY name') +
    (origin ? '' : ` LIMIT ${limit}`);

  const { results } = await env.DB.prepare(sql).bind(...binds).all<{ doc: string }>();
  let rinks = (results ?? []).map((r) => JSON.parse(r.doc) as Rink);

  if (origin) {
    rinks = rinks
      .map((rink) => ({ ...rink, distance_mi: Number(distanceMiles(origin!.lat, origin!.lon, rink.lat, rink.lon).toFixed(2)) }))
      .filter((rink) => (rink as { distance_mi: number }).distance_mi <= radius)
      .sort((a, b) => (a as { distance_mi: number }).distance_mi - (b as { distance_mi: number }).distance_mi)
      .slice(0, limit);
  }

  return json({ count: rinks.length, rinks });
}

async function getRink(id: string, env: Env): Promise<Response> {
  const row = await env.DB.prepare('SELECT doc FROM rink WHERE id = ?').bind(id).first<{ doc: string }>();
  if (!row) throw new HttpError(404, 'No such rink');

  const [reports, rating] = await env.DB.batch<Record<string, unknown>>([
    env.DB.prepare(
      `SELECT id, ice, crowd, cleared, note, created_at
         FROM condition_report WHERE rink_id = ? AND hidden = 0
        ORDER BY created_at DESC LIMIT 10`,
    ).bind(id),
    env.DB.prepare(
      'SELECT COUNT(*) AS n, ROUND(AVG(stars), 2) AS avg FROM rating WHERE rink_id = ?',
    ).bind(id),
  ]);

  const summary = (rating.results?.[0] ?? {}) as { n?: number; avg?: number | null };

  return json({
    rink: JSON.parse(row.doc),
    conditions: reports.results ?? [],
    rating: { count: summary.n ?? 0, average: summary.avg ?? null },
  });
}

async function listConditions(id: string, url: URL, env: Env): Promise<Response> {
  const limit = Math.min(Number(url.searchParams.get('limit') ?? 25) || 25, 100);
  const { results } = await env.DB.prepare(
    `SELECT id, ice, crowd, cleared, note, photo_url, created_at
       FROM condition_report WHERE rink_id = ? AND hidden = 0
      ORDER BY created_at DESC LIMIT ?`,
  )
    .bind(id, limit)
    .all();
  return json({ conditions: results ?? [] });
}

/**
 * Report a condition report as abusive or wrong (guideline 1.2). One flag per
 * device; at FLAG_THRESHOLD the report is hidden from everyone until a human
 * clears it. We never tell the flagger how many others agreed — that is an
 * invitation to brigade.
 */
async function flagReport(reportId: string, request: Request, env: Env): Promise<Response> {
  const device = deviceId(request);
  const body = await readJson<Record<string, unknown>>(request).catch(() => ({}) as Record<string, unknown>);
  const reason = oneOf(
    body.reason,
    ['wrong', 'offensive', 'spam', 'other'] as const,
    'reason',
  );

  const exists = await env.DB.prepare('SELECT 1 FROM condition_report WHERE id = ?').bind(reportId).first();
  if (!exists) throw new HttpError(404, 'No such report');

  await spendWrite(env, device, 'flag');

  await env.DB.prepare(
    `INSERT INTO flag (report_id, device_id, reason) VALUES (?, ?, ?)
     ON CONFLICT (report_id, device_id) DO UPDATE SET reason = excluded.reason`,
  )
    .bind(reportId, device, reason)
    .run();

  const tally = await env.DB.prepare('SELECT COUNT(*) AS n FROM flag WHERE report_id = ?')
    .bind(reportId)
    .first<{ n: number }>();

  if ((tally?.n ?? 0) >= FLAG_THRESHOLD) {
    await env.DB.prepare('UPDATE condition_report SET hidden = 1 WHERE id = ?').bind(reportId).run();
  }

  return json({ ok: true, message: 'Thanks — we’ll look at it.' });
}

async function postCondition(id: string, request: Request, env: Env): Promise<Response> {
  const device = deviceId(request);
  const body = await readJson<Record<string, unknown>>(request);

  const exists = await env.DB.prepare('SELECT 1 FROM rink WHERE id = ?').bind(id).first();
  if (!exists) throw new HttpError(404, 'No such rink');

  const ice = oneOf(body.ice, ICE, 'ice', true)!;
  const crowd = oneOf(body.crowd, CROWD, 'crowd');
  const note = str(body.note, 'note');
  const cleared = body.cleared === undefined || body.cleared === null ? null : body.cleared ? 1 : 0;

  await spendWrite(env, device, 'condition');

  const reportId = crypto.randomUUID();
  await env.DB.prepare(
    `INSERT INTO condition_report (id, rink_id, device_id, ice, crowd, cleared, note)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(reportId, id, device, ice, crowd, cleared, note)
    .run();

  return json({ ok: true, id: reportId }, { status: 201 });
}

async function putRating(id: string, request: Request, env: Env): Promise<Response> {
  const device = deviceId(request);
  const body = await readJson<Record<string, unknown>>(request);

  const exists = await env.DB.prepare('SELECT 1 FROM rink WHERE id = ?').bind(id).first();
  if (!exists) throw new HttpError(404, 'No such rink');

  const stars = Number(body.stars);
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
    throw new HttpError(400, 'stars must be a whole number from 1 to 5');
  }
  const review = str(body.review, 'review');

  await spendWrite(env, device, 'rating');

  await env.DB.prepare(
    `INSERT INTO rating (rink_id, device_id, stars, review) VALUES (?, ?, ?, ?)
     ON CONFLICT (rink_id, device_id) DO UPDATE SET stars = excluded.stars, review = excluded.review`,
  )
    .bind(id, device, stars, review)
    .run();

  return json({ ok: true });
}

async function postSubmission(request: Request, env: Env): Promise<Response> {
  const device = deviceId(request);
  const body = await readJson<Record<string, unknown>>(request);

  const kind = oneOf(body.kind, ['new', 'edit'] as const, 'kind', true)!;
  const rinkId = str(body.rink_id, 'rink_id', { max: 120, required: kind === 'edit' });
  const note = str(body.note, 'note');

  if (!body.payload || typeof body.payload !== 'object') {
    throw new HttpError(400, 'payload must be an object describing the rink or the correction');
  }
  const payload = JSON.stringify(body.payload);
  if (payload.length > 8000) throw new HttpError(400, 'payload is too large');

  if (kind === 'edit' && rinkId) {
    const exists = await env.DB.prepare('SELECT 1 FROM rink WHERE id = ?').bind(rinkId).first();
    if (!exists) throw new HttpError(404, 'No such rink to correct');
  }

  await spendWrite(env, device, 'submission');

  const id = crypto.randomUUID();
  await env.DB.prepare(
    'INSERT INTO submission (id, kind, rink_id, payload, device_id, note) VALUES (?, ?, ?, ?, ?, ?)',
  )
    .bind(id, kind, rinkId, payload, device, note)
    .run();

  // Nothing goes live from here. Say so, so the app can say so too.
  return json(
    { ok: true, id, status: 'pending', message: 'Thanks — a person reviews every submission before it reaches the map.' },
    { status: 201 },
  );
}

function getSnapshot(request: Request): Response {
  const tag = `"${snapshot.etag}"`;
  if (request.headers.get('If-None-Match') === tag) {
    return new Response(null, { status: 304, headers: { etag: tag } });
  }
  return json(snapshot, {
    headers: { etag: tag, 'cache-control': 'public, max-age=3600' },
  });
}

// ---------------------------------------------------------------- entry

async function route(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const method = request.method.toUpperCase();

  // The two static endpoints answer reads only: a DELETE to /v1/health used to
  // come back 200, which is a lie about what happened.
  const isRead = method === 'GET' || method === 'HEAD';

  if (path === '/' || path === '/v1') {
    if (!isRead) throw new HttpError(405, `${method} not allowed here`);
    return json({
      name: 'Open Ice API',
      version: 1,
      rinks: snapshot.count,
      regions: snapshot.regions,
      dataset: 'https://github.com/fjallout/openice (data/, CC BY 4.0)',
    });
  }

  if (path === '/v1/health') {
    if (!isRead) throw new HttpError(405, `${method} not allowed here`);
    return json({ ok: true, rinks: snapshot.count, etag: snapshot.etag });
  }
  if (path === '/v1/snapshot' && method === 'GET') return getSnapshot(request);
  if (path === '/v1/rinks' && method === 'GET') return listRinks(url, env);
  if (path === '/v1/submissions' && method === 'POST') return postSubmission(request, env);

  const flagMatch = /^\/v1\/conditions\/([0-9a-f-]{36})\/flag$/.exec(path);
  if (flagMatch && method === 'POST') return flagReport(flagMatch[1], request, env);

  const rinkMatch = /^\/v1\/rinks\/([a-z0-9-]+)(\/conditions|\/rating)?$/.exec(path);
  if (rinkMatch) {
    const [, id, sub] = rinkMatch;
    if (!sub && method === 'GET') return getRink(id, env);
    if (sub === '/conditions' && method === 'GET') return listConditions(id, url, env);
    if (sub === '/conditions' && method === 'POST') return postCondition(id, request, env);
    if (sub === '/rating' && method === 'POST') return putRating(id, request, env);
    throw new HttpError(405, `${method} not allowed here`);
  }

  throw new HttpError(404, 'No such endpoint');
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const cors = corsHeaders(request, env);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors });
    }

    try {
      const res = await route(request, env);
      for (const [k, v] of Object.entries(cors)) res.headers.set(k, v);
      return res;
    } catch (err) {
      if (err instanceof HttpError) {
        return json({ error: err.message }, { status: err.status, headers: cors });
      }
      // Don't leak internals to the client; the stack is in the Worker's logs.
      console.error('unhandled', err);
      return json({ error: 'Something went wrong on our side.' }, { status: 500, headers: cors });
    }
  },

  /** Nightly: drop spent write budgets so the table doesn't grow forever. */
  async scheduled(_event: ScheduledController, env: Env): Promise<void> {
    const cutoff = new Date(Date.now() - 48 * 3600 * 1000).toISOString().slice(0, 13);
    await env.DB.prepare('DELETE FROM write_budget WHERE bucket < ?').bind(cutoff).run();
  },
} satisfies ExportedHandler<Env>;
