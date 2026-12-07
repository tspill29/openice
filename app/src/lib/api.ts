// Talking to the Worker.
//
// Every call here is optional. The directory comes from the bundled dataset, so
// a failed request degrades to "no reports yet" rather than an error screen —
// which is the normal state at a rink with no signal.
import { config } from './config';
import { deviceId } from './device';
import type {
  CheckinTally,
  ClaimRole,
  ClaimStatus,
  ConditionReport,
  Crowd,
  FlagKind,
  Ice,
  Keeper,
  KeeperState,
  MyClaim,
  RatingSummary,
  Reply,
  Review,
} from '@/data/types';

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; offline: boolean };

async function request<T>(
  path: string,
  init: RequestInit & { withDevice?: boolean } = {},
): Promise<ApiResult<T>> {
  const { withDevice, headers, ...rest } = init;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.timeoutMs);

  try {
    const sent: Record<string, string> = { accept: 'application/json' };
    if (withDevice) sent['X-Device-Id'] = await deviceId();
    for (const [key, value] of Object.entries((headers ?? {}) as Record<string, string>)) {
      sent[key] = value;
    }

    const res = await fetch(`${config.apiBase}${path}`, {
      ...rest,
      signal: controller.signal,
      headers: sent,
    });

    const text = await res.text();
    const body = text ? (JSON.parse(text) as unknown) : {};

    if (!res.ok) {
      const message =
        typeof body === 'object' && body && 'error' in body && typeof body.error === 'string'
          ? body.error
          : `Request failed (${res.status})`;
      return { ok: false, error: message, offline: false };
    }

    return { ok: true, data: body as T };
  } catch (err) {
    // Abort, DNS failure, airplane mode — from the skater's side these are all
    // "no signal", and that is what we say.
    const aborted = err instanceof Error && err.name === 'AbortError';
    return {
      ok: false,
      error: aborted ? 'The network timed out.' : 'No connection.',
      offline: true,
    };
  } finally {
    clearTimeout(timer);
  }
}

export type SnapshotResult =
  | { kind: 'changed'; text: string; body: unknown }
  | { kind: 'unchanged' }
  | { kind: 'error' };

/**
 * The whole dataset, but only if it is newer than the copy the phone holds.
 *
 * Deliberately not routed through `request` above. This body is half a megabyte
 * today and megabytes later, so it needs its own timeout; a 304 -- which is the
 * normal answer, since the dataset changes a few times a day at most -- has no
 * body for that function to parse; and the text is kept as it arrived so
 * `data/cache.ts` can write the exact bytes to disk without re-serialising them.
 *
 * `If-Modified-Since` rather than `If-None-Match`, which is the unusual choice
 * here and the deliberate one. An etag mismatch only says the two copies
 * differ, and ours is often the newer: production is seeded by `npm run
 * release` while the hourly builder only commits, so the Worker legitimately
 * sits behind the app's bundle for days. On a mismatch we downloaded the lot,
 * unpacked it, found it stale by the `generated` stamp and dropped it -- every
 * six hours, for nothing. The stamp subsumes the etag anyway, because
 * `scripts/snapshot.mjs` only moves `generated` when the content hash moves, so
 * an equal stamp means equal content.
 *
 * Both are never sent together: RFC 9110 13.1.3 requires a server to ignore
 * `If-Modified-Since` when `If-None-Match` is present, which would put us back
 * on the etag.
 *
 * The date is formatted from the `generated` field inside the snapshot rather
 * than kept from a response header, because we need one before the first
 * request has ever happened: the bundled copy carries its own stamp.
 *
 * `?format=packed` asks for the dataset in the same packing the app bundle
 * uses. Plain is what SPEC §3 promises and what everyone else gets; this is the
 * one client that already knows the packing, and it pays for plain twice --
 * 2.3x the parse on every launch after a refresh, and 2.3x the bytes sitting in
 * the cache directory. Measured: see `startDataset` in ../data/dataset.ts.
 *
 * Nothing downstream changes. `rehydrate` has unpacked both forms all along, so
 * a reply in either is handled; the only difference is which one we ask for.
 */
