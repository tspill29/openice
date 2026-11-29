// Where a fetched snapshot lives between launches.
//
// The cache directory, not documents. This copy is re-downloadable in a single
// request, the bundle is still there if iOS reclaims the space, and at the size
// the dataset is heading for — a projected 8.6 MB at 20,000 rinks — it has no
// business sitting in somebody's iCloud backup forever. An eviction costs a
// skater the rinks added since their app shipped, until the next refresh, and
// nothing else.
//
// It used to be a projected 22 MB, because the app asked `/v1/snapshot` for the
// plain form and wrote that. It now asks for `?format=packed` and writes the
// same packing the bundle uses, which is 480 bytes a rink against 1,106.
//
// Whatever form arrived is what is on disk, and both load: a phone upgrading
// from a build that cached plain keeps that file until production moves past it,
// and `./dataset.ts` does not care which it reads.
//
// The write is one synchronous call and is not atomic, so a crash mid-write can
// leave a truncated file behind. That is deliberately not defended against with
// a temp-and-rename dance: every read of this file goes through exactly the same
// validation as a network response (`./dataset.ts`), and a file that fails it is
// dropped and refetched. One code path, tested once.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { File, Paths } from 'expo-file-system';

const FILE = 'snapshot.json';

/**
 * When we last asked the Worker, in AsyncStorage rather than in the file.
 *
 * It changes on every check and the snapshot does not — a 304 is the normal
 * answer — so keeping them apart means a check that found nothing new does not
 * rewrite half a megabyte to move a timestamp.
 */
const CHECKED_AT = 'openice.dataset.checkedAt';

function cached(): File {
  return new File(Paths.cache, FILE);
}

/**
 * The snapshot kept on disk, unvalidated, or null if there isn't a usable one.
 *
 * A file that is there but unreadable — truncated by a crash mid-write, or not
 * JSON at all — is deleted on the way out. The caller has the bundle either
 * way, and leaving it would mean carrying megabytes of garbage forever: nothing
 * else ever looks at this file, so nothing else would clear it.
 */
export async function readCachedSnapshot(): Promise<unknown | null> {
  try {
    const file = cached();
    if (!file.exists) return null;
    return JSON.parse(await file.text()) as unknown;
  } catch {
    await dropCachedSnapshot();
    return null;
  }
}

/**
 * Keep this snapshot for next launch. Takes the raw response text rather than
 * the parsed object: it is already exactly what we want on disk, and
 * re-serialising half a megabyte to get back to it would be silly.
 */
export async function writeCachedSnapshot(text: string): Promise<void> {
  try {
    const file = cached();
    file.create({ overwrite: true, intermediates: true });
    file.write(text);
  } catch {
    // Disk full, or no write access. The dataset is already live in memory; it
    // just will not survive this launch, and the next refresh will try again.
  }
}

export async function dropCachedSnapshot(): Promise<void> {
  try {
    const file = cached();
    if (file.exists) file.delete();
  } catch {
    // Nothing to do about it, and nothing depends on it being gone.
  }
}

/** Milliseconds since the last time we asked the Worker. `Infinity` if never. */
export async function sinceLastCheck(now = Date.now()): Promise<number> {
  try {
    const raw = await AsyncStorage.getItem(CHECKED_AT);
    const at = raw ? Number(raw) : NaN;
    return Number.isFinite(at) ? Math.max(0, now - at) : Infinity;
  } catch {
    return Infinity;
  }
}

export async function stampChecked(now = Date.now()): Promise<void> {
  try {
    await AsyncStorage.setItem(CHECKED_AT, String(now));
  } catch {
    // Worst case we check again sooner than we needed to.
  }
}
