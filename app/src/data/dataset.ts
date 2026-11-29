// The dataset that is actually on screen.
//
// For a long time there was nothing to decide: `rinks.json` was imported,
// unpacked once, and that was the directory until the next App Store release.
// The builder adds rinks every hour, so a skater's copy started going stale the
// day they installed it and the only fix was shipping a binary. The Worker's
// ETag and 304 were built and tested all along; they just served other people's
// clients and never ours.
//
// There are now three copies a phone can hold, and this module picks between
// them:
//
//   bundled  the one in the build. Always present and always valid. The offline
//            floor, never thrown away, which is what keeps the app working in a
//            parking lot with no signal on the day it is installed.
//   cached   a snapshot fetched on an earlier launch, kept on disk. See
//            `./cache.ts` for why it lives in the cache directory.
//   fetched  GET /v1/snapshot, conditional on the etag we already hold, so the
//            usual answer is a 304 with no body.
//
// Whichever was BUILT last wins, by the `generated` stamp in the snapshot.
//
// Not the etag: that is a content hash, so it can tell you two copies differ
// but not which came first. And not "whatever we just downloaded" either --
// production is seeded by `npm run release` while the hourly builder only
// commits, so production has legitimately sat behind the bundle for days. A
// rule of "newest download wins" would have deleted rinks off a skater's map.
import { useSyncExternalStore } from 'react';
import { fetchSnapshot } from '@/lib/api';
import { config } from '@/lib/config';
import {
  dropCachedSnapshot,
  readCachedSnapshot,
  sinceLastCheck,
  stampChecked,
  writeCachedSnapshot,
} from './cache';
import { bundledSnapshot, rehydrate } from './rinks';
import type { Rink, Snapshot } from './types';

/** Which of the three copies this is. Shown in More, and useful in a bug report. */
export type DatasetSource = 'bundled' | 'cached' | 'fetched';

export type Dataset = {
  etag: string;
  /** ISO-8601, or '' for a snapshot built before the stamp existed. */
  generated: string;
  source: DatasetSource;
  /** Name-sorted, so list order never jumps between launches. */
  rinks: Rink[];
  byId: Map<string, Rink>;
  regions: string[];
};

/**
 * Name order, sorting only when it is not already name order.
 *
 * `scripts/snapshot.mjs` emits the rinks in this order, so the usual answer is
 * that there is nothing to do. The saving is in the snapshot being ordered at
 * all, not in this check: V8's sort is linear on input already in order, so at
 * 20,000 rinks the whole unpack went from 77.1 ms on a snapshot ordered by
 * something else to 57.9 ms on a name-ordered one, while the check in place of
 * the sort is worth about another millisecond (2.2 ms to 1.2). It is here
 * because a sort that cannot change anything is work either way, and because
 * it is where the invariant is written down.
 *
 * It is a check rather than an assumption because the order cannot be
 * guaranteed from here. A cached snapshot can have been written by an older
 * build, GET /v1/snapshot serves whatever the Worker's R2 object holds, and
 * `localeCompare` is the platform's collation, so the phone need not agree with
 * the machine that built the file. Any of those just means a sort, which is
 * what used to happen every time.
 */
function byName(rinks: Rink[]): Rink[] {
  for (let i = 1; i < rinks.length; i += 1) {
    if (rinks[i - 1].name.localeCompare(rinks[i].name) > 0) {
      return rinks.sort((a, b) => a.name.localeCompare(b.name));
    }
  }
  return rinks;
}

function toDataset(snapshot: Snapshot, source: DatasetSource): Dataset {
  const rinks = byName(rehydrate(snapshot));
  return {
    etag: snapshot.etag,
    generated: typeof snapshot.generated === 'string' ? snapshot.generated : '',
    source,
    rinks,
    byId: new Map(rinks.map((rink) => [rink.id, rink])),
    regions: snapshot.regions,
  };
}

/**
 * Is this a dataset we are willing to show a skater?
 *
 * A candidate comes off the network or off disk, so it can be truncated,
 * half-written, or a captive portal's login page served with a 200. The bundle
 * is the floor and refusing a candidate costs nothing, so this is strict: a
 * suspect copy is dropped and the app goes on showing what it already has.
 *
 * `count` against `rinks.length` is the load-bearing check. A body cut off
 * mid-download usually fails to parse, but one that happens to end on a row
 * boundary parses fine and would quietly delete half the directory.
 *
 * Exported for the tests, which is the only reason it is not private.
 */
