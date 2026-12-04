import { env, SELF } from 'cloudflare:test';
import { beforeEach, describe, expect, it } from 'vitest';
import { distanceMiles, seedRinks } from './helpers';
import { matchQuery } from '../src/index';

const DOWNTOWN = { lat: 44.9778, lon: -93.265 };

// `seedRinks` adds; it does not replace, and workerd keeps one database for the
// whole file. Most describes here live with that by giving their rinks
// distinctive names, but a test that asserts a WHOLE page -- which is the only
// way to check an order -- has to know what the page contains. So these clear
// first. Deleting `rink` is enough: `seedRinks` rebuilds the search index and
// the statistics from whatever is left.
async function onlyRinks(rinks: Parameters<typeof seedRinks>[0]): Promise<void> {
  await env.DB.prepare('DELETE FROM rink').run();
  await seedRinks(rinks);
}

// Distances from DOWNTOWN, roughly: Near 0.7mi, Mid 7mi, Far 35mi, Away 400mi.
const RINKS = [
  { id: 'far', name: 'Far Rink', lat: 45.4778, lon: -93.265, kind: 'pond', lights: true },
  { id: 'near', name: 'Near Rink', lat: 44.9878, lon: -93.265, kind: 'flooded', pickup: true },
  { id: 'away', name: 'Away Rink', lat: 44.9778, lon: -101.265, kind: 'flooded', region: 'SD' },
  { id: 'mid', name: 'Mid Rink', lat: 45.0778, lon: -93.265, kind: 'refrigerated', pickup: true, lights: true },
];

async function near(query: string) {
  const res = await SELF.fetch(
    `https://t/v1/rinks?near=${DOWNTOWN.lat},${DOWNTOWN.lon}&${query}`,
  );
  expect(res.status).toBe(200);
  return (await res.json()) as { count: number; rinks: { id: string; distance_mi: number }[] };
}

describe('GET /v1/rinks?near=', () => {
  beforeEach(() => seedRinks(RINKS));

  // The distance is computed in SQL now. This is the test that it is the same
  // haversine the app uses, not an approximation that happens to sort right.
  it('returns the true distance, agreeing with the app to two decimals', async () => {
    const { rinks } = await near('radius=500&limit=10');
    for (const got of rinks) {
      const seed = RINKS.find((r) => r.id === got.id)!;
      const expected = Number(distanceMiles(DOWNTOWN.lat, DOWNTOWN.lon, seed.lat, seed.lon).toFixed(2));
      expect(got.distance_mi).toBe(expected);
    }
  });

  it('orders by distance, nearest first', async () => {
    const { rinks } = await near('radius=500&limit=10');
    expect(rinks.map((r) => r.id)).toEqual(['near', 'mid', 'far', 'away']);
  });

  it('excludes anything beyond the radius', async () => {
    expect((await near('radius=10&limit=10')).rinks.map((r) => r.id)).toEqual(['near', 'mid']);
    expect((await near('radius=1&limit=10')).rinks.map((r) => r.id)).toEqual(['near']);
  });

  // `limit` is applied in SQL after the ordering. Applied before, this would
  // return an arbitrary rink rather than the closest one.
  it('applies limit to the nearest, not to an arbitrary slice', async () => {
    const { count, rinks } = await near('radius=500&limit=2');
    expect(count).toBe(2);
    expect(rinks.map((r) => r.id)).toEqual(['near', 'mid']);
  });

  // Every filter shifts the bind order of the distance parameters. Getting that
  // wrong returns plausible-looking wrong answers, so each one is checked, and
  // then two together.
  describe('combined with each filter', () => {
    it('region', async () => {
      expect((await near('radius=500&limit=10&region=SD')).rinks.map((r) => r.id)).toEqual(['away']);
    });

    it('kind', async () => {
      expect((await near('radius=500&limit=10&kind=flooded')).rinks.map((r) => r.id)).toEqual(['near', 'away']);
    });

    it('pickup', async () => {
      expect((await near('radius=500&limit=10&pickup=1')).rinks.map((r) => r.id)).toEqual(['near', 'mid']);
    });

    it('lights', async () => {
      expect((await near('radius=500&limit=10&lights=1')).rinks.map((r) => r.id)).toEqual(['mid', 'far']);
    });

    it('q, matching name', async () => {
      expect((await near('radius=500&limit=10&q=Mid')).rinks.map((r) => r.id)).toEqual(['mid']);
    });

    it('cost', async () => {
      expect((await near('radius=500&limit=10&cost=free')).rinks).toHaveLength(4);
    });

    it('two at once, with the distance still correct', async () => {
      const { rinks } = await near('radius=500&limit=10&pickup=1&lights=1');
      expect(rinks.map((r) => r.id)).toEqual(['mid']);
      const seed = RINKS.find((r) => r.id === 'mid')!;
      expect(rinks[0].distance_mi).toBe(
        Number(distanceMiles(DOWNTOWN.lat, DOWNTOWN.lon, seed.lat, seed.lon).toFixed(2)),
      );
    });
  });

  it('rejects a malformed or out-of-range origin', async () => {
    // `44.9,` and `,` are the ones worth having a test for. `Number('')` is 0,
    // so before this was fixed a client that lost half its coordinate got a
    // cheerful list of rinks near the Gulf of Guinea rather than an error.
    for (const bad of ['abc', '200,0', '0,200', '44.9', '44.9,', ',44.9', ',', 'a,b', '1,2,3']) {
      const res = await SELF.fetch(`https://t/v1/rinks?near=${encodeURIComponent(bad)}`);
      expect(res.status, `near=${JSON.stringify(bad)}`).toBe(400);
    }
  });

  it('treats an empty near= as no origin at all, not as an error', async () => {
    // Deliberate, and the one case that is not a 400: an absent value behaves
    // like an absent parameter, so the response is the plain name-sorted list.
    const res = await SELF.fetch('https://t/v1/rinks?near=&limit=10');
    expect(res.status).toBe(200);
    const { rinks } = (await res.json()) as { rinks: { name: string; distance_mi?: number }[] };
    expect(rinks.map((r) => r.name)).toEqual(['Away Rink', 'Far Rink', 'Mid Rink', 'Near Rink']);
    expect(rinks.every((r) => r.distance_mi === undefined)).toBe(true);
  });
});

