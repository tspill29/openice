// What this phone has said about a rink, kept on the phone.
//
// The API deliberately cannot tell a client which review is its own: a response
// carrying device ids would publish the one identifier we hold, to everybody
// who reads a rink page. So the review sheet prefills from here instead.
//
// Losing this costs the prefill and nothing else. A review is keyed server-side
// on (rink, device), so writing one again replaces what is there whether or not
// the phone remembered writing it — a reinstall makes the sheet open blank, not
// a second opinion from the same person.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

const KEY = 'openice.myreviews';

export type MyReview = { stars: number; review?: string | null };

type Store = Record<string, MyReview>;
type Listener = (store: Store) => void;

let cache: Store | null = null;
const listeners = new Set<Listener>();

function clean(value: unknown): Store {
  if (!value || typeof value !== 'object') return {};
  const out: Store = {};
  for (const [id, entry] of Object.entries(value as Record<string, unknown>)) {
    if (!entry || typeof entry !== 'object') continue;
    const { stars, review } = entry as { stars?: unknown; review?: unknown };
    // A stored shape from an older build, or a half-written file, is dropped
    // rather than handed to the sheet as a star count of `undefined`.
    if (typeof stars !== 'number' || !Number.isInteger(stars) || stars < 1 || stars > 5) continue;
    out[id] = { stars, review: typeof review === 'string' ? review : null };
  }
  return out;
}

async function load(): Promise<Store> {
  if (cache) return cache;
  try {
    const raw = await AsyncStorage.getItem(KEY);
    cache = clean(raw ? JSON.parse(raw) : {});
  } catch {
    cache = {};
  }
  return cache;
}

export async function rememberReview(rinkId: string, mine: MyReview): Promise<void> {
  const next = { ...(await load()), [rinkId]: mine };
  cache = next;
  for (const listener of listeners) listener(next);
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Already in memory; it just will not survive a restart, and the only cost
    // of that is an empty sheet.
  }
}

/** What this phone said about one rink, or null if it has not said anything. */
export function useMyReview(rinkId: string | undefined): MyReview | null {
  const [store, setStore] = useState<Store>(cache ?? {});

  useEffect(() => {
    let alive = true;
    load().then((value) => {
      if (alive) setStore(value);
    });
    const listener: Listener = (next) => setStore(next);
    listeners.add(listener);
    return () => {
      alive = false;
      listeners.delete(listener);
    };
  }, []);

  return rinkId ? store[rinkId] ?? null : null;
}

/** For the review sheet, which knows what it just sent. */
export function useRemember(): (rinkId: string, mine: MyReview) => void {
  return useCallback((rinkId, mine) => {
    void rememberReview(rinkId, mine);
  }, []);
}