export function datasetFrom(value: unknown, source: DatasetSource): Dataset | null {
  if (typeof value !== 'object' || value === null) return null;
  const raw = value as Record<string, unknown>;

  if (raw.version !== 1 && raw.version !== 2 && raw.version !== 3) return null;
  if (typeof raw.etag !== 'string' || !raw.etag) return null;
  // No stamp, no order, no adoption. See the note at the top of this file.
  // It must parse as a date, not merely be a non-empty string: the refresh
  // request asks the Worker for anything newer than this value, and a stamp
  // that is not a date cannot be asked about.
  if (typeof raw.generated !== 'string' || Number.isNaN(Date.parse(raw.generated))) return null;
  if (typeof raw.count !== 'number' || raw.count < 1) return null;
  if (!Array.isArray(raw.regions) || raw.regions.some((r) => typeof r !== 'string')) return null;
  if (!Array.isArray(raw.rinks) || raw.rinks.length !== raw.count) return null;

  let dataset: Dataset;
  try {
    dataset = toDataset(value as Snapshot, source);
  } catch {
    // `rehydrate` trusts the packing it is handed: a column list that does not
    // match its rows throws rather than inventing fields.
    return null;
  }

  // Cheap on the real dataset -- a few hundred microseconds at 521 rinks -- and
  // the difference between a stale directory and a broken one.
  for (const rink of dataset.rinks) {
    if (typeof rink.id !== 'string' || !rink.id) return null;
    if (typeof rink.name !== 'string' || !rink.name) return null;
    if (!Number.isFinite(rink.lat) || !Number.isFinite(rink.lon)) return null;
  }

  return dataset;
}

let current = toDataset(bundledSnapshot, 'bundled');
const listeners = new Set<() => void>();

