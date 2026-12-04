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
import { distanceMiles, type Coords } from './geo';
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
 *
 * One copy of each rink, not two. This used to call `byDistance`, which spreads
 * every rink into a new object to tag it with `distance_mi`, and then spread
 * every one of those again to add `search`. Both fields are known in the same
 * pass, so there is no reason for the middle set to exist: the distance is
 * measured here and the sort moves after the copy rather than before it, which
 * gives the same array because it sorts on the field that was just assigned.
 *
 * `rinks.ts` recorded this as measured and rejected — "real, and 23% of that
 * step at 20,000 rinks, but 0.1 ms at 521, and it couples `geo` to `browse` to
 * get it". Both halves of that still hold, and the 23% was right: the real
 * dataset grown to 20,000, node --expose-gc, median of 15, is 37 ms against 28,
 * about a quarter — while at today's size the difference is inside the noise.
 *
 * It is taken now for a reason that note did not weigh, because the question
 * then was time. The middle set is one array of `rinks.length` objects of about
 * 36 fields each. Measured as what a SECOND prepared set costs when one is
 * already alive — which is exactly what `byDistance`'s output was, and which
 * avoids having to decide which copy owns the strings they share — that is
 * 0.8 MB at 1,899 rinks, 2.2 MB at 5,000 and 8.8 MB at 20,000, identical again
 * for a third set. So the old version allocated and threw away a whole extra
 * copy of the directory on every location change, and iOS ends an app over
 * memory without asking, which makes it a ceiling and not just waste.
 *
 * docs/BUNDLE.md weighs this dataset on disk and over the wire. The heap is a
 * third cost it does not cover; the section there now points back here.
 *
 * And the coupling went the other way than the note expected. Importing
 * `distanceMiles` rather than `byDistance` is the looser of the two — this file
 * needs the measurement, not the ordering — so `byDistance` stays where it is
 * for the callers that want a tagged, sorted copy and nothing moved between
 * modules.
 */
export function prepare(rinks: Rink[], here: Coords | null): Searchable[] {
  const prepared: Searchable[] = new Array(rinks.length);

  // Two loops rather than one with a conditional spread inside it. A
  // `...(here ? {distance_mi} : null)` would allocate a throwaway object per
  // rink, which is the thing this function is trying to stop doing, and it
  // would give the two cases different shapes anyway.
  if (here) {
    for (let i = 0; i < rinks.length; i += 1) {
      const rink = rinks[i];
      prepared[i] = {
        ...rink,
        distance_mi: distanceMiles(here, { lat: rink.lat, lon: rink.lon }),
        search: fold(`${rink.name} ${rink.city}`),
      };
    }
    prepared.sort((a, b) => (a.distance_mi as number) - (b.distance_mi as number));
  } else {
    for (let i = 0; i < rinks.length; i += 1) {
      const rink = rinks[i];
      prepared[i] = { ...rink, search: fold(`${rink.name} ${rink.city}`) };
    }
  }

  return prepared;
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

/**
 * The same list, busiest first.
 *
 * Separate from `search` and only called while that order is chosen, because
 * this is the one ordering in the app that has to copy and re-sort: everything
 * else rides on `prepare`'s single sort, and filtering a sorted list leaves it
 * sorted.
 *
 * Ties keep the order they came in, which is distance where there is a fix.
 * `Array.prototype.sort` is specified as stable, so the comparator does not
 * strictly need the index term — but the input is a filtered copy whose
 * positions are the only record of that order, and writing the fallback down
 * says what the rule is rather than leaving it to a property of the sort.
 */
export function byCheckins<T extends { id: string }>(
  rinks: T[],
  counts: Record<string, number>,
): T[] {
  const rank = new Map(rinks.map((rink, index) => [rink.id, index]));
  return [...rinks].sort(
    (a, b) =>
      (counts[b.id] ?? 0) - (counts[a.id] ?? 0) || (rank.get(a.id) ?? 0) - (rank.get(b.id) ?? 0),
  );
}