describe('GET /v1/rinks without near', () => {
  beforeEach(() => seedRinks(RINKS));

  it('sorts by name and carries no distance', async () => {
    const res = await SELF.fetch('https://t/v1/rinks?limit=10');
    const { rinks } = (await res.json()) as { rinks: { name: string; distance_mi?: number }[] };
    expect(rinks.map((r) => r.name)).toEqual(['Away Rink', 'Far Rink', 'Mid Rink', 'Near Rink']);
    expect(rinks.every((r) => r.distance_mi === undefined)).toBe(true);
  });

  it('honours limit, and clamps it to the maximum', async () => {
    const two = await (await SELF.fetch('https://t/v1/rinks?limit=2')).json() as { count: number };
    expect(two.count).toBe(2);
    // 9999 is over MAX_LIMIT; it must not error, just cap.
    const lots = await (await SELF.fetch('https://t/v1/rinks?limit=9999')).json() as { count: number };
    expect(lots.count).toBe(4);
  });

  it('filters by region without a near origin', async () => {
    const { rinks } = await (await SELF.fetch('https://t/v1/rinks?region=SD')).json() as { rinks: { id: string }[] };
    expect(rinks.map((r) => r.id)).toEqual(['away']);
  });

  it('accepts a region with or without the country prefix', async () => {
    const bare = await (await SELF.fetch('https://t/v1/rinks?region=sd')).json() as { count: number };
    const full = await (await SELF.fetch('https://t/v1/rinks?region=US-SD')).json() as { count: number };
    expect(bare.count).toBe(1);
    expect(full.count).toBe(1);
  });
});

