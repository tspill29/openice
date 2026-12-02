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
import snapshotMeta from './snapshot-meta.json';

// `Env` is generated from wrangler.jsonc into worker-configuration.d.ts by
// `npm run types`, and `npm run typecheck` fails if it is stale. It used to be
// written out here as well, which is two copies of one list: a binding added to
// the config and not here would type-check as missing, and worse, a comment here
// could contradict the config. What each binding is for is explained in
// wrangler.jsonc, next to the binding itself -- including why the dataset and
// the photos are in separate buckets.

/**
 * Counts and the etag — not the rinks.
 *
 * The whole dataset used to be compiled in here, and at 399 rinks it was 94% of
 * the Worker's upload: 450 KB of which 425 KB was data that also lives in D1.
 * On that trajectory a national dataset would have pushed the Worker past the
 * 3 MB gzipped limit and made every cold start parse tens of megabytes of JSON.
 *
 * It now lives in R2 and is streamed. This stays so `/` and `/v1/health` can
 * answer without a round trip, and so the etag is known without one.
 */
type SnapshotMeta = {
  version: number;
  etag: string;
  /**
   * When `npm run snapshot` built this dataset, ISO-8601.
   *
   * The app holds up to three copies -- the one in its build, one it fetched
   * earlier, and whatever /v1/snapshot answers now -- and adopts a copy only if
   * this stamp is later than the one it is already showing. The etag cannot do
   * that job: it is a content hash, so it says two copies differ but not which
   * came first, and production has legitimately sat behind the bundle for days.
   * Echoed on /v1/health so the drift can be seen without downloading 552 KB.
   */
  generated: string;
  count: number;
  regions: string[];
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

const snapshot = snapshotMeta as SnapshotMeta;

/** Writes allowed per device per hour, by action. Deliberately tight. */
const WRITE_LIMITS: Record<string, number> = {
  condition: 6,
  rating: 4,
  submission: 3,
  flag: 10,
  photo: 6,
};

/**
 * A photo is capped well above what the app sends. The app resizes to 1600 px
 * and re-encodes at JPEG q0.7, which lands around 300 KB, so anything near this
 * limit did not come from our client.
 */
const PHOTO_MAX_BYTES = 5 * 1024 * 1024;

/**
 * Where `npm run publish:snapshot` puts the dataset. Two objects, one build.
 *
 * `snapshot.json` is the plain form and the documented default: SPEC §3 promises
 * `/v1/snapshot` readable without knowing anything about our packing, because
 * the dataset is open and other people's code reads it.
 *
 * `snapshot.packed.json` is the same dataset in the app bundle's version-3
 * packing -- pooled repeated values, rinks as rows against a shared column
 * list. It exists because the app pays for the plain form twice over: 2.3x the
 * parse on every launch after a refresh, and 2.3x the bytes in the phone's
 * cache directory, for a format only our own client reads. Both files come out
 * of one `npm run snapshot`, so they cannot disagree about the dataset.
 */
const SNAPSHOT_KEY = 'snapshot.json';
const SNAPSHOT_PACKED_KEY = 'snapshot.packed.json';

/**
 * The contributor terms a submission must be made under. They grant us the CC
 * BY licence that lets a contribution be published at all, so a submission
 * without one is refused rather than stored and sorted out later — an
 * unlicensed contribution in the table is a thing we can never publish.
 *
 * Bumping this is a deliberate act: see data/CONTRIBUTOR-TERMS.md. Old
 * submissions keep the version they were made under.
 */
const TERMS_VERSION = '1';

/** Shapes checked before either value reaches the database. */
const PHOTO_KEY = /^[0-9a-f]{32}$/;
/** A curated rink photo is named after the rink it belongs to. */
const RINK_PHOTO_KEY = /^[a-z0-9-]+\.jpg$/;
const REPORT_ID = /^[0-9a-f-]{36}$/;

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

function deviceId(request: Request): string {
  const id = request.headers.get('X-Device-Id')?.trim() ?? '';
  // A UUID the client generated. We don't care which, only that it's stable and opaque.
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    throw new HttpError(400, 'X-Device-Id must be a UUID');
  }
  return id.toLowerCase();
}

/**
 * A SQL predicate and its binds, passed around so the same condition can go on
 * several statements in one batch without being written out twice.
 */
type Gate = { sql: string; binds: unknown[] };

/** A gate for a write that needs nothing to exist first. */
const ANYTHING: Gate = { sql: '1 = 1', binds: [] };

/** `EXISTS (SELECT 1 FROM ...)`, which is what every one of these checks is. */
function present(from: string, ...binds: unknown[]): Gate {
  return { sql: `EXISTS (SELECT 1 FROM ${from})`, binds };
}