export async function fetchSnapshot(generated: string): Promise<SnapshotResult> {
  const since = new Date(generated);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.snapshotTimeoutMs);
  const headers = {
    accept: 'application/json',
    // A stamp we cannot format is no condition at all: ask for the body and let
    // the dataset's own check decide. `datasetFrom` refuses a snapshot whose
    // stamp is not a date, so this is belt and braces.
    ...(Number.isNaN(since.getTime()) ? {} : { 'if-modified-since': since.toUTCString() }),
  };

  try {
    let res = await fetch(`${config.apiBase}/v1/snapshot?format=packed`, {
      signal: controller.signal,
      headers,
    });

    // Ask again for plain when the answer means this Worker is never going to
    // serve packed: 400 is one that does not know the parameter's values, 503
    // one deployed without the second R2 object behind it. A Worker older than
    // the parameter needs no help -- it ignores an unknown query string and
    // serves plain, which is why there is no version handshake here.
    //
    // Deliberately only those two. A 500 or a timeout is a bad moment rather
    // than a Worker that cannot do this, and spending 2.3x the bytes on a
    // second attempt over a connection that just failed is the wrong instinct
    // at a cold rink. Those keep the dataset we have, like every other failure
    // on this path.
    if (res.status === 400 || res.status === 503) {
      res = await fetch(`${config.apiBase}/v1/snapshot`, { signal: controller.signal, headers });
    }

    if (res.status === 304) return { kind: 'unchanged' };
    if (!res.ok) return { kind: 'error' };

    const text = await res.text();
    return { kind: 'changed', text, body: JSON.parse(text) as unknown };
  } catch {
    // No signal, a timeout, or a body that is not JSON at all. The caller keeps
    // showing the dataset it has, which is the whole point of having one.
    return { kind: 'error' };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Everything live about a rink: reports, reviews, replies and the week's
 * check-ins. The rink itself comes from the bundle.
 *
 * One request, because the Worker answers all of it in one batch. Splitting it
 * into a call per card would be four round trips at a rink with one bar of
 * signal, and the page would fill in four jumps.
 */
export function fetchRinkLive(id: string) {
  return request<{
    conditions: ConditionReport[];
    rating: RatingSummary;
    reviews: Review[];
    replies: Reply[];
    checkins: CheckinTally;
    keeper: Keeper;
  }>(`/v1/rinks/${id}`);
}

/**
 * "I look after this rink." A request that a person reads, and nothing more.
 *
 * Sending it again while it is still pending replaces it rather than queueing a
 * second one, so a badly-worded first go is not permanent. Once a person has
 * decided, the answer comes back with their decision and the claim does not
 * move -- see `postClaim` in the Worker.
 */
export function postClaim(rinkId: string, claim: { role: ClaimRole; claim: string }) {
  return request<{ ok: true; status: Exclude<ClaimStatus, 'none'>; message: string }>(
    `/v1/rinks/${rinkId}/claim`,
    {
      method: 'POST',
      withDevice: true,
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(claim),
    },
  );
}

/**
 * Where this phone stands with this rink.
 *
 * The one read in the API whose answer depends on who is asking, which is why
 * it is a request of its own rather than a field on the rink: everything else
 * about a rink is the same for every phone and is cached as such.
 */
export function fetchMyClaim(rinkId: string) {
  return request<MyClaim>(`/v1/rinks/${rinkId}/claim`, { withDevice: true });
}

/**
 * The keeper's word on the rink right now. Refused with a 403 unless a person
 * has approved this phone's claim, which is the only way one is approved.
 */
export function postKeeperState(rinkId: string, state: KeeperState) {
  return request<{ ok: true; id: string; state: KeeperState }>(`/v1/rinks/${rinkId}/keeper`, {
    method: 'POST',
    withDevice: true,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ state }),
  });
}

export function fetchConditions(id: string, limit = 25) {
  return request<{ conditions: ConditionReport[] }>(`/v1/rinks/${id}/conditions?limit=${limit}`);
}

export function postCondition(
  id: string,
  report: { ice: Ice; crowd?: Crowd; cleared?: boolean; note?: string },
) {
  return request<{ ok: true; id: string }>(`/v1/rinks/${id}/conditions`, {
    method: 'POST',
    withDevice: true,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(report),
  });
}

/**
 * Attach a photo to a report that has already been posted.
 *
 * Deliberately a second call. The report is the thing worth saving; if the
 * upload fails on a bad connection at the rink, the words still landed.
 *
 * The body is raw JPEG bytes, not multipart: there is one file and no fields,
 * so a multipart envelope would be packaging around nothing.
 */