// Searching was `name LIKE '%q%' OR city LIKE '%q%'`, which no index can
// satisfy: production read all 521 rows for `q=memorial` to return 3, and all
// 521 for `q=zzzz` to return none. Migration 0006 put the words in an FTS5
// index instead. See api/migrations/0006_rink_search.sql for the measurements.
//
// The one behaviour change is that a term now matches the START of a word
// rather than anywhere inside one, so these tests say which is which.
describe('GET /v1/rinks?q=', () => {
  const SEARCH = [
    { id: 'maple', name: 'Maple Grove Pond', city: 'Maple Grove', lat: 45.07, lon: -93.45 },
    { id: 'memorial', name: 'Memorial Park Oval', city: 'Saint Paul', lat: 44.95, lon: -93.09 },
    { id: 'obrien', name: "O'Brien's Pond", city: 'Duluth', lat: 46.78, lon: -92.1 },
    { id: 'smith', name: 'Smith-Jones Arena', city: 'Bemidji', lat: 47.47, lon: -94.88 },
    { id: 'montreal', name: 'Patinoire Montréal', city: 'Montréal', region: 'QC', country: 'CA', lat: 45.5, lon: -73.56 },
  ];

  beforeEach(() => seedRinks(SEARCH));

  async function search(q: string): Promise<string[]> {
    const res = await SELF.fetch(`https://t/v1/rinks?limit=50&q=${encodeURIComponent(q)}`);
    expect(res.status, `q=${JSON.stringify(q)}`).toBe(200);
    const body = (await res.json()) as { count: number; rinks: { id: string }[] };
    expect(body.count).toBe(body.rinks.length);
    return body.rinks.map((r) => r.id);
  }

  it('finds a rink by a word in its name', async () => {
    expect(await search('maple')).toEqual(['maple']);
  });

  it('finds a word that is not the first one', async () => {
    expect(await search('park')).toEqual(['memorial']);
  });

  it('searches the city as well as the name', async () => {
    expect(await search('duluth')).toEqual(['obrien']);
  });

  it('matches a prefix, so half a word is enough', async () => {
    expect(await search('mem')).toEqual(['memorial']);
    expect(await search('bemi')).toEqual(['smith']);
  });

  // Several words are ANDed, which is what makes a second word narrow a search
  // rather than widen it.
  it('requires every word to match, in any order', async () => {
    expect(await search('memorial park')).toEqual(['memorial']);
    expect(await search('park memorial')).toEqual(['memorial']);
    expect(await search('memorial maple')).toEqual([]);
  });

  // The index tokenises on punctuation, so the query has to as well, or
  // "Smith-Jones" is findable by neither half.
  it('splits on punctuation the way the index did', async () => {
    expect(await search('jones')).toEqual(['smith']);
    expect(await search('brien')).toEqual(['obrien']);
  });

  it('ignores diacritics in both directions', async () => {
    expect(await search('montreal')).toEqual(['montreal']);
    expect(await search('Montréal')).toEqual(['montreal']);
  });

  it('is case-insensitive', async () => {
    expect(await search('MAPLE')).toEqual(['maple']);
  });

  // A word prefix, not a substring. This is the trade migration 0006 makes and
  // the only thing a user could notice.
  it('matches the start of a word, not the middle of one', async () => {
    expect(await search('aple')).toEqual([]);
  });

  // Everything below is about not handing user input to a query language.
  it('finds nothing for a query with no words in it, rather than everything', async () => {
    for (const empty of ['???', '--', '*', '()']) {
      expect(await search(empty), `q=${JSON.stringify(empty)}`).toEqual([]);
    }
  });

  // Not the same case, and the difference is on purpose: a blank box is not a
  // search. `near=` has had the same rule since it was written -- an absent
  // value behaves like an absent parameter.
  it('treats a blank q= as no search at all', async () => {
    expect(await search('   ')).toHaveLength((await search('')).length);
    expect(await search('')).toContain('memorial');
  });

  it('treats FTS5 syntax as text, not as syntax', async () => {
    // Each of these is an operator or a syntax error in an FTS5 MATCH
    // expression. Passed through, the first would be a 500 from a search box.
    for (const nasty of ['"', 'maple"', 'maple OR memorial', 'maple NOT grove', 'a:b', '^maple', 'NEAR(a b)', 'maple*)']) {
      expect(await search(nasty), `q=${JSON.stringify(nasty)}`).not.toContain('memorial');
    }
    // AND, OR and NOT are words, so a search for them finds rinks named after
    // them -- here, nothing -- instead of combining the terms around them.
    expect(await search('maple OR memorial')).toEqual([]);
  });

  it('combines with the other filters', async () => {
    expect(await search('pond')).toEqual(['maple', 'obrien']);
    const res = await SELF.fetch('https://t/v1/rinks?q=pond&region=MN&limit=50');
    const { rinks } = (await res.json()) as { rinks: { id: string }[] };
    expect(rinks.map((r) => r.id)).toEqual(['maple', 'obrien']);
    const ca = await SELF.fetch('https://t/v1/rinks?q=patinoire&region=QC&limit=50');
    expect(((await ca.json()) as { rinks: { id: string }[] }).rinks.map((r) => r.id)).toEqual(['montreal']);
  });

  it('returns results in name order, and honours limit', async () => {
    const res = await SELF.fetch('https://t/v1/rinks?q=pond&limit=1');
    const { count, rinks } = (await res.json()) as { count: number; rinks: { name: string }[] };
    expect(count).toBe(1);
    // 'Maple Grove Pond' sorts before "O'Brien's Pond".
    expect(rinks[0].name).toBe('Maple Grove Pond');
  });
});