/**
 * Check, charge and write -- in one round trip.
 *
 * Every write here had the same three steps and paid for each of them: does the
 * thing exist (404), has this device spent its budget for the hour (429), then
 * the write. A D1 round trip from the Worker measured about 40 ms, so two of
 * the three were the request. Five handlers did it, 15 round trips between
 * them; they now make six.
 *
 * The order is the part worth being careful about, because it is observable and
 * it is a limit on abuse:
 *
 *   - A 404 must not charge the budget. Posting to a rink that does not exist
 *     is a client bug or a probe, and either way the device still has its six
 *     reports for the hour.
 *   - A 429 must not write.
 *   - Neither must half-happen.
 *
 * A batch cannot be abandoned half way, so instead of deciding between the
 * statements, every statement carries the condition that would have stopped it.
 * The charge only inserts `WHERE <required>`, and the writes only insert where
 * `<required>` holds AND the budget row is within the limit -- and because a
 * batch is one transaction applied in order, that last clause reads the row the
 * statement above it just wrote. If the thing is missing, nothing happened at
 * all; if the budget is spent, the counter moved and nothing else did, which is
 * exactly what happened when the charge was its own round trip and threw.
 *
 * The 404 and 429 are then raised from what came back, after the fact. They
 * have nothing to undo.
 *
 * `writes` is given the full gate so each handler can put it in its own
 * statement, which is why they are all `INSERT ... SELECT ... WHERE` rather
 * than `INSERT ... VALUES`: a VALUES insert has nowhere to hang a condition.
 */
async function checkChargeWrite(
  env: Env,
  device: string,
  action: keyof typeof WRITE_LIMITS,
  required: Gate,
  missing: string,
  writes: (gate: Gate) => D1PreparedStatement[],
): Promise<void> {
  const { charge, gate, refuseIfSpent } = budgetFor(env, device, action, required);

  const [found, charged] = await env.DB.batch([
    env.DB.prepare(`SELECT (${required.sql}) AS ok`).bind(...required.binds),
    charge,
    ...writes(gate),
  ]);

  if (!(found.results?.[0] as { ok: number } | undefined)?.ok) throw new HttpError(404, missing);
  refuseIfSpent(charged);
}

/**
 * One hour's budget for one device and one action: the statement that charges
 * it, the gate a write must carry to be allowed, and the refusal.
 *
 * Separate from `checkChargeWrite` only because `postPhoto` cannot use that
 * helper -- it has three ways to say no that a boolean gate cannot tell apart,
 * so it reads the row itself and charges in the same batch. The rule about what
 * a spent budget means lives here either way.
 */
