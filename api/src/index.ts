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
import { APP_SITE_ASSOCIATION, ROBOTS, sharePage, sitemap } from './share';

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
  // A check-in is one row a day per rink, so the limit is really "how many
  // rinks could you plausibly visit in an hour" -- generous, because it costs
  // nothing and a day of outdoor rink-hopping is a real thing.
  checkin: 8,
  comment: 6,
  // A claim is read by a person before it means anything, so the number here is
  // about queue noise rather than abuse: two is enough to send a better-worded
  // one after the first.
  claim: 2,
  // The keeper's state, which moves when the rink does -- flooded tonight, open
  // in the morning, shut for a storm. Six is a busy day with a hose.
  keeper: 6,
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
/**
 * A UUID naming a piece of user content: a report, a review or a reply.
 *
 * One shape for all three is why migration 0009 gives a review a surrogate id
 * in UUID form rather than bare hex -- three kinds of content reach the same
 * flag endpoint, and one pattern is one thing to be right about.
 */
const CONTENT_ID = /^[0-9a-f-]{36}$/;

/**
 * What can be flagged, and which table it lives in.
 *
 * The table name is interpolated into SQL below. It is safe because it is never
 * input: the key comes from a literal in `route`, and anything else never gets
 * as far as a lookup here.
 *
 * `noun` is what a 404 calls the thing, so "No such reply" rather than the
 * table's name -- a reply is a `comment` row and nobody outside this file calls
 * it that.
 */
const FLAGGABLE = {
  report: { table: 'condition_report', noun: 'report' },
  review: { table: 'rating', noun: 'review' },
  comment: { table: 'comment', noun: 'reply' },
} as const;
type Flaggable = keyof typeof FLAGGABLE;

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
 *
 * `read` is for a write with something to say -- `RETURNING` on an upsert that
 * may have inserted or updated, where only the database knows which. It runs
 * after both refusals, so a handler can never read a row out of a batch that
 * should have been a 404 or a 429.
 */
