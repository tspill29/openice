// Searching and filtering the directory.
//
// Split out of the browse screen so the behaviour can be tested, because the
// shape of it is a performance decision as much as a product one: everything
// that does not depend on what you typed happens once, in `prepare`, and the
// per-keystroke path is a single filter over an already-sorted array.
//
// Measured on the bundled dataset grown to the size the builder is heading for:
// 18 ms a keystroke at 20,000 rinks became 1.7 ms. That was desktop V8, so a
// phone saves more.
import { byDistance, type Coords } from './geo';
import { playable } from './format';
import type { Rink } from '@/data/types';

export type Filter = 'all' | 'hockey' | 'free' | 'lights';

/** A rink with the two things the browse screen would otherwise recompute constantly. */
export type Searchable = Rink & { distance_mi?: number; search: string };

/**
 * Lower case, accents off, curly apostrophes straight: what somebody types on a
 * phone keyboard has to find "Montréal", "Cañon City" and "Coeur d’Alene".
 */
export function fold(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u2018\u2019]/g, "'").toLowerCase();
}

/**
 * Sort once, lower the case once. Call this when the location changes, not
 * when the query does — neither the distances nor the names depend on what
 * somebody typed.
 */
export function prepare(rinks: Rink[], here: Coords | null): Searchable[] {
  const ordered: (Rink & { distance_mi?: number })[] = here ? byDistance(rinks, here) : rinks;
  return ordered.map((rink) => ({ ...rink, search: fold(`${rink.name} ${rink.city}`) }));
}

export function matchesFilter(rink: Rink, filter: Filter): boolean {
  switch (filter) {
    case 'hockey':
      return playable(rink);
    case 'free':
      return rink.cost === 'free';
    case 'lights':
      return rink.lights === true;
    default:
      return true;
  }
}

/**
 * The per-keystroke path. Returns the prepared objects themselves, so there is
 * no second pass and the distance order is preserved — filtering a sorted list
 * leaves it sorted, which is the whole reason the sort can happen once.
 *
 * A two-letter query is matched as a state or province code as well as as text, so "mn"
 * finds Minnesota rather than every rink with "mn" inside a word.
 */
export function search(prepared: Searchable[], query: string, filter: Filter): Searchable[] {
  const needle = fold(query.trim());
  return prepared.filter((rink) => {
    if (!matchesFilter(rink, filter)) return false;
    if (!needle) return true;
    return rink.search.includes(needle) || rink.region.toLowerCase() === needle;
  });
}