function budgetFor(env: Env, device: string, action: keyof typeof WRITE_LIMITS, required: Gate) {
  const bucket = new Date().toISOString().slice(0, 13); // YYYY-MM-DDTHH
  const limit = WRITE_LIMITS[action];
  const budget = 'device_id = ? AND action = ? AND bucket = ?';

  return {
    charge: env.DB
      .prepare(
        `INSERT INTO write_budget (device_id, action, bucket, n)
         SELECT ?, ?, ?, 1 WHERE ${required.sql}
         ON CONFLICT (device_id, action, bucket) DO UPDATE SET n = n + 1
         RETURNING n`,
      )
      .bind(device, action, bucket, ...required.binds),

    // COALESCE because the charge inserts nothing when `required` fails: no row
    // means the write is gated out anyway, and 1 keeps this readable.
    gate: {
      sql: `${required.sql} AND COALESCE((SELECT n FROM write_budget WHERE ${budget}), 1) <= ?`,
      binds: [...required.binds, device, action, bucket, limit],
    } satisfies Gate,

    refuseIfSpent(charged: D1Result): void {
      const n = (charged.results?.[0] as { n: number } | undefined)?.n ?? 1;
      if (n > limit) throw new HttpError(429, `Too many ${action} writes this hour. Try again later.`);
    },
  };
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

// No province shares a code with a US state, so a bare code names one region.
const PROVINCES = new Set(['AB', 'BC', 'MB', 'NB', 'NL', 'NS', 'NT', 'NU', 'ON', 'PE', 'QC', 'SK', 'YT']);
const countryOf = (code: string): string => (PROVINCES.has(code.toUpperCase()) ? 'CA' : 'US');

/**
 * Turn what somebody typed into an FTS5 MATCH expression, or null.
 *
 * Nothing typed into a search box can go to MATCH as it stands. `"`, `*`, `(`,
 * `:`, `^` and the bare words AND, OR and NOT are all FTS5 query syntax, so
 * "Smith-Jones" would ask for Smith but NOT Jones, and a lone `"` is a syntax
 * error -- which is to say a 500 from a search box, the kind of thing a user
 * finds before a test does. So the input is tokenised rather than escaped:
 * letters and digits are kept and everything else is a separator, which is
 * exactly what the unicode61 tokenizer did to the names when it indexed them.
 *
 * Each token becomes a quoted prefix term. The quotes are what stop AND and OR
 * being read as operators; the trailing `*` is why "mem par" finds Memorial
 * Park. Juxtaposed terms are ANDed by FTS5, so every word has to match
 * something, which means a second word narrows a search rather than widening
 * it -- and unlike the `LIKE '%memorial park%'` this replaced, the words no
 * longer have to be in that order or next to each other.
 *
 * The one behaviour a user could notice: this matches the START of a word,
 * where `LIKE '%ark%'` also matched the middle of "Park". Substring search
 * cannot use an index at all, which is the problem being fixed, and word
 * prefixes are what people type.
 *
 * Null when nothing is left to search for: "???" is not a query for
 * everything. Eight tokens is more than a rink name needs and keeps a pasted
 * paragraph from becoming a 400-term MATCH.
 *
 * Exported for api/test/rinks.test.ts, which is the only reason it is not
 * private: the endpoint cannot show what it sent.
 */
export function matchQuery(typed: string): string | null {
  const tokens = typed.toLowerCase().match(/[\p{L}\p{N}]+/gu);
  if (!tokens) return null;
  return tokens
    .slice(0, 8)
    .map((token) => `"${token}"*`)
    .join(' ');
}

async function listRinks(url: URL, env: Env): Promise<Response> {
  const params = url.searchParams;
  const limit = Math.min(Number(params.get('limit') ?? DEFAULT_LIMIT) || DEFAULT_LIMIT, MAX_LIMIT);

  const where: string[] = [];
  const binds: unknown[] = [];

  const region = params.get('region');
  if (region) {
    const [country, code] = region.includes('-') ? region.split('-') : [countryOf(region), region];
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

  // What `q=` compiles to depends on which of the two queries below runs, so it
  // is only turned into a MATCH expression here and spent further down.
  const q = params.get('q')?.trim();
  const match = q ? matchQuery(q) : null;
  // Typed something, but nothing that can be searched for. The old LIKE form
  // answered this with an empty list after reading the whole table; this
  // answers it without asking D1 anything.
  if (q && match === null) return json({ count: 0, rinks: [] });

  const near = params.get('near');
  let origin: { lat: number; lon: number } | null = null;
  let radius = Number(params.get('radius') ?? 50) || 50;
  let box: number[] = [];

  if (near) {
    // Both halves must actually be there. `Number('')` is 0, not NaN, so a
    // truncated coordinate -- "44.9," from a client that lost its longitude --
    // used to pass this check as (44.9, 0) and quietly return rinks near the
    // Gulf of Guinea instead of saying no.
    const parts = near.split(',');
    const [latRaw, lonRaw] = parts;
    if (parts.length !== 2 || !latRaw?.trim() || !lonRaw?.trim()) {
      throw new HttpError(400, 'near must be "lat,lon"');
    }
    const lat = Number(latRaw);
    const lon = Number(lonRaw);
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
      throw new HttpError(400, 'near must be "lat,lon"');
    }
    origin = { lat, lon };
    radius = Math.min(Math.max(radius, 1), 500);
    // A bounding box in degrees, generous on purpose: it is only here to get the
    // index involved, and the exact distance below does the real filtering.
    const dLat = radius / 69;
    const dLon = radius / Math.max(Math.cos((lat * Math.PI) / 180) * 69, 1);
    box = [lat - dLat, lat + dLat, lon - dLon, lon + dLon];
  }

  let rinks: Rink[];

  if (origin) {
    // `q=` stays a substring scan in THIS branch, on purpose. The bounding box
    // has already cut the candidates to the tens -- 21 rows read for a 50-mile
    // box on production -- and at that size a scan is free: measured on 20,319
    // rinks, the box alone is 0.57 ms and the box with the LIKE 0.59 ms.
    //
    // The FTS index would make it worse, not better. SQLite drives the join
    // from whichever side looks cheaper, and a MATCH looks very cheap, so it
    // reads every match in the country and then throws away everything outside
    // the box: 69.93 ms for a term matching 13,806 rinks, against 0.59. Forcing
    // it the other way needs an integer key on `rink` joining the index's
    // rowid, which is a column and an invariant to keep for a path that is
    // already fast.
    //
    // So the same `q=` is a shade more forgiving with `near=` than without it:
    // it matches inside a word too. Inside a 50-mile box we can afford to be.
    if (q) {
      where.push('(name LIKE ? OR city LIKE ?)');
      binds.push(`%${q}%`, `%${q}%`);
    }

    // The distance is computed, filtered, ordered and cut down to `limit` in
    // SQL. It used to be done in JS: select every row in the bounding box, parse
    // every doc, then sort and throw almost all of it away. That is fine at 401
    // rinks and ruinous later. Measured against a 20,050-row table, one request
    // at the maximum 500-mile radius shipped 11,995 rows and 12.2 MB of JSON
    // into the Worker to return 50 of them — and 12 MB of JSON parsed into
    // objects is a real risk of hitting the 128 MB memory ceiling, not just
    // slow. The same request now ships 50 rows and 0.05 MB.
    //
    // D1 has the trig to do it. This is the haversine that used to live here as
    // `distanceMiles`, with the same earth radius, checked against it on a
    // 20,050-row table across every filter combination before that function was
    // deleted: identical ids, in the same order, to the two decimals reported.
    // The app has its own copy for sorting the bundled dataset offline; this is
    // the only distance the API needs, so there is no second one to drift.
    const distance = `2 * 3958.8 * asin(sqrt(
      pow(sin((radians(lat) - radians(?)) / 2), 2) +
      cos(radians(?)) * cos(radians(lat)) *
      pow(sin((radians(lon) - radians(?)) / 2), 2)
    ))`;
    // An alias cannot be used in WHERE, so the filter goes outside the subquery
    // rather than writing the expression twice.
    const sql =
      `SELECT doc, distance_mi FROM (SELECT doc, ${distance} AS distance_mi FROM rink` +
      ` WHERE ${[...where, 'lat BETWEEN ? AND ? AND lon BETWEEN ? AND ?'].join(' AND ')})` +
      ' WHERE distance_mi <= ? ORDER BY distance_mi LIMIT ?';

    const { results } = await env.DB.prepare(sql)
      .bind(origin.lat, origin.lat, origin.lon, ...binds, ...box, radius, limit)
      .all<{ doc: string; distance_mi: number }>();

    rinks = (results ?? []).map((r) => ({
      ...(JSON.parse(r.doc) as Rink),
      distance_mi: Number(r.distance_mi.toFixed(2)),
    }));
  } else if (match) {
    // ORDER BY f.rowid, not r.name, and the two are the same thing: the seed
    // builds rink_fts in name order and FTS5 hands out rowids in insert order,
    // so walking the matches by rowid walks them by name and the query stops at
    // LIMIT. Ordering by name instead is a correct query that sorts every match
    // into a temp B-tree first -- 94.91 ms against 0.51 ms at 20,319 rinks for
    // a term matching 13,806 of them, which is the same temp B-tree migration
    // 0005 took out of the listings.
    //
    // `where` is left unqualified because only `rink` has those columns. It
    // must stay that way: `name` and `city` exist in both tables, so a filter
    // on either would have to say which one it means.
    const sql =
      'SELECT rink.doc FROM rink_fts f JOIN rink ON rink.id = f.rink_id' +
      ` WHERE f.rink_fts MATCH ?${where.length ? ` AND ${where.join(' AND ')}` : ''}` +
      ' ORDER BY f.rowid LIMIT ?';
    const { results } = await env.DB.prepare(sql)
      .bind(match, ...binds, limit)
      .all<{ doc: string }>();
    rinks = (results ?? []).map((r) => JSON.parse(r.doc) as Rink);
  } else {
    const sql =
      `SELECT doc FROM rink${where.length ? ` WHERE ${where.join(' AND ')}` : ''}` +
      ' ORDER BY name LIMIT ?';
    const { results } = await env.DB.prepare(sql).bind(...binds, limit).all<{ doc: string }>();
    rinks = (results ?? []).map((r) => JSON.parse(r.doc) as Rink);
  }

  return json({ count: rinks.length, rinks });
}

/**
 * All three reads go in one batch rather than fetching the rink first and then
 * its reports. This is the app's hottest endpoint -- every detail screen -- and
 * a D1 round trip from the Worker measured ~40 ms, so the second trip cost more
 * than the queries did.
 *
 * Asking for reports before knowing the rink exists is not wasted work: both
 * are indexed lookups that return nothing for an id that is not there, and the
 * 404 is decided from the first result either way.
 */
async function getRink(id: string, env: Env): Promise<Response> {
  const [rink, reports, rating] = await env.DB.batch<Record<string, unknown>>([
    env.DB.prepare('SELECT doc FROM rink WHERE id = ?').bind(id),
    env.DB.prepare(
      `SELECT id, ice, crowd, cleared, note, photo_url, created_at
         FROM condition_report WHERE rink_id = ? AND hidden = 0
        ORDER BY created_at DESC LIMIT 10`,
    ).bind(id),
    env.DB.prepare(
      'SELECT COUNT(*) AS n, ROUND(AVG(stars), 2) AS avg FROM rating WHERE rink_id = ?',
    ).bind(id),
  ]);

  const doc = (rink.results?.[0] as { doc?: string } | undefined)?.doc;
  if (!doc) throw new HttpError(404, 'No such rink');

  const summary = (rating.results?.[0] ?? {}) as { n?: number; avg?: number | null };

  return json({
    rink: JSON.parse(doc),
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

  // Record the flag and hide the report in the same batch as the check and the
  // charge. The two statements below were already one batch, for a reason that
  // still holds: two flags arriving together could both read a tally of 1 and
  // leave an offensive report visible at the threshold, and a batch is one
  // transaction, so the count in the second always includes the first.
  await checkChargeWrite(
    env,
    device,
    'flag',
    present('condition_report WHERE id = ?', reportId),
    'No such report',
    (gate) => [
      env.DB
        .prepare(
          `INSERT INTO flag (report_id, device_id, reason)
           SELECT ?, ?, ? WHERE ${gate.sql}
           ON CONFLICT (report_id, device_id) DO UPDATE SET reason = excluded.reason`,
        )
        .bind(reportId, device, reason, ...gate.binds),
      // Gated too: a flag we refused must not be the one that hides a report.
      env.DB
        .prepare(
          `UPDATE condition_report SET hidden = 1
            WHERE id = ? AND (SELECT COUNT(*) FROM flag WHERE report_id = ?) >= ? AND ${gate.sql}`,
        )
        .bind(reportId, reportId, FLAG_THRESHOLD, ...gate.binds),
    ],
  );

  return json({ ok: true, message: 'Thanks — we’ll look at it.' });
}

async function postCondition(id: string, request: Request, env: Env): Promise<Response> {
  const device = deviceId(request);
  const body = await readJson<Record<string, unknown>>(request);

  // Validate before touching D1: a malformed body is rejected without paying a
  // round trip. Order matters when both are wrong -- a bad field against a rink
  // that does not exist now answers 400 rather than 404, which is the more
  // useful of the two, since the body is wrong whichever rink it names.
  const ice = oneOf(body.ice, ICE, 'ice', true)!;
  const crowd = oneOf(body.crowd, CROWD, 'crowd');
  const note = str(body.note, 'note');
  const cleared = body.cleared === undefined || body.cleared === null ? null : body.cleared ? 1 : 0;

  const reportId = crypto.randomUUID();

  await checkChargeWrite(
    env,
    device,
    'condition',
    present('rink WHERE id = ?', id),
    'No such rink',
    (gate) => [
      env.DB
        .prepare(
          `INSERT INTO condition_report (id, rink_id, device_id, ice, crowd, cleared, note)
           SELECT ?, ?, ?, ?, ?, ?, ? WHERE ${gate.sql}`,
        )
        .bind(reportId, id, device, ice, crowd, cleared, note, ...gate.binds),
    ],
  );

  return json({ ok: true, id: reportId }, { status: 201 });
}

async function putRating(id: string, request: Request, env: Env): Promise<Response> {
  const device = deviceId(request);
  const body = await readJson<Record<string, unknown>>(request);

  // Validated before the lookup, for the reason given in postCondition.
  const stars = Number(body.stars);
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
    throw new HttpError(400, 'stars must be a whole number from 1 to 5');
  }
  const review = str(body.review, 'review');

  await checkChargeWrite(
    env,
    device,
    'rating',
    present('rink WHERE id = ?', id),
    'No such rink',
    (gate) => [
      env.DB
        .prepare(
          `INSERT INTO rating (rink_id, device_id, stars, review)
           SELECT ?, ?, ?, ? WHERE ${gate.sql}
           ON CONFLICT (rink_id, device_id) DO UPDATE SET stars = excluded.stars, review = excluded.review`,
        )
        .bind(id, device, stars, review, ...gate.binds),
    ],
  );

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

  // No grant, no submission. The client shows the terms and sends back the
  // version it showed; anything else means we would be holding content we have
  // no right to publish.
  const terms = str(body.terms_version, 'terms_version', { max: 8, required: true });
  if (terms !== TERMS_VERSION) {
    throw new HttpError(
      409,
      `Those contributor terms are out of date. This app needs version ${TERMS_VERSION} — update it and try again.`,
    );
  }

  const id = crypto.randomUUID();

  // A new rink names nothing that has to exist yet -- that is the point of it --
  // so only a correction has something to check.
  await checkChargeWrite(
    env,
    device,
    'submission',
    kind === 'edit' && rinkId ? present('rink WHERE id = ?', rinkId) : ANYTHING,
    'No such rink to correct',
    (gate) => [
      env.DB
        .prepare(
          `INSERT INTO submission (id, kind, rink_id, payload, device_id, note, terms_version)
           SELECT ?, ?, ?, ?, ?, ?, ? WHERE ${gate.sql}`,
        )
        .bind(id, kind, rinkId, payload, device, note, terms, ...gate.binds),
    ],
  );

  // Nothing goes live from here. Say so, so the app can say so too.
  // When it does go live it is marked as contributed, not passed off as a
  // parks department's word — see data/CONTRIBUTOR-TERMS.md.
  return json(
    { ok: true, id, status: 'pending', message: 'Thanks — a person reviews every submission before it reaches the map.' },
    { status: 201 },
  );
}

/**
 * Does this request's `If-None-Match` cover the dataset we are holding?
 *
 * This used to be `header === tag`, and that was wrong in a way nothing here
 * could see. Cloudflare rewrites a strong ETag to a weak one — `W/"..."` —
 * whenever it compresses the response, which is every real request, because
 * every real client asks for gzip. So the tag a client is handed is not the tag
 * we sent, and a client doing the obvious thing (keep the ETag header, send it
 * back) never matched. The only client that ever got a 304 was one that rebuilt
 * the tag from the `etag` field inside the JSON body. Ours does. Nobody else's
 * would, and this endpoint exists for other people's clients.
 *
 * Measured against production before the fix, each with `accept-encoding: gzip`:
 *
 *   "<etag>"                 304
 *   W/"<etag>"               200, 80 KB   <- the header Cloudflare had just sent
 *   *                        200, 80 KB   <- RFC 9110 says this must match
 *   "other", "<etag>"        200, 80 KB   <- a list match must match too
 *
 * Stripping `W/` is not leniency: RFC 9110 §13.1.2 specifies the weak
 * comparison function for `If-None-Match`, so a weak tag is the correct thing
 * to accept. An unquoted tag stays a miss — that one really is malformed.
 */
function etagMatches(header: string | null, tag: string): boolean {
  if (!header) return false;
  const value = header.trim();
  if (value === '*') return true;
  return value.split(',').some((candidate) => candidate.trim().replace(/^W\//, '') === tag);
}

/**
 * Is the copy the client already has at least as new as ours?
 *
 * `If-Modified-Since` is the right question for this resource and the etag is
 * not. An etag answers "is yours identical to mine"; a mismatch means download,
 * whichever way round the two copies are. But production is seeded by
 * `npm run release` while the hourly builder only commits, so our snapshot is
 * routinely OLDER than the one in the app's build -- for days at a time -- and
 * on an etag mismatch the app downloaded the whole thing, unpacked it,
 * discovered it was stale by the `generated` stamp, and threw it away. Every
 * six hours, per phone, for nothing.
 *
 * HTTP-date has one-second resolution, so our stamp is floored before the
 * comparison. The cost of that is one missed update if two snapshots are ever
 * built inside the same second, which takes a release in the same second as
 * another release; the builder runs hourly and releases are a command somebody
 * types.
 */
function notNewerThan(header: string | null): boolean {
  if (!header) return false;
  const theirs = Date.parse(header);
  if (Number.isNaN(theirs)) return false;
  const ours = Date.parse(snapshot.generated);
  if (Number.isNaN(ours)) return false;
  return Math.floor(ours / 1000) * 1000 <= theirs;
}

/**
 * The whole dataset, streamed from R2.
 *
 * Both conditional forms are answered from the meta compiled into the Worker,
 * without touching R2 at all -- which is most requests, since the dataset
 * changes a few times a day at most. Over the wire the body is about 80 KB
 * gzipped against 552 KB plain, so a 304 saves a client its data and saves us
 * an R2 read.
 *
 * `If-None-Match` wins when both are sent, because RFC 9110 13.1.3 says a
 * recipient must ignore `If-Modified-Since` in that case. Our own client
 * therefore sends only `If-Modified-Since`: see app/src/lib/api.ts.
 *
 * `?format=packed` serves the same dataset in the app's packing. Plain is the
 * default and stays the documented one, so an existing reader of the open
 * dataset -- including an older build of our own app -- sees no change.
 *
 * An unknown `format` is a 400 rather than a quiet fall back to plain. A client
 * that asked for a format it cannot get should be told so: it would otherwise
 * parse plain rinks as packed rows and fail somewhere much further along.
 *
 * The two forms carry DIFFERENT etags, suffixed, even though they are the same
 * dataset and the snapshot's own `etag` field is identical in both. An etag
 * identifies a representation, not a dataset, and two different bodies under
 * one tag is how a client ends up with the wrong one -- an intermediary that
 * ignores the query string, or a client that reuses a tag across formats, would
 * get a 304 and keep what it had. Our own client sends neither tag back, since
 * it asks with `If-Modified-Since`.
 */
async function getSnapshot(request: Request, url: URL, env: Env): Promise<Response> {
  const format = url.searchParams.get('format') ?? 'plain';
  if (format !== 'plain' && format !== 'packed') {
    throw new HttpError(400, 'format must be plain or packed');
  }
  const packed = format === 'packed';
  const tag = packed ? `"${snapshot.etag}-packed"` : `"${snapshot.etag}"`;
  // Repeat on the 304 the caching headers a 200 would have carried, as a 304
  // should, so an intermediary's stored response stays usable.
  const caching: Record<string, string> = {
    etag: tag,
    'last-modified': new Date(snapshot.generated).toUTCString(),
    'cache-control': 'public, max-age=3600',
  };

  const inm = request.headers.get('If-None-Match');
  const fresh = inm !== null ? etagMatches(inm, tag) : notNewerThan(request.headers.get('If-Modified-Since'));
  if (fresh) return new Response(null, { status: 304, headers: caching });

  const key = packed ? SNAPSHOT_PACKED_KEY : SNAPSHOT_KEY;
  const object = await env.DATA.get(key);
  if (!object) {
    // The Worker deployed but the dataset was not uploaded. Say which object,
    // because the fix is one command and the alternative is a puzzling empty
    // body -- and because only one of the two can be missing, which is exactly
    // what a deploy that predates the packed form looks like.
    console.error(`snapshot object ${key} missing from R2`);
    throw new HttpError(503, 'The dataset is not published yet. Try again shortly.');
  }

  return new Response(object.body, {
    headers: { 'content-type': 'application/json; charset=utf-8', ...caching },
  });
}

// ---------------------------------------------------------------- entry

/**
 * Attach a photo to a condition report you just posted.
 *
 * Two steps rather than one multipart write: the report lands first and is
 * useful on its own, so a photo that fails to upload at a cold rink costs the
 * picture rather than the whole report.
 *
 * The body is raw JPEG bytes. Only the device that wrote the report may attach
 * to it, and only once.
 */
async function postPhoto(reportId: string, request: Request, env: Env): Promise<Response> {
  const device = deviceId(request);

  // The bytes are checked before D1 is asked anything, which is the order the
  // JSON handlers use: a body that could never be accepted is rejected without
  // a round trip, and a bad body against a report that does not exist answers
  // 415 rather than 404 -- the more useful of the two, since the photo is wrong
  // whichever report it names. It also means the charge below cannot be spent
  // on a request that was never going to be stored.
  const bytes = new Uint8Array(await request.arrayBuffer());
  if (bytes.byteLength === 0) throw new HttpError(400, 'Empty body');
  if (bytes.byteLength > PHOTO_MAX_BYTES) throw new HttpError(413, 'That photo is too big');

  // Trust the bytes, not the content-type header. JPEG only: the app always
  // sends JPEG, and one accepted format means one thing to validate.
  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (!isJpeg) throw new HttpError(415, 'Photos must be JPEG');

  // Two round trips rather than one, because the upload has to happen between
  // them: writing `photo_url` before the object is in the bucket would leave a
  // report pointing at a photo that is not there if the upload failed, and
  // nothing sweeps that up -- the nightly sweep deletes objects no report
  // claims, not claims with no object.
  //
  // The row and the charge do share a batch. `checkChargeWrite` would not do
  // here: this endpoint has three ways to say no -- no such report, not yours,
  // already has one -- and a gate that is simply false cannot say which, so the
  // row is read in the same breath and the gate repeats the eligibility.
  const eligible = present(
    'condition_report WHERE id = ? AND device_id = ? AND photo_url IS NULL',
    reportId,
    device,
  );
  const { charge, refuseIfSpent } = budgetFor(env, device, 'photo', eligible);

  const [found, charged] = await env.DB.batch([
    env.DB.prepare('SELECT device_id, photo_url FROM condition_report WHERE id = ?').bind(reportId),
    charge,
  ]);

  const report = found.results?.[0] as { device_id: string; photo_url: string | null } | undefined;
  if (!report) throw new HttpError(404, 'No such report');
  if (report.device_id !== device) throw new HttpError(403, 'That is not your report');
  if (report.photo_url) throw new HttpError(409, 'That report already has a photo');
  refuseIfSpent(charged);

  const key = crypto.randomUUID().split('-').join('');
  await env.PHOTOS.put(key, bytes, {
    httpMetadata: { contentType: 'image/jpeg' },
    customMetadata: { reportId, device },
  });

  const path = `/v1/photos/${key}`;
  // `AND photo_url IS NULL` so two uploads racing cannot both win: the loser
  // changes nothing and is told so, and the nightly sweep collects the object
  // it had already put in the bucket.
  const stored = await env.DB
    .prepare('UPDATE condition_report SET photo_url = ? WHERE id = ? AND photo_url IS NULL')
    .bind(path, reportId)
    .run();
  if (!stored.meta.changes) throw new HttpError(409, 'That report already has a photo');

  return json({ ok: true, photo_url: path }, { status: 201 });
}

/**
 * Serve a curated rink photo.
 *
 * Deliberately a different path and a different bucket from `/v1/photos/`.
 * Those are skater photos: user content, served only while their report is
 * visible, and swept out of R2 as soon as no report points at one. A rink
 * photo is neither. It is editorial, licensed from a photographer who is
 * credited for it, and nothing in D1 refers to it -- so in the photos bucket
 * `sweepOrphanedPhotos` would have deleted every one of them on the next cron
 * run, correctly, by its own rule. Separate buckets is also the honest model:
 * one kind of photo is moderated, the other is attributed.
 *
 * Cached for a day. The dataset entry that names a photo changes long before
 * the bytes under a key ever do, and a rink that loses its photo loses it from
 * the dataset rather than from the bucket.
 */
async function getRinkPhoto(key: string, env: Env): Promise<Response> {
  const object = await env.DATA.get(`rink-photos/${key}`);
  if (!object) throw new HttpError(404, 'No such photo');

  return new Response(object.body, {
    headers: {
      'content-type': object.httpMetadata?.contentType ?? 'image/jpeg',
      'cache-control': 'public, max-age=86400',
      etag: object.httpEtag,
    },
  });
}


/**
 * Serve a photo, but only while its report is visible.
 *
 * This is why the bucket is not public. A public R2 URL would keep working
 * after the report was hidden by flags, which would make the moderation a lie.
 * The cache is deliberately short for the same reason: five minutes bounds how
 * long a hidden photo can still be served from a cache somewhere.
 */
async function getPhoto(key: string, env: Env): Promise<Response> {
  const row = await env.DB.prepare('SELECT hidden FROM condition_report WHERE photo_url = ?')
    .bind(`/v1/photos/${key}`)
    .first<{ hidden: number }>();

  // A hidden report is a 404, not a 403: we do not confirm what we are hiding.
  if (!row || row.hidden) throw new HttpError(404, 'No such photo');

  const object = await env.PHOTOS.get(key);
  if (!object) throw new HttpError(404, 'No such photo');

  return new Response(object.body, {
    headers: {
      'content-type': object.httpMetadata?.contentType ?? 'image/jpeg',
      'cache-control': 'public, max-age=300',
      etag: object.httpEtag,
    },
  });
}


/**
 * Photo keys that still belong to a report.
 *
 * A HIDDEN report keeps its photo. Hiding is reversible by a human reviewer,
 * and deleting the evidence would make the review pointless. Only a photo with
 * no row at all is an orphan, which is what a half-finished `postPhoto` leaves
 * behind: the R2 put lands and the D1 update does not.
 */
async function keptPhotoKeys(env: Env): Promise<Set<string>> {
  const { results } = await env.DB.prepare(
    'SELECT photo_url FROM condition_report WHERE photo_url IS NOT NULL',
  ).all<{ photo_url: string }>();
  return new Set((results ?? []).map((r) => r.photo_url.slice('/v1/photos/'.length)));
}

/**
 * Delete every photo in R2 that no report refers to.
 *
 * Every page of the bucket, not just the first. `list` caps a page at 1000
 * objects and says whether it truncated; this took one page and stopped, so
 * from the 1001st photo onward the rest of the bucket could never be swept and
 * R2 would have grown without a bound and without a complaint. There are no
 * photos yet, so the ceiling was ahead of us rather than behind.
 *
 * `pageSize` is here so a test can force the loop to go round more than once
 * without putting a thousand objects in a bucket; nothing else passes it.
 */
export async function sweepOrphanedPhotos(
  env: Env,
  { pageSize = 1000 }: { pageSize?: number } = {},
): Promise<number> {
  let cursor: string | undefined;
  // Read the reports only once, and only if there is anything to compare them
  // against: an empty bucket should not cost a query.
  let kept: Set<string> | null = null;
  let swept = 0;

  for (;;) {
    const page = await env.PHOTOS.list({ limit: pageSize, cursor });
    if (page.objects.length === 0) break;

    kept ??= await keptPhotoKeys(env);
    const orphans = page.objects.map((o) => o.key).filter((key) => !kept!.has(key));
    if (orphans.length) {
      // At most `pageSize` keys, which is R2's own cap on a bulk delete.
      await env.PHOTOS.delete(orphans);
      swept += orphans.length;
    }

    if (!page.truncated) break;
    cursor = page.cursor;
  }

  return swept;
}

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
    return json({
      ok: true,
      rinks: snapshot.count,
      etag: snapshot.etag,
      generated: snapshot.generated,
    });
  }
  if (path === '/v1/snapshot' && method === 'GET') return getSnapshot(request, url, env);
  if (path === '/v1/rinks' && method === 'GET') return listRinks(url, env);
  if (path === '/v1/submissions' && method === 'POST') return postSubmission(request, env);

  // Same family as `/` and `/v1/health`: a static JSON read. It answered a POST
  // with 404 while those two answered 405, which tells a client its endpoint is
  // wrong when really its method is.
  if (path === '/v1/contributor-terms') {
    if (!isRead) throw new HttpError(405, `${method} not allowed here`);
    return json({
      version: TERMS_VERSION,
      url: 'https://github.com/tspill29/openice/blob/main/data/CONTRIBUTOR-TERMS.md',
      summary:
        'You keep your copyright. You grant permission to publish what you send under CC BY 4.0, the same licence as the rest of the rink dataset. No name, no account, no email — only a random id for your phone.',
    });
  }


  // Serving a photo and attaching one. Keys and report ids are checked by shape
  // before they reach the database.
  if (path.startsWith('/v1/rink-photos/') && isRead) {
    const key = path.slice('/v1/rink-photos/'.length);
    if (RINK_PHOTO_KEY.test(key)) return getRinkPhoto(key, env);
  }

  if (path.startsWith('/v1/photos/') && isRead) {
    const key = path.slice('/v1/photos/'.length);
    if (PHOTO_KEY.test(key)) return getPhoto(key, env);
  }

  if (path.startsWith('/v1/conditions/') && path.endsWith('/photo') && method === 'POST') {
    const reportId = path.slice('/v1/conditions/'.length, -'/photo'.length);
    if (REPORT_ID.test(reportId)) return postPhoto(reportId, request, env);
  }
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

  /**
   * Nightly housekeeping: drop spent write budgets, and delete photos whose
   * report no longer exists. See `sweepOrphanedPhotos` for what counts as an
   * orphan and why a hidden report keeps its photo.
   */
  async scheduled(_event: ScheduledController, env: Env): Promise<void> {
    const cutoff = new Date(Date.now() - 48 * 3600 * 1000).toISOString().slice(0, 13);
    await env.DB.prepare('DELETE FROM write_budget WHERE bucket < ?').bind(cutoff).run();

    const swept = await sweepOrphanedPhotos(env);
    if (swept) console.log(`swept ${swept} orphaned photo(s)`);
  },
} satisfies ExportedHandler<Env>;