// `matchQuery` is the only part of the search that is pure, and the part where
// a mistake is a 500 rather than a wrong answer. Tested directly as well as
// through the endpoint, because the endpoint cannot show what was sent.
describe('matchQuery', () => {
  it('quotes each word and makes it a prefix term', () => {
    expect(matchQuery('memorial park')).toBe('"memorial"* "park"*');
  });

  it('drops punctuation rather than escaping it', () => {
    expect(matchQuery("O'Brien's")).toBe('"o"* "brien"* "s"*');
    expect(matchQuery('Smith-Jones')).toBe('"smith"* "jones"*');
  });

  it('answers null when there is nothing to search for', () => {
    for (const empty of ['', '   ', '???', '***', '-']) expect(matchQuery(empty)).toBeNull();
  });

  // Bounded so a pasted paragraph cannot turn into a 400-term MATCH.
  it('keeps at most eight words', () => {
    const typed = Array.from({ length: 20 }, (_, i) => `w${i}`).join(' ');
    expect(matchQuery(typed)?.split(' ')).toHaveLength(8);
  });
});

// The listing is `ORDER BY name LIMIT ?`, and before migration 0005 nothing
// could satisfy that order: SQLite scanned, then built a temp B-tree to sort
// what it had read, so the work was proportional to the table rather than to
// the 50 rows asked for. Production reported 1042 rows read to return 50 of
// 521 rinks, and D1 bills rows read.
//
// Nothing about the ANSWERS changed, which is why this is a test about the
// plan. Dropping the index, or ordering by a column that has none, would leave
// every assertion in this file passing and quietly put the cost back.
describe('the listing orders from an index, not a sort', () => {
  async function planFor(sql: string): Promise<string> {
    const { results } = await env.DB.prepare(`EXPLAIN QUERY PLAN ${sql}`).all<{
      detail: string;
    }>();
    return (results ?? []).map((row) => row.detail).join(' | ');
  }

  it('walks rink_name_idx for an unfiltered page', async () => {
    const plan = await planFor('SELECT doc FROM rink ORDER BY name LIMIT 50');
    expect(plan).toContain('rink_name_idx');
    expect(plan).not.toContain('TEMP B-TREE');
  });

  it('gets the region filter and the order from one index', async () => {
    // rink_region_idx carries `name` as its last column for exactly this.
    const plan = await planFor(
      "SELECT doc FROM rink WHERE country = 'US' AND region = 'MN' ORDER BY name LIMIT 50",
    );
    expect(plan).toContain('rink_region_idx');
    expect(plan).not.toContain('TEMP B-TREE');
  });

  // The same argument for `q=`. Ordering the matches by name instead of by
  // rowid is a correct query that sorts every match into a temp B-tree: 94.91 ms
  // against 0.51 ms at 20,319 rinks for a term matching 13,806 of them.
  it('takes search matches from the index without sorting them', async () => {
    const plan = await planFor(
      `SELECT rink.doc FROM rink_fts f JOIN rink ON rink.id = f.rink_id
        WHERE f.rink_fts MATCH '"park"*' ORDER BY f.rowid LIMIT 50`,
    );
    expect(plan).toContain('VIRTUAL TABLE');
    expect(plan).not.toContain('TEMP B-TREE');
  });

  // And the invariant that makes ORDER BY rowid legitimate. Built in any other
  // order the index returns the right rinks on the wrong page, which no
  // assertion about the results of a small test would catch. SEARCH_REBUILD is
  // what the release runs, so this is a test of the release.
  // Migration 0008. `rating` and `flag` are both PRIMARY KEY (something,
  // device_id), so an index on just the first column duplicated one SQLite had
  // already made. The rating index was widened to carry `stars` so the
  // aggregate in getRink reads index entries and not table rows; the flag one
  // was dropped, because COUNT(*) needs no columns and the primary key's index
  // was already covering for it.
  //
  // Both are about which rows the query touches, which only a plan shows: the
  // answers were right before and are right after, so nothing else here would
  // notice either index going missing or coming back.
  it('answers the rating aggregate from the index alone', async () => {
    const plan = await planFor(
      "SELECT COUNT(*) AS n, ROUND(AVG(stars), 2) AS avg FROM rating WHERE rink_id = 'x'",
    );
    expect(plan).toContain('COVERING INDEX');
    expect(plan).toContain('rating_rink_stars_idx');
  });

  // Migration 0009 rebuilt `flag` as (target_kind, target_id, device_id) so one
  // table can flag a report, a review or a reply. The primary key's own index
  // still covers the hide gate's COUNT, which is the thing being asserted: the
  // column names changed and the reason there is no second index did not.
  it('counts flags from the primary key, with no second index to keep', async () => {
    const plan = await planFor(
      "SELECT COUNT(*) AS n FROM flag WHERE target_kind = 'report' AND target_id = 'x'",
    );
    expect(plan).toContain('COVERING INDEX');
    expect(plan).toContain('sqlite_autoindex_flag_1');
  });

  // And that the two really are gone, rather than still being maintained on
  // every write while the plans happen to prefer something else.
  it('keeps no index that duplicates a prefix of its primary key', async () => {
    const { results } = await env.DB.prepare(
      "SELECT name FROM sqlite_master WHERE type = 'index' AND name IN ('rating_rink_idx', 'flag_report_idx')",
    ).all<{ name: string }>();
    expect(results ?? []).toEqual([]);
  });

  // 0005 covered the order and the region filter; 0007 covers the other four.
  // A filter with no index of its own is checked row by row as SQLite walks
  // rink_name_idx, so the rows read are 50 / (the fraction that match) and a
  // selective filter reads the whole table: production answered `kind=pond`
  // with 35 rinks after reading all 1,211.
  it('gets each browse filter and the order from one index', async () => {
    for (const [filter, index] of [
      ["kind = 'pond'", 'rink_kind_name_idx'],
      ["cost = 'free'", 'rink_cost_name_idx'],
      ['lights = 1', 'rink_lights_name_idx'],
      ['pickup = 1', 'rink_pickup_name_idx'],
    ] as const) {
      const plan = await planFor(`SELECT doc FROM rink WHERE ${filter} ORDER BY name LIMIT 50`);
      expect(plan, filter).toContain(index);
      expect(plan, filter).not.toContain('TEMP B-TREE');
    }
  });

  // Four candidate indexes mean SQLite has to choose, and with no statistics it
  // guesses: `kind` and `lights` together drove from lights, read every lit rink
  // and returned none of them. The seed runs ANALYZE last for this, so the test
  // seeds the way a release does -- without that, this assertion would name the
  // wrong index and pass.
  it('drives a two-filter page from the more selective index', async () => {
    // Twelve lit rinks and one lit pond, so `kind` really is the selective side
    // and the assertion is about the planner rather than about this file's
    // accumulated fixtures.
    await onlyRinks([
      ...Array.from({ length: 12 }, (_, i) => ({
        id: `lit-${i}`,
        name: `Lit Rink ${i}`,
        lat: 45,
        lon: -93,
        kind: 'rink',
        lights: true,
      })),
      { id: 'pond-1', name: 'Only Pond', lat: 45, lon: -93, kind: 'pond', lights: true },
    ]);

    const plan = await planFor(
      "SELECT doc FROM rink WHERE kind = 'pond' AND lights = 1 ORDER BY name LIMIT 50",
    );
    expect(plan).toContain('rink_kind_name_idx');
  });

  it('numbers the search index in name order', async () => {
    await seedRinks([
      { id: 'z', name: 'Zamboni Pond', lat: 45, lon: -93 },
      { id: 'a', name: 'Aardvark Rink', lat: 45, lon: -93 },
      { id: 'm', name: 'Middle Rink', lat: 45, lon: -93 },
    ]);
    const { results } = await env.DB.prepare(
      'SELECT rowid, name FROM rink_fts ORDER BY rowid',
    ).all<{ rowid: number; name: string }>();
    const names = (results ?? []).map((row) => row.name);
    expect(names.length).toBeGreaterThan(3);
    expect(names).toEqual([...names].sort());
  });
});

