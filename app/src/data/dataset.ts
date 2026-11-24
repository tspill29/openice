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

function toDataset(snapshot: Snapshot, source: DatasetSource): Dataset {
  const rinks = rehydrate(snapshot).sort((a, b) => a.name.localeCompare(b.name));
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
  if (typeof raw.generated !== 'string' || !raw.generated) return null;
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
  const result = await fetchSnapshot(current.etag);
  if (result.kind === 'error') return 'offline';

  // We did reach the Worker, so the clock starts again whatever it answered.
  await stampChecked();
  if (result.kind === 'unchanged') return 'unchanged';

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
 * It does cost something, and the cost scales badly. A cached snapshot means
 * the dataset is unpacked twice on a cold start: the bundle at import, and then
 * this copy, with the bundle's work thrown away. Measured on desktop V8 against
 * the real dataset and against a grown one:
 *
 *            bundle only   added here   of which JSON.parse
 *      521       2.9 ms       2.5 ms          2.4 ms
 *    5,000      27.3 ms      32.2 ms         20.4 ms
 *   20,000     126.3 ms     156.0 ms        107.0 ms
 *
 * So it is free today and roughly doubles cold start at the size the builder is
 * aimed at -- call it 600-800 ms of blocked JS thread on a phone, after the
 * first screen rather than before it, which means a freeze mid-scroll instead
 * of a slow launch. Deliberately not optimised now: the dominant term is
 * parsing a 21 MB plain file, so the fixes are to cache the packed form (which
 * means a second copy of the packer in the app) or to stop holding the whole
 * country at once. Both are the same answer `./rinks.ts` gives about the bundle
 * size, and neither is worth doing at 521 rinks. Revisit when the dataset
 * passes a few thousand.
 */
export async function startDataset(): Promise<void> {
  const stored = await readCachedSnapshot();
  if (stored) {
    const cached = datasetFrom(stored, 'cached');
    // Refused means older than the build, or damaged. Either way it is dead
    // weight -- megabytes of it, eventually -- so it goes.
    if (!cached || !adopt(cached)) await dropCachedSnapshot();
  }

  if ((await sinceLastCheck()) >= config.datasetMaxAgeMs) await refreshDataset();
}
