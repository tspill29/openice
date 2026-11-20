// Saved rinks. Local to the phone, no account, no sync — a list of ids in
// AsyncStorage. Losing it costs the skater a few taps, which is the right price
// for not having to sign in to bookmark a pond.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

const KEY = 'openice.saved';

type Listener = (ids: string[]) => void;

let ids: string[] | null = null;
const listeners = new Set<Listener>();

async function load(): Promise<string[]> {
  if (ids) return ids;
  try {
    const raw = await AsyncStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    ids = Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    ids = [];
  }
  return ids;
}

async function persist(next: string[]) {
  ids = next;
  for (const listener of listeners) listener(next);
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // In-memory state is already updated; the list just won't survive a restart.
  }
}

export async function toggleSaved(id: string): Promise<boolean> {
  const current = await load();
  const saved = current.includes(id);
  // Newest first, so the list reads as "what I'm thinking about".
  await persist(saved ? current.filter((x) => x !== id) : [id, ...current]);
  return !saved;
}

/**
 * The saved list, live. Every component using this re-renders together, so a
 * heart tapped on the detail screen is already filled when you go back.
 */
export function useSaved(): { saved: string[]; ready: boolean; toggle: (id: string) => void } {
  const [saved, setSaved] = useState<string[]>(ids ?? []);
  const [ready, setReady] = useState(ids !== null);

  useEffect(() => {
    let alive = true;
    load().then((list) => {
      if (!alive) return;
      setSaved(list);
      setReady(true);
    });

    const listener: Listener = (next) => setSaved(next);
    listeners.add(listener);
    return () => {
      alive = false;
      listeners.delete(listener);
    };
  }, []);

  const toggle = useCallback((id: string) => {
    void toggleSaved(id);
  }, []);

  return { saved, ready, toggle };
}