// The indexes in 0007 are only correct if they return the same rinks in the
// same order as the scan they replaced. A composite index whose second column
// is not `name`, or a partial index whose WHERE clause does not match the
// filter, returns the right rinks on the wrong page -- and with a handful of
// test rinks a page is everything, so these pin the order explicitly rather
// than trusting that any page is the whole set.
describe('the browse filters', () => {
  beforeEach(() =>
    onlyRinks([
      { id: 'c', name: 'Cedar Pond', lat: 45, lon: -93, kind: 'pond', cost: 'free', lights: true, pickup: true },
      { id: 'a', name: 'Alder Pond', lat: 45, lon: -93, kind: 'pond', cost: 'paid', lights: false },
      { id: 'b', name: 'Birch Rink', lat: 45, lon: -93, kind: 'rink', cost: 'free', lights: true },
      { id: 'd', name: 'Dogwood Rink', lat: 45, lon: -93, kind: 'rink', cost: 'free', pickup: true },
    ]),
  );

  const names = async (query: string): Promise<string[]> => {
    const res = await SELF.fetch(`https://t/v1/rinks?${query}`);
    expect(res.status, query).toBe(200);
    const body = (await res.json()) as { rinks: { name: string }[] };
    return body.rinks.map((r) => r.name);
  };

  it('filters by kind, in name order', async () => {
    expect(await names('kind=pond')).toEqual(['Alder Pond', 'Cedar Pond']);
    expect(await names('kind=rink')).toEqual(['Birch Rink', 'Dogwood Rink']);
  });

  it('filters by cost, in name order', async () => {
    expect(await names('cost=free')).toEqual(['Birch Rink', 'Cedar Pond', 'Dogwood Rink']);
    expect(await names('cost=paid')).toEqual(['Alder Pond']);
  });

  // `lights=1` and `pickup=1` are the only values the API sends to SQL: unknown
  // is not a yes, so a NULL rink is excluded. Dogwood has no `lights` at all and
  // Alder has it false, and neither should appear.
  it('includes only confirmed lights and pickup', async () => {
    expect(await names('lights=1')).toEqual(['Birch Rink', 'Cedar Pond']);
    expect(await names('pickup=1')).toEqual(['Cedar Pond', 'Dogwood Rink']);
  });

  it('combines filters, in name order', async () => {
    expect(await names('kind=pond&cost=free')).toEqual(['Cedar Pond']);
    expect(await names('kind=rink&lights=1')).toEqual(['Birch Rink']);
    expect(await names('kind=pond&lights=1&pickup=1')).toEqual(['Cedar Pond']);
  });

  it('answers nothing, rather than everything, for a filter nothing matches', async () => {
    expect(await names('kind=arena')).toEqual([]);
    expect(await names('kind=pond&cost=donation')).toEqual([]);
  });

  // The partial index covers `pickup = 1` only, so an unfiltered page has to
  // come off rink_name_idx instead -- and must still carry the rinks the
  // partial index would have hidden.
  it('still lists the rinks the partial index does not cover', async () => {
    expect(await names('limit=50')).toEqual([
      'Alder Pond',
      'Birch Rink',
      'Cedar Pond',
      'Dogwood Rink',
    ]);
  });
});
