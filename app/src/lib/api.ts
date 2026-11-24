// Talking to the Worker.
//
// Every call here is optional. The directory comes from the bundled dataset, so
// a failed request degrades to "no reports yet" rather than an error screen —
// which is the normal state at a rink with no signal.
import { config } from './config';
import { deviceId } from './device';
import type { ConditionReport, Crowd, Ice, RatingSummary } from '@/data/types';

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
 * The whole dataset, conditional on the copy the phone already holds.
 *
 * Deliberately not routed through `request` above. This body is half a megabyte
 * today and megabytes later, so it needs its own timeout; a 304 -- which is the
 * normal answer, since the dataset changes a few times a day at most -- has no
 * body for that function to parse; and the text is kept as it arrived so
 * `data/cache.ts` can write the exact bytes to disk without re-serialising them.
 *
 * The quotes around the etag are not decoration. The Worker compares against a
 * quoted tag — strong or weak, both match since it does the comparison RFC 9110
 * specifies — and an unquoted one never matches, so every check would download
 * the lot. Verified against production, not only in a test.
 *
 * The tag is rebuilt from the `etag` field inside the snapshot rather than kept
 * from the response header, because we need one before the first request has
 * ever happened: the bundled copy carries its own.
 */
export async function fetchSnapshot(etag: string): Promise<SnapshotResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.snapshotTimeoutMs);

  try {
    const res = await fetch(`${config.apiBase}/v1/snapshot`, {
      signal: controller.signal,
      headers: { accept: 'application/json', 'if-none-match': `"${etag}"` },
    });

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

/** Reports and ratings for a rink. The rink itself comes from the bundle. */
export function fetchRinkLive(id: string) {
  return request<{ conditions: ConditionReport[]; rating: RatingSummary }>(`/v1/rinks/${id}`);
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

export function postRating(id: string, stars: number, review?: string) {
  return request<{ ok: true }>(`/v1/rinks/${id}/rating`, {
    method: 'POST',
    withDevice: true,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ stars, review }),
  });
}

/**
 * Report somebody else's condition report. Required by App Review guideline 1.2
 * for any app carrying user content — and the notes field is user content.
 */
export function flagCondition(reportId: string, reason: 'wrong' | 'offensive' | 'spam' | 'other') {
  return request<{ ok: true; message: string }>(`/v1/conditions/${reportId}/flag`, {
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
export function postSubmission(payload: Record<string, unknown>, note?: string, rinkId?: string) {
  return request<{ ok: true; id: string; status: string; message: string }>('/v1/submissions', {
    method: 'POST',
    withDevice: true,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      kind: rinkId ? 'edit' : 'new',
      rink_id: rinkId,
      payload,
      note,
      terms_version: config.contributorTermsVersion,
    }),
  });
}