async function checkChargeWrite(
  env: Env,
  device: string,
  action: keyof typeof WRITE_LIMITS,
  required: Gate,
  missing: string | { status: number; message: string },
  writes: (gate: Gate) => D1PreparedStatement[],
  read?: (results: D1Result[]) => void,
): Promise<void> {
  const { charge, gate, refuseIfSpent } = budgetFor(env, device, action, required);

  const [found, charged, ...written] = await env.DB.batch([
    env.DB.prepare(`SELECT (${required.sql}) AS ok`).bind(...required.binds),
    charge,
    ...writes(gate),
  ]);

  if (!(found.results?.[0] as { ok: number } | undefined)?.ok) {
    // A missing thing is a 404 for every caller but one. A keeper post is gated
    // on an approved claim rather than on a row existing, and "you are not the
    // keeper here" is not a statement about whether the rink is there.
    if (typeof missing === 'string') throw new HttpError(404, missing);
    throw new HttpError(missing.status, missing.message);
  }
  refuseIfSpent(charged);
  read?.(written);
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

/**
 * A trimmed string, or null, or a 400.
 *
 * `required` is checked AFTER trimming, and that is the whole of this function
 * worth reading. It used to be checked before: `"   "` passed the required
 * test, trimmed to empty, and came back null -- so every caller that wrote
 * `str(..., { required: true })!` and handed the result to a NOT NULL column
 * got a constraint violation and answered 500. `{"ice":"   "}` on
 * /v1/rinks/:id/conditions did exactly that, in shipped code, and
 * test/writes.test.ts now holds that door shut.
 */
function str(value: unknown, field: string, { max = MAX_NOTE, required = false } = {}): string | null {
  if (value === undefined || value === null || value === '') {
    if (required) throw new HttpError(400, `${field} is required`);
    return null;
  }
  if (typeof value !== 'string') throw new HttpError(400, `${field} must be a string`);
  const trimmed = value.trim();
  if (trimmed.length > max) throw new HttpError(400, `${field} must be ${max} characters or fewer`);
  if (!trimmed) {
    if (required) throw new HttpError(400, `${field} is required`);
    return null;
  }
  return trimmed;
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

/** How somebody says they are involved with a rink. See migration 0010. */
const ROLES = ['builder', 'keeper', 'volunteer', 'staff'] as const;

/**
 * The whole vocabulary a keeper has, and deliberately a short closed list: a
 * keeper post carries no free text, so there is nothing in it to moderate.
 * `flooding` is the one that is not about whether you can skate but about
 * whether you should be on it at all.
 */
const KEEPER_STATES = ['open', 'flooding', 'not_ready', 'closed', 'season_over'] as const;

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
/**
 * Reviews worth reading: the ones with words or a picture in them.
 *
 * A bare four stars with no text is a vote, and it is already counted in the
 * average. Listing it as a review would pad the page with rows that say
 * nothing. Hidden reviews are gone from both -- out of the list and out of the
 * average -- because an average that still includes content we took down is
 * moderation that did not happen.
 */
const REVIEWS_SQL = `
  SELECT id, stars, review, photo_url, created_at
    FROM rating
   WHERE rink_id = ? AND hidden = 0 AND (review IS NOT NULL OR photo_url IS NOT NULL)
   ORDER BY created_at DESC LIMIT ?`;

/**
 * Every visible reply on a rink, both kinds, in one statement.
 *
 * The obvious shape is to list the reports and reviews, then ask for the
 * replies to those ids -- which cannot be batched, because the ids are not
 * known until the first answer comes back, so it is a second round trip
 * (about 40 ms from the Worker) on the app's hottest endpoint. Asking the
 * database to work out the parents instead keeps it to one.
 *
 * The client attaches each reply to its parent by `target_id`. A reply whose
 * parent is hidden is not here, because the subqueries only match visible
 * parents -- hiding a report closes the conversation under it.
 */
const REPLIES_SQL = `
  SELECT id, target_kind, target_id, body, created_at
    FROM comment
   WHERE hidden = 0
     AND ( (target_kind = 'review'
            AND target_id IN (SELECT id FROM rating WHERE rink_id = ? AND hidden = 0))
        OR (target_kind = 'report'
            AND target_id IN (SELECT id FROM condition_report WHERE rink_id = ? AND hidden = 0)) )
   ORDER BY created_at LIMIT 200`;

/** The start of the seven-day window the check-in tally counts over. */
function weekAgo(): string {
  return new Date(Date.now() - 6 * 86400000).toISOString().slice(0, 10);
}

async function getRink(id: string, env: Env): Promise<Response> {
  const [rink, reports, rating, reviews, replies, checkins, keeper, kept] =
    await env.DB.batch<Record<string, unknown>>([
    env.DB.prepare('SELECT doc FROM rink WHERE id = ?').bind(id),
    // `from_keeper` is a join, not a column: a report carries a device id and
    // the app must never see one, so the comparison happens here and what goes
    // out is a boolean. It is the whole mechanism by which a keeper's words
    // arrive with authority -- the post itself has no text (migration 0010), so
    // anything a keeper writes goes through the content machinery that is
    // already flaggable, already moderated, already allowed a photo.
    env.DB.prepare(
      `SELECT c.id, c.ice, c.crowd, c.cleared, c.note, c.photo_url, c.created_at,
              EXISTS (SELECT 1 FROM rink_claim k
                       WHERE k.rink_id = c.rink_id AND k.device_id = c.device_id
                         AND k.status = 'approved') AS from_keeper
         FROM condition_report c WHERE c.rink_id = ? AND c.hidden = 0
        ORDER BY c.created_at DESC LIMIT 10`,
    ).bind(id),
    env.DB.prepare(
      'SELECT COUNT(*) AS n, ROUND(AVG(stars), 2) AS avg FROM rating WHERE rink_id = ? AND hidden = 0',
    ).bind(id),
    env.DB.prepare(REVIEWS_SQL).bind(id, 10),
    env.DB.prepare(REPLIES_SQL).bind(id, id),
    // Counted over a UTC window rather than the rink's own, deliberately: this
    // is "how busy has it been lately", and which side of midnight a skate fell
    // on does not change the answer to that. The per-day KEY is the client's,
    // which is the part that has to match what somebody thinks they did.
    env.DB
      .prepare(
        `SELECT COUNT(*) AS n, COALESCE(SUM(skated = 1), 0) AS skated
           FROM checkin WHERE rink_id = ? AND day >= ?`,
      )
      .bind(id, weekAgo()),
    // The keeper's word, and whether there is a keeper at all. Two statements
    // because they answer different questions: a rink can be looked after by
    // somebody who has not posted this season, and that is still worth saying.
    env.DB
      .prepare('SELECT state, created_at FROM keeper_post WHERE rink_id = ? ORDER BY created_at DESC LIMIT 1')
      .bind(id),
    env.DB
      .prepare("SELECT COUNT(*) AS n FROM rink_claim WHERE rink_id = ? AND status = 'approved'")
      .bind(id),
  ]);

  const doc = (rink.results?.[0] as { doc?: string } | undefined)?.doc;
  if (!doc) throw new HttpError(404, 'No such rink');

  const summary = (rating.results?.[0] ?? {}) as { n?: number; avg?: number | null };
  const week = (checkins.results?.[0] ?? {}) as { n?: number; skated?: number };

  return json({
    rink: JSON.parse(doc),
    conditions: reports.results ?? [],
    rating: { count: summary.n ?? 0, average: summary.avg ?? null },
    reviews: reviews.results ?? [],
    replies: replies.results ?? [],
    checkins: { week: week.n ?? 0, skated: week.skated ?? 0 },
    keeper: keeperBlock(keeper, kept),
  });
}

/**
 * What the rink page says about the person who looks after the rink.
 *
 * `kept` without a `state` is the normal case for most of a year: somebody is
 * approved here and has not needed to say anything since the season ended. The
 * app shows that as a badge and not as a status, which is why the two are
 * separate fields rather than one nullable one.
 *
 * No staleness judgement is made here. How old a keeper's word has to be before
 * it stops being today's news is a presentation question -- it depends on what
 * else the screen is showing next to it -- and the client has the timestamp.
 */
function keeperBlock(keeper: D1Result, kept: D1Result) {
  const post = keeper.results?.[0] as { state?: string; created_at?: string } | undefined;
  const approved = (kept.results?.[0] as { n?: number } | undefined)?.n ?? 0;
  return {
    kept: approved > 0,
    state: post?.state ?? null,
    state_at: post?.created_at ?? null,
  };
}

/**
 * Reviews for one rink, newest first, with their replies.
 *
 * `getRink` carries the first ten; this is the "see all" behind them, and it is
 * two statements in one batch because here the reply query can be told the rink
 * directly instead of guessing at parents.
 */
async function listReviews(id: string, url: URL, env: Env): Promise<Response> {
  const limit = Math.min(Number(url.searchParams.get('limit') ?? 25) || 25, 100);
  const [reviews, replies] = await env.DB.batch<Record<string, unknown>>([
    env.DB.prepare(REVIEWS_SQL).bind(id, limit),
    env.DB.prepare(REPLIES_SQL).bind(id, id),
  ]);
  return json({ reviews: reviews.results ?? [], replies: replies.results ?? [] });
}

/**
 * How many people checked in at each rink lately, for the popularity sort.
 *
 * Counts only, no rinks: the client already has every rink in its bundle, so
 * sending them again to carry a number would be the dataset twice. Rinks with
 * no check-ins are absent rather than zero, which is most of them.
 */
async function listCheckins(url: URL, env: Env): Promise<Response> {
  const days = Math.min(Math.max(Number(url.searchParams.get('days') ?? 7) || 7, 1), 30);
  const since = new Date(Date.now() - (days - 1) * 86400000).toISOString().slice(0, 10);
  const { results } = await env.DB
    .prepare(
      `SELECT rink_id, COUNT(*) AS n FROM checkin
        WHERE day >= ? GROUP BY rink_id ORDER BY n DESC LIMIT 500`,
    )
    .bind(since)
    .all<{ rink_id: string; n: number }>();

  const counts: Record<string, number> = {};
  for (const row of results ?? []) counts[row.rink_id] = row.n;
  return json({ since, days, counts });
}

async function listConditions(id: string, url: URL, env: Env): Promise<Response> {
  const limit = Math.min(Number(url.searchParams.get('limit') ?? 25) || 25, 100);
  const { results } = await env.DB.prepare(
    // Same shape as `getRink`'s, `from_keeper` included: this is the "see all"
    // behind the first ten, and a badge that appeared on a report in one list
    // and not the other would read as a bug in the badge.
    `SELECT c.id, c.ice, c.crowd, c.cleared, c.note, c.photo_url, c.created_at,
            EXISTS (SELECT 1 FROM rink_claim k
                     WHERE k.rink_id = c.rink_id AND k.device_id = c.device_id
                       AND k.status = 'approved') AS from_keeper
       FROM condition_report c WHERE c.rink_id = ? AND c.hidden = 0
      ORDER BY c.created_at DESC LIMIT ?`,
  )
    .bind(id, limit)
    .all();
  return json({ conditions: results ?? [] });
}

/**
 * Report a piece of user content as abusive or wrong (guideline 1.2). One flag
 * per device; at FLAG_THRESHOLD it is hidden from everyone until a human clears
 * it. We never tell the flagger how many others agreed — that is an invitation
 * to brigade.
 *
 * One handler over three kinds, reached from three paths. Three handlers would
 * be three copies of the hide gate, which is the rule in this file it would be
 * worst to get subtly different in one place: see migration 0009 for why `flag`
 * stopped naming a single table.
 */
async function flagContent(kind: Flaggable, id: string, request: Request, env: Env): Promise<Response> {
  const { table, noun } = FLAGGABLE[kind];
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
    present(`${table} WHERE id = ?`, id),
    `No such ${noun}`,
    (gate) => [
      env.DB
        .prepare(
          `INSERT INTO flag (target_kind, target_id, device_id, reason)
           SELECT ?, ?, ?, ? WHERE ${gate.sql}
           ON CONFLICT (target_kind, target_id, device_id) DO UPDATE SET reason = excluded.reason`,
        )
        .bind(kind, id, device, reason, ...gate.binds),
      // Gated too: a flag we refused must not be the one that hides anything.
      env.DB
        .prepare(
          `UPDATE ${table} SET hidden = 1
            WHERE id = ?
              AND (SELECT COUNT(*) FROM flag WHERE target_kind = ? AND target_id = ?) >= ?
              AND ${gate.sql}`,
        )
        .bind(id, kind, id, FLAG_THRESHOLD, ...gate.binds),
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

  // A new review gets an id; an edited one keeps the one it has, which is what
  // the absence of `id` from the DO UPDATE list means. Replies hang off that id,
  // so reassigning it would orphan every reply to a review somebody rewrote.
  //
  // `hidden` is not in the list either, and that is the load-bearing omission:
  // editing your own review must not be a way to unhide it after flags took it
  // down. Only a person clears that.
  const fresh = crypto.randomUUID();
  let reviewId = fresh;

  await checkChargeWrite(
    env,
    device,
    'rating',
    present('rink WHERE id = ?', id),
    'No such rink',
    (gate) => [
      env.DB
        .prepare(
          `INSERT INTO rating (id, rink_id, device_id, stars, review)
           SELECT ?, ?, ?, ?, ? WHERE ${gate.sql}
           ON CONFLICT (rink_id, device_id) DO UPDATE SET stars = excluded.stars, review = excluded.review
           RETURNING id`,
        )
        .bind(fresh, id, device, stars, review, ...gate.binds),
    ],
    (results) => {
      reviewId = (results[0]?.results?.[0] as { id?: string } | undefined)?.id ?? fresh;
    },
  );

  // The id is in the response so the client can attach a photo to the review it
  // just wrote without having to ask which one is its own.
  return json({ ok: true, id: reviewId });
}

/**
 * "I was here." A tally, not a report.
 *
 * One row per device per rink per day, which the primary key enforces, so a
 * second tap the same day is an upsert and not a second skater. There is no
 * text in a check-in on purpose -- see migration 0009.
 *
 * `day` comes from the client because only the client knows what day it is
 * where the rink is. A 9 pm skate in Calgary is the 4th there and the 5th in
 * UTC, and the whole point of the daily key is that it matches the day somebody
 * thinks they skated on.
 */
async function postCheckin(id: string, request: Request, env: Env): Promise<Response> {
  const device = deviceId(request);
  const body = await readJson<Record<string, unknown>>(request);

  const day = str(body.day, 'day', { max: 10, required: true })!;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) throw new HttpError(400, 'day must be YYYY-MM-DD');
  // A client whose clock is wrong is a client, not an attacker, but a check-in
  // dated 2031 would sit in every "this week" count forever. One day either
  // side of ours covers every real timezone.
  const today = new Date();
  const edge = (offset: number) => new Date(today.getTime() + offset * 86400000).toISOString().slice(0, 10);
  if (day > edge(1) || day < edge(-1)) throw new HttpError(400, 'day must be today');

  const skated = body.skated === undefined || body.skated === null ? null : body.skated ? 1 : 0;

  await checkChargeWrite(
    env,
    device,
    'checkin',
    present('rink WHERE id = ?', id),
    'No such rink',
    (gate) => [
      env.DB
        .prepare(
          `INSERT INTO checkin (rink_id, device_id, day, skated)
           SELECT ?, ?, ?, ? WHERE ${gate.sql}
           ON CONFLICT (rink_id, device_id, day) DO UPDATE SET skated = excluded.skated`,
        )
        .bind(id, device, day, skated, ...gate.binds),
    ],
  );

  return json({ ok: true, day });
}

/**
 * Reply to a report or a review. One level deep, and the database says so.
 *
 * A reply to a hidden parent is refused rather than stored: the gate requires
 * the parent to be visible, so flags that take a report down also close the
 * conversation under it. That is the point of hiding it.
 */
async function postComment(
  kind: 'report' | 'review',
  targetId: string,
  request: Request,
  env: Env,
): Promise<Response> {
  const device = deviceId(request);
  const body = await readJson<Record<string, unknown>>(request);
  const text = str(body.body, 'body', { required: true })!;

  const table = FLAGGABLE[kind].table;
  const commentId = crypto.randomUUID();

  await checkChargeWrite(
    env,
    device,
    'comment',
    present(`${table} WHERE id = ? AND hidden = 0`, targetId),
    `No such ${FLAGGABLE[kind].noun}`,
    (gate) => [
      env.DB
        .prepare(
          `INSERT INTO comment (id, target_kind, target_id, device_id, body)
           SELECT ?, ?, ?, ?, ? WHERE ${gate.sql}`,
        )
        .bind(commentId, kind, targetId, device, text, ...gate.binds),
    ],
  );

  return json({ ok: true, id: commentId }, { status: 201 });
}

/**
 * What a claim's own state means, said once, because three places answer with it.
 */
const CLAIM_MESSAGE: Record<string, string> = {
  pending: 'Thanks — a person reads every claim before a rink has a keeper. Nothing changes until then.',
  approved: 'This phone already looks after this rink.',
  declined: 'A person has already looked at a claim from this phone for this rink. Get in touch if that was wrong.',
};

/**
 * "I look after this rink." A request, and nothing more than a request.
 *
 * This endpoint grants nothing. The row lands as pending and a person decides,
 * which is the only honest design available: the sole identity this app holds is
 * a random id for a phone, and no amount of code can tell the volunteer who
 * floods the rink at 6 am from somebody who would enjoy marking it closed.
 *
 * A PENDING claim can be sent again and overwrites itself. The first go at
 * describing how you are involved is usually the worst one, and a reviewer
 * reading two versions of the same claim learns nothing from the earlier. A
 * DECIDED claim does not move: the `WHERE` on the upsert is what stops an
 * approval being quietly re-edited into a different claim afterwards, and stops
 * a decline being retried until somebody gives in.
 *
 * The SELECT rides in the same batch, after the write, so what comes back is
 * the row as it now stands. That is how a phone finds out its claim was already
 * approved -- or already declined -- without asking a second time.
 */
async function postClaim(rinkId: string, request: Request, env: Env): Promise<Response> {
  const device = deviceId(request);
  const body = await readJson<Record<string, unknown>>(request);
  const role = oneOf(body.role, ROLES, 'role', true)!;
  const claim = str(body.claim, 'claim', { max: 600, required: true })!;

  const id = crypto.randomUUID();
  let status = 'pending';

  await checkChargeWrite(
    env,
    device,
    'claim',
    present('rink WHERE id = ?', rinkId),
    'No such rink to claim',
    (gate) => [
      env.DB
        .prepare(
          `INSERT INTO rink_claim (id, rink_id, device_id, role, claim)
           SELECT ?, ?, ?, ?, ? WHERE ${gate.sql}
           ON CONFLICT (rink_id, device_id) DO UPDATE SET
             role = excluded.role,
             claim = excluded.claim,
             created_at = datetime('now')
           WHERE rink_claim.status = 'pending'`,
        )
        .bind(id, rinkId, device, role, claim, ...gate.binds),
      env.DB
        .prepare('SELECT status FROM rink_claim WHERE rink_id = ? AND device_id = ?')
        .bind(rinkId, device),
    ],
    (results) => {
      const row = results[1]?.results?.[0] as { status?: string } | undefined;
      status = row?.status ?? 'pending';
    },
  );

  return json(
    { ok: true, status, message: CLAIM_MESSAGE[status] ?? CLAIM_MESSAGE.pending },
    { status: status === 'pending' ? 201 : 200 },
  );
}

/**
 * Where this phone stands with this rink.
 *
 * `no-store` and not a short cache: this is the one read in the API whose answer
 * depends on who is asking, and a cached copy served to the next phone would
 * hand it somebody else's claim.
 */
async function getClaim(rinkId: string, request: Request, env: Env): Promise<Response> {
  const device = deviceId(request);
  const { results } = await env.DB
    .prepare('SELECT status, role, created_at FROM rink_claim WHERE rink_id = ? AND device_id = ?')
    .bind(rinkId, device)
    .all<{ status: string; role: string; created_at: string }>();

  const row = results?.[0];
  return json(
    row ? { ...row, message: CLAIM_MESSAGE[row.status] ?? null } : { status: 'none' },
    { headers: { 'cache-control': 'no-store' } },
  );
}

/**
 * The keeper's word on the rink right now.
 *
 * Gated on an approved claim rather than on the rink existing, and refused with
 * a 403 rather than a 404 for that reason: the rink is plainly there, what is
 * missing is the authority to speak for it. A claim can only exist against a
 * real rink, so the gate covers both.
 *
 * Append-only. "Open, open, flooding, open" across a week is how a rink reads
 * as looked-after, and a single mutable row would throw that away.
 */
async function postKeeperState(rinkId: string, request: Request, env: Env): Promise<Response> {
  const device = deviceId(request);
  const body = await readJson<Record<string, unknown>>(request);
  const state = oneOf(body.state, KEEPER_STATES, 'state', true)!;
  const id = crypto.randomUUID();

  await checkChargeWrite(
    env,
    device,
    'keeper',
    present("rink_claim WHERE rink_id = ? AND device_id = ? AND status = 'approved'", rinkId, device),
    {
      status: 403,
      message: 'Only a keeper a person has approved can post this rink’s status.',
    },
    (gate) => [
      env.DB
        .prepare(
          `INSERT INTO keeper_post (id, rink_id, device_id, state)
           SELECT ?, ?, ?, ? WHERE ${gate.sql}`,
        )
        .bind(id, rinkId, device, state, ...gate.binds),
    ],
  );

  return json({ ok: true, id, state }, { status: 201 });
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
  /*
   * "I built this one."
   *
   * A rink that does not exist yet has no id to claim, so the claim arrives with
   * the submission and names it instead; a reviewer who promotes the submission
   * fills in the rink id and approves the claim in the same sitting (migration
   * 0010). The two have to land together or not at all -- a claim naming a
   * submission that was never written is a claim on nothing, and a built rink
   * whose claim was dropped would make the builder file it again against an id
   * they have no way to learn. One batch, one gate, so there is no third case.
   */
  const claim =
    body.claim && typeof body.claim === 'object' ? (body.claim as Record<string, unknown>) : null;
  if (claim && kind !== 'new') {
    throw new HttpError(400, 'A claim belongs with a new rink, not with a correction');
  }
  const claimRole = claim ? oneOf(claim.role, ROLES, 'claim.role', true)! : null;
  const claimText = claim ? str(claim.claim, 'claim.claim', { max: 600, required: true })! : null;

  const terms = str(body.terms_version, 'terms_version', { max: 8, required: true });
  if (terms !== TERMS_VERSION) {
    throw new HttpError(
      409,
      `Those contributor terms are out of date. This app needs version ${TERMS_VERSION} — update it and try again.`,
    );
  }

  const id = crypto.randomUUID();
  const claimId = crypto.randomUUID();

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
      ...(claim
        ? [
            env.DB
              .prepare(
                `INSERT INTO rink_claim (id, submission_id, device_id, role, claim)
                 SELECT ?, ?, ?, ?, ? WHERE ${gate.sql}`,
              )
              .bind(claimId, id, device, claimRole, claimText, ...gate.binds),
          ]
        : []),
    ],
  );

  // Nothing goes live from here. Say so, so the app can say so too.
  // When it does go live it is marked as contributed, not passed off as a
  // parks department's word — see data/CONTRIBUTOR-TERMS.md.
  return json(
    {
      ok: true,
      id,
      status: 'pending',
      claim: claim ? 'pending' : null,
      message: claim
        ? 'Thanks — a person reviews every rink before it reaches the map. Your claim on it goes in the same queue: if the rink goes in, you go in as its keeper.'
        : 'Thanks — a person reviews every submission before it reaches the map.',
    },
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
/**
 * Attach a JPEG to your own report or your own review, once.
 *
 * Both tables have the same three columns this needs -- `id`, `device_id`,
 * `photo_url` -- so one handler covers both and the one thing in here worth
 * being careful about stays written once: the order of the put and the update,
 * and what a race between two uploads does.
 */
async function postPhoto(
  kind: 'report' | 'review',
  targetId: string,
  request: Request,
  env: Env,
): Promise<Response> {
  const { table, noun } = FLAGGABLE[kind];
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
    `${table} WHERE id = ? AND device_id = ? AND photo_url IS NULL`,
    targetId,
    device,
  );
  const { charge, refuseIfSpent } = budgetFor(env, device, 'photo', eligible);

  const [found, charged] = await env.DB.batch([
    env.DB.prepare(`SELECT device_id, photo_url FROM ${table} WHERE id = ?`).bind(targetId),
    charge,
  ]);

  const owner = found.results?.[0] as { device_id: string; photo_url: string | null } | undefined;
  if (!owner) throw new HttpError(404, `No such ${noun}`);
  if (owner.device_id !== device) throw new HttpError(403, `That is not your ${noun}`);
  if (owner.photo_url) throw new HttpError(409, `That ${noun} already has a photo`);
  refuseIfSpent(charged);

  const key = crypto.randomUUID().split('-').join('');
  await env.PHOTOS.put(key, bytes, {
    httpMetadata: { contentType: 'image/jpeg' },
    customMetadata: { kind, targetId, device },
  });

  const path = `/v1/photos/${key}`;
  // `AND photo_url IS NULL` so two uploads racing cannot both win: the loser
  // changes nothing and is told so, and the nightly sweep collects the object
  // it had already put in the bucket.
  const stored = await env.DB
    .prepare(`UPDATE ${table} SET photo_url = ? WHERE id = ? AND photo_url IS NULL`)
    .bind(path, targetId)
    .run();
  if (!stored.meta.changes) throw new HttpError(409, `That ${noun} already has a photo`);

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
 * Serve a photo, but only while the thing it belongs to is visible.
 *
 * This is why the bucket is not public. A public R2 URL would keep working
 * after the report was hidden by flags, which would make the moderation a lie.
 * The cache is deliberately short for the same reason: five minutes bounds how
 * long a hidden photo can still be served from a cache somewhere.
 *
 * Both tables, because a review carries a photo too since migration 0009. A
 * key belongs to one row of one of them; the union asks both without a second
 * round trip, and `hidden` anywhere in the answer is enough to refuse.
 */
async function getPhoto(key: string, env: Env): Promise<Response> {
  const path = `/v1/photos/${key}`;
  const { results } = await env.DB
    .prepare(
      `SELECT hidden FROM condition_report WHERE photo_url = ?
       UNION ALL
       SELECT hidden FROM rating WHERE photo_url = ?`,
    )
    .bind(path, path)
    .all<{ hidden: number }>();

  const rows = results ?? [];
  // Hidden content is a 404, not a 403: we do not confirm what we are hiding.
  if (rows.length === 0 || rows.some((row) => row.hidden)) throw new HttpError(404, 'No such photo');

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
 * Photo keys that still belong to a report or a review.
 *
 * A HIDDEN one keeps its photo. Hiding is reversible by a human reviewer, and
 * deleting the evidence would make the review pointless. Only a photo with no
 * row at all is an orphan, which is what a half-finished `postPhoto` leaves
 * behind: the R2 put lands and the D1 update does not.
 *
 * `rating` is in here for a reason worth stating plainly: a review photo this
 * query forgot would be an orphan by the sweep's own rule, and the next nightly
 * cron would delete every review photo in the bucket.
 */
async function keptPhotoKeys(env: Env): Promise<Set<string>> {
  const { results } = await env.DB.prepare(
    `SELECT photo_url FROM condition_report WHERE photo_url IS NOT NULL
     UNION
     SELECT photo_url FROM rating WHERE photo_url IS NOT NULL`,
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

/**
 * Delete flags and replies whose target no longer exists.
 *
 * `flag` and `comment` name their target by (kind, id) across three tables, and
 * no foreign key can span three tables, so neither gets the ON DELETE CASCADE
 * that `flag` had when it only ever pointed at `condition_report`. Something
 * still has to collect them, because rows do disappear: `npm run seed` deletes
 * a rink that has left the dataset, and that cascades its reports and its
 * ratings away underneath whatever was attached to them.
 *
 * Nightly rather than on the write path. A flag whose report vanished an hour
 * ago is invisible either way -- nothing reads a flag except the hide gate,
 * which counts flags on a row it has already found -- so this is housekeeping,
 * not correctness, and it does not belong in a request.
 */
export async function sweepOrphanedRows(env: Env): Promise<number> {
  // Replies first, flags second, in one transaction: a flag can point at a
  // reply, so sweeping the replies first means the same run collects the flags
  // on them. The other order would leave those behind until tomorrow night.
  const [comments, flags] = await env.DB.batch([
    env.DB.prepare(
      `DELETE FROM comment WHERE NOT EXISTS (
         SELECT 1 FROM condition_report WHERE comment.target_kind = 'report' AND id = comment.target_id
         UNION ALL SELECT 1 FROM rating  WHERE comment.target_kind = 'review' AND id = comment.target_id)`,
    ),
    env.DB.prepare(
      `DELETE FROM flag WHERE NOT EXISTS (
         SELECT 1 FROM condition_report WHERE flag.target_kind = 'report' AND id = flag.target_id
         UNION ALL SELECT 1 FROM rating  WHERE flag.target_kind = 'review' AND id = flag.target_id
         UNION ALL SELECT 1 FROM comment WHERE flag.target_kind = 'comment' AND id = flag.target_id)`,
    ),
  ]);

  return (comments.meta.changes ?? 0) + (flags.meta.changes ?? 0);
}

/**
 * A rink's public page, and the files that make it work.
 *
 * These are the only endpoints here that answer HTML, and the only ones outside
 * `/v1`. That is on purpose: `/v1` is a versioned contract for clients, and a
 * web page is not part of it — see src/share.ts.
 *
 * Cached at the edge for an hour. A page is built from the `rink` cache, which
 * only `npm run seed` writes, and that runs on a release — so an hour is well
 * inside how often the content can actually change, and it keeps a crawler
 * walking 1,901 pages off D1.
 */
const SHARE_CACHE = 'public, max-age=300, s-maxage=3600';

async function getSharePage(id: string, request: Request, env: Env): Promise<Response> {
  const doc = await env.DB.prepare('SELECT doc FROM rink WHERE id = ?')
    .bind(id)
    .first<{ doc: string }>();

  // An HTML 404, because this one is read by people and by crawlers. A JSON
  // error body here would be indexed as the page.
  if (!doc) {
    return new Response(
      '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>No such rink | Open Ice</title></head>' +
        '<body><h1>No such rink</h1><p>Nothing in the Open Ice dataset has that id.</p></body></html>',
      { status: 404, headers: { 'content-type': 'text/html; charset=utf-8' } },
    );
  }

  const origin = new URL(request.url).origin;
  return new Response(sharePage(JSON.parse(doc.doc), origin), {
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': SHARE_CACHE },
  });
}

async function getSitemap(request: Request, env: Env): Promise<Response> {
  const { results } = await env.DB
    .prepare('SELECT id, updated_at FROM rink ORDER BY id')
    .all<{ id: string; updated_at: string }>();

  return new Response(sitemap(results ?? [], new URL(request.url).origin), {
    headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': SHARE_CACHE },
  });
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

  /*
   * The public web, before the API's own routes.
   *
   * apple-app-site-association must be JSON, over HTTPS, with no redirect:
   * Apple fetches it through its own CDN and will not follow one. It is what
   * makes /r/<id> open the app on a phone that has it, so a share link opens
   * the rink rather than this page.
   */
  if (path === '/.well-known/apple-app-site-association' && isRead) {
    return json(APP_SITE_ASSOCIATION, { headers: { 'cache-control': 'public, max-age=3600' } });
  }

  if (path === '/robots.txt' && isRead) {
    return new Response(ROBOTS(url.origin), {
      headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': SHARE_CACHE },
    });
  }

  if (path === '/sitemap.xml' && isRead) return getSitemap(request, env);

  const shareMatch = /^\/r\/([a-z0-9-]+)$/.exec(path);
  if (shareMatch && isRead) return getSharePage(shareMatch[1], request, env);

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

  /*
   * Content endpoints: /v1/conditions/:id/... and /v1/reviews/:id/...
   *
   * One pattern over both because a report and a review take the same three
   * verbs -- flag it, reply to it, put a photo on it -- and the handlers are
   * already one handler each. `/v1/conditions/` keeps the name it shipped
   * under; `report` is what the tables and the flag kinds call the same thing.
   */
  const contentMatch = /^\/v1\/(conditions|reviews)\/([0-9a-f-]{36})\/(photo|flag|comments)$/.exec(path);
  if (contentMatch) {
    const [, where, contentId, verb] = contentMatch;
    const kind = where === 'conditions' ? 'report' : 'review';
    if (method !== 'POST') throw new HttpError(405, `${method} not allowed here`);
    if (verb === 'photo') return postPhoto(kind, contentId, request, env);
    if (verb === 'flag') return flagContent(kind, contentId, request, env);
    return postComment(kind, contentId, request, env);
  }

  // A reply can be flagged but not replied to, and carries no photo -- which is
  // why it is not in the pattern above. One level deep is a schema CHECK and a
  // missing route, not a rule written down somewhere and hoped for.
  const commentFlag = /^\/v1\/comments\/([0-9a-f-]{36})\/flag$/.exec(path);
  if (commentFlag && method === 'POST') return flagContent('comment', commentFlag[1], request, env);

  if (path === '/v1/checkins' && method === 'GET') return listCheckins(url, env);

  const rinkMatch =
    /^\/v1\/rinks\/([a-z0-9-]+)(\/conditions|\/rating|\/reviews|\/checkin|\/claim|\/keeper)?$/.exec(path);
  if (rinkMatch) {
    const [, id, sub] = rinkMatch;
    if (!sub && method === 'GET') return getRink(id, env);
    if (sub === '/conditions' && method === 'GET') return listConditions(id, url, env);
    if (sub === '/conditions' && method === 'POST') return postCondition(id, request, env);
    if (sub === '/rating' && method === 'POST') return putRating(id, request, env);
    if (sub === '/reviews' && method === 'GET') return listReviews(id, url, env);
    if (sub === '/checkin' && method === 'POST') return postCheckin(id, request, env);
    // The only GET in the API whose answer depends on which phone asked, which
    // is why it is a route of its own rather than a field on the rink.
    if (sub === '/claim' && method === 'GET') return getClaim(id, request, env);
    if (sub === '/claim' && method === 'POST') return postClaim(id, request, env);
    if (sub === '/keeper' && method === 'POST') return postKeeperState(id, request, env);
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
   * Nightly housekeeping: drop spent write budgets, clear rows whose target is
   * gone, and delete photos whose owner no longer exists. See
   * `sweepOrphanedPhotos` for what counts as an orphan photo and why hidden
   * content keeps its own.
   */
  async scheduled(_event: ScheduledController, env: Env): Promise<void> {
    const cutoff = new Date(Date.now() - 48 * 3600 * 1000).toISOString().slice(0, 13);
    await env.DB.prepare('DELETE FROM write_budget WHERE bucket < ?').bind(cutoff).run();

    const orphans = await sweepOrphanedRows(env);
    if (orphans) console.log(`swept ${orphans} orphaned flag(s)/repl(ies)`);

    const swept = await sweepOrphanedPhotos(env);
    if (swept) console.log(`swept ${swept} orphaned photo(s)`);
  },
} satisfies ExportedHandler<Env>;