export function getDataset(): Dataset {
  return current;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * The dataset, live. Every screen reading this re-renders together when a newer
 * snapshot lands, so the count in More and the pins on the map never disagree.
 */
export function useDataset(): Dataset {
  return useSyncExternalStore(subscribe, getDataset, getDataset);
}

/** A rink by id, from whatever copy is current. For code outside a component. */
export function getRink(id: string): Rink | undefined {
  return current.byId.get(id);
}

/**
 * Take the candidate only if it was built later than what we are showing.
 *
 * The stamps are `new Date().toISOString()`, which is always the same width and
 * always UTC, so comparing them as strings is the same as comparing the
 * instants -- no parsing, and no timezone to get wrong.
 */
function adopt(candidate: Dataset): boolean {
  if (candidate.generated <= current.generated) return false;
  current = candidate;
  for (const listener of listeners) listener();
  return true;
}

/**
 * Can we tell, from the stamp alone, that this candidate is not newer?
 *
 * `datasetFrom` unpacks, sorts, indexes and validates before `adopt` ever gets
 * to compare stamps, so when the answer was going to be no we did all of that
 * for nothing: 3 ms today, 147 ms at 20,000 rinks. And no is not the unusual
 * case. A cached snapshot is older than the build after every App Store update,
 * and the Worker is older than the build for days at a time, because production
 * is seeded by `npm run release` while the hourly builder only commits. So the
 * cheap half of the comparison goes first.
 *
 * It answers only for a candidate that carries a stamp. One that does not is
 * not old, it is broken, and the caller should hear that from `datasetFrom`
 * rather than be told there is nothing new -- the difference is what the More
 * screen says to a skater when the Worker starts serving something wrong.
 *
 * Same string comparison as `adopt`, for the reason given there.
 */
function notNewer(value: unknown): boolean {
  const stamp = (value as { generated?: unknown } | null | undefined)?.generated;
  return typeof stamp === 'string' && stamp <= current.generated;
}

export type RefreshOutcome =

  /** 304, or an answer no newer than what we hold. */
  | 'unchanged'
  /** A newer dataset is now on screen. */
  | 'updated'
  /** The Worker answered, but not with something we would show. */
  | 'rejected'
  /** No signal, a timeout, or a 5xx. The normal case at a cold rink. */
  | 'offline';

let inFlight: Promise<RefreshOutcome> | null = null;

/**
 * Ask whether the directory has moved on, and adopt it if it has.
 *
 * Safe to call at any time and from anywhere: concurrent callers share one
 * request, and every failure path leaves the current dataset alone.
 */
export function refreshDataset(): Promise<RefreshOutcome> {
  inFlight ??= run().finally(() => {
    inFlight = null;
  });
  return inFlight;
}

async function run(): Promise<RefreshOutcome> {
  const result = await fetchSnapshot(current.generated);
  if (result.kind === 'error') return 'offline';

  // We did reach the Worker, so the clock starts again whatever it answered.
  await stampChecked();
  if (result.kind === 'unchanged') return 'unchanged';

  // The Worker answers 304 to anything not newer, so a body here is normally
  // newer and this costs a property read. It is here for the bodies that come
  // from somewhere else: a cache in between, or a Worker older than the header.
  if (notNewer(result.body)) return 'unchanged';

  const candidate = datasetFrom(result.body, 'fetched');
  if (!candidate) return 'rejected';
  if (!adopt(candidate)) return 'unchanged';

  await writeCachedSnapshot(result.text);
  return 'updated';
}

/**
 * Called once, from the root layout.
 *
 * Nothing waits on this. The bundle is already unpacked and on screen by the
 * time it runs, so the disk read and the request happen behind a working app,
 * and a failure is silent by design -- a skater with no signal should see the
 * directory, not an error about our not having been able to improve it.
 *
 * What is left of the cost is the bundle's own unpack, which a launch that goes
 * on to adopt a cached snapshot did for nothing. Measured on desktop V8 against
 * the real dataset and a grown one, median of 21 (and noisy -- runs vary by a
 * fifth at the top end, so read these as shapes rather than stopwatch times):
 *
 *                             521      20,000
 *   bundle + cached copy     2.2 ms     136 ms    what a launch costs now
 *   the cached copy alone    1.1 ms      67 ms    if the bundle were skipped
 *   the bundle's share       1.1 ms      67 ms    of which ~43 ms is the parse
 *
 * It was 250 ms at 20,000 before the unpack was rewritten around one object
 * shape and the snapshot started arriving in name order. See `rehydrate` in
 * ./rinks.ts and `byName` below.
 *
 * Since then the cached copy's own unpack has gone from 12.9 ms to 0.1 ms at
 * 20,000 rinks, because the plain form it holds has nothing to resolve and
 * `rehydrate` no longer copies every row to discover that. So the 67 ms above
 * overstates the cached copy by about 13 ms, and what remains of it is almost
 * all `JSON.parse`. That one figure is measured in isolation and not by
 * re-running this table -- which would have meant a file read of 22 MB, and
 * timing the disk rather than the work.
 *
 * Skipping it is not free, and the reason is the order things happen in: the
 * first render reads the dataset before `startDataset` has finished reading the
 * disk, so something has to be on screen by then. Doing it properly means
 * `File.textSync()` at module init, or holding the splash until the read
 * resolves -- either of which puts the cache's read in FRONT of first paint
 * instead of behind it. That is a trade between a slow launch and a freeze
 * mid-scroll, not a saving, so it is a decision for when the dataset is big
 * enough to make one of them hurt. It is further off than it was, twice over:
 * the unpack that trade was weighed against was cut by two thirds, and what
 * sits in front of first paint would now be the packed form's parse rather than
 * the plain form's -- see below.
 *
 * What this cache HOLDS changed on 2026-11-28, and that is the other half of
 * the number above. Caching the packed form instead of the plain one was
 * recorded here for a long time as a measured dead end -- 270 ms against 248 at
 * 20,000, packed being the worse one, because rehydrating the pooled form cost
 * more than parsing plain JSON ever did. Both halves of that premise had since
 * moved: the version-3 unpack was rewritten around one object shape, and the
 * version-1 path stopped copying rows it has nothing to resolve. What used to
 * pay for the bigger parse was gone, and nothing re-measured it.
 *
 * Re-measured on the real 1,899-rink dataset, parse plus unpack, median of 50:
 *
 *            file     parse    unpack     total
 *   plain    2.0 MB   10.9 ms   0.0 ms   10.9 ms
 *   packed   0.9 MB    3.9 ms   0.7 ms    4.6 ms
 *
 * About 2.3x faster, and the same 2.3x smaller on disk -- 1,106 bytes a rink
 * against 480. At 20,000 rinks that points at roughly 50 ms against roughly
 * 120, and a cache file of 8.6 MB against 21. Those two are projections from
 * the measured ratio and from docs/BUNDLE.md's own real-subset figures, NOT
 * measurements: a grown dataset cannot settle this, because duplicated rinks
 * share pooled strings and flatter the packed form -- growing this one to
 * 20,000 reported a 3.85x size ratio where the real dataset gives 2.30.
 *
 * So the app asks for it: `?format=packed`, in `fetchSnapshot`. Plain stays what
 * `/v1/snapshot` answers by default and what SPEC §3 promises, because the
 * dataset is open and other people's code reads it; packed is a second R2
 * object, built by the same `npm run snapshot`, for the one client that already
 * knows the packing. Nothing in this file needed changing to read it -- both
 * forms have always gone through `rehydrate` -- and nothing here assumes which
 * arrived, which is what lets a phone that cached plain under an older build go
 * on using that file until production moves past it.
 *
 * Both figures above are desktop V8 on a warm file. What is still unmeasured is
 * the same thing that is unmeasured everywhere on this page: a phone. The parse
 * is Hermes's, and the file comes off flash rather than a page cache.
 */
export async function startDataset(): Promise<void> {
  const stored = await readCachedSnapshot();
  if (stored) {
    const cached = notNewer(stored) ? null : datasetFrom(stored, 'cached');
    // Refused means older than the build, or damaged. Either way it is dead
    // weight -- megabytes of it, eventually -- so it goes.
    if (!cached || !adopt(cached)) await dropCachedSnapshot();
  }

  if ((await sinceLastCheck()) >= config.datasetMaxAgeMs) await refreshDataset();
}