export async function uploadConditionPhoto(reportId: string, jpeg: Blob) {
  return request<{ ok: true; photo_url: string }>(`/v1/conditions/${reportId}/photo`, {
    method: 'POST',
    withDevice: true,
    headers: { 'content-type': 'image/jpeg' },
    body: jpeg,
  });
}

/**
 * The API stores a path, not an absolute URL, so the host stays out of the
 * database. Turn it into something an <Image> can load.
 */
export function photoUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  return path.startsWith('/') ? `${config.apiBase}${path}` : path;
}

/**
 * Rate or review a rink. One per phone per rink; sending again replaces it.
 *
 * The answer carries the review's id, which is what a photo upload needs —
 * so the client never has to ask which of a rink's reviews is its own.
 */
export function postRating(id: string, stars: number, review?: string) {
  return request<{ ok: true; id: string }>(`/v1/rinks/${id}/rating`, {
    method: 'POST',
    withDevice: true,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ stars, review }),
  });
}

/** A photo on your own review. A second call, for the reason given above. */
export async function uploadReviewPhoto(reviewId: string, jpeg: Blob) {
  return request<{ ok: true; photo_url: string }>(`/v1/reviews/${reviewId}/photo`, {
    method: 'POST',
    withDevice: true,
    headers: { 'content-type': 'image/jpeg' },
    body: jpeg,
  });
}

/**
 * Today, where the phone is.
 *
 * Not `toISOString().slice(0, 10)`, which is UTC and would be the wrong day for
 * an evening skate anywhere west of Greenwich — a 9 pm skate in Calgary is the
 * 4th there and the 5th in UTC. The API keys a check-in on this value precisely
 * so it matches the day somebody thinks they skated on, and it refuses one more
 * than a day either side of its own, so a wrong clock is a 400 and not a
 * check-in that never ages out.
 */
export function localDay(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** "I was here." Tapping it again the same day changes the answer, not the count. */
export function postCheckin(id: string, skated: boolean) {
  return request<{ ok: true; day: string }>(`/v1/rinks/${id}/checkin`, {
    method: 'POST',
    withDevice: true,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ day: localDay(), skated }),
  });
}

/**
 * Check-in counts per rink, for sorting the sheet by how busy somewhere has
 * been. Counts only — the client already has every rink.
 */
export function fetchCheckinCounts(days = 7) {
  return request<{ since: string; days: number; counts: Record<string, number> }>(
    `/v1/checkins?days=${days}`,
  );
}

/** Reply to a report or a review. There is no replying to a reply. */
export function postReply(kind: 'report' | 'review', targetId: string, body: string) {
  const where = kind === 'report' ? 'conditions' : 'reviews';
  return request<{ ok: true; id: string }>(`/v1/${where}/${targetId}/comments`, {
    method: 'POST',
    withDevice: true,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ body }),
  });
}

/**
 * Report somebody else's report, review or reply. Required by App Review
 * guideline 1.2 for any app carrying user content, and all three are that.
 *
 * One function over three kinds because the Worker is one handler over three
 * kinds — see its `flagContent`. Two flags from different phones hide the thing
 * until a person looks at it, and we never say how many there have been.
 */
const FLAG_PATH: Record<FlagKind, string> = {
  report: 'conditions',
  review: 'reviews',
  comment: 'comments',
};

export function flagContent(
  kind: FlagKind,
  id: string,
  reason: 'wrong' | 'offensive' | 'spam' | 'other',
) {
  return request<{ ok: true; message: string }>(`/v1/${FLAG_PATH[kind]}/${id}/flag`, {
    method: 'POST',
    withDevice: true,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ reason }),
  });
}

/**
 * Send a rink or a correction. `terms_version` is not optional: the Worker
 * refuses a submission without it, because the terms are what grant the licence
 * to publish the contribution at all.
 */
export function postSubmission(
  payload: Record<string, unknown>,
  note?: string,
  rinkId?: string,
  /**
   * For a rink the sender built or keeps. The rink has no id yet, so the claim
   * travels with the submission and names it instead; the Worker writes both or
   * neither, and a reviewer who promotes the rink approves the claim with it.
   */
  claim?: { role: ClaimRole; claim: string },
) {
  return request<{ ok: true; id: string; status: string; claim: string | null; message: string }>(
    '/v1/submissions',
    {
      method: 'POST',
      withDevice: true,
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        kind: rinkId ? 'edit' : 'new',
        rink_id: rinkId,
        payload,
        note,
        claim,
        terms_version: config.contributorTermsVersion,
      }),
    },
  );
}
