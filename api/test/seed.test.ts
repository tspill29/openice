import { env } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';
// The seed is a plain node script, so nothing used to run its SQL except a
// release. These tests run it against real D1, which is the only place the
// statement-length limit and the cascade behave like production.
import { D1_MAX_STATEMENT_BYTES, seedSql, seedStatements } from '../scripts/seed-sql.mjs';

type Seeded = { id: string; name: string; [key: string]: unknown };

function rink(id: string, over: Partial<Seeded> = {}): Seeded {
  return {
    id,
    name: `Rink ${id}`,
    kind: 'flooded',
    lat: 44.9,
    lon: -93.2,
    city: 'Testville',
    region: 'MN',
    country: 'US',
    timezone: 'America/Chicago',
    status: 'open',
    cost: 'free',
    ...over,
  };
}

async function ids(): Promise<string[]> {
  const { results } = await env.DB.prepare('SELECT id FROM rink ORDER BY id').all<{ id: string }>();
  return (results ?? []).map((r) => r.id);
}

/**
 * Apply the seed the way a release does: read the ids the table holds, build the
 * statements against them, then one atomic batch.
 *
 * The read is part of the thing being tested, not test scaffolding -- it is what
 * tells the seed which rinks have left the dataset, and scripts/seed.mjs does
 * exactly this before it writes anything.
 */
async function apply(rinks: Seeded[], stamp: string): Promise<void> {
  const statements = seedStatements(rinks, stamp, await ids());
  await env.DB.batch(statements.map((sql) => env.DB.prepare(sql)));
}

async function stamps(): Promise<Record<string, string>> {
  const { results } = await env.DB.prepare('SELECT id, updated_at FROM rink').all<{
    id: string;
    updated_at: string;
  }>();
  return Object.fromEntries((results ?? []).map((r) => [r.id, r.updated_at]));
}

describe('seeding the rink table', () => {
  it('loads a dataset, and a second run removes what has left it', async () => {
    await apply([rink('a'), rink('b'), rink('c')], '2026-01-01T00:00:00.000Z');
    expect(await ids()).toEqual(['a', 'b', 'c']);

    await apply([rink('a', { name: 'Renamed' }), rink('c')], '2026-01-02T00:00:00.000Z');
    expect(await ids()).toEqual(['a', 'c']);

    const row = await env.DB.prepare('SELECT name, doc FROM rink WHERE id = ?')
      .bind('a')
      .first<{ name: string; doc: string }>();
    expect(row?.name).toBe('Renamed');
    // The API serves `doc` verbatim, so an upsert that refreshed the columns and
    // not the document would look fine here and be wrong in the app.
    expect((JSON.parse(row!.doc) as Seeded).name).toBe('Renamed');
  });

  // The search index is a second copy of name and city, rebuilt in the same
  // batch. Nothing else writes it, so if the seed ever stopped rebuilding it,
  // `/v1/rinks?q=` would keep answering from whatever the last release left --
  // finding rinks that are gone and missing every rink added since.
  it('rebuilds the search index, in name order, from what survived the delete', async () => {
    await apply(
      [rink('z', { name: 'Zamboni Pond' }), rink('a', { name: 'Aardvark Rink' })],
      '2026-03-01T00:00:00.000Z',
    );
    const indexed = async () => {
      const { results } = await env.DB.prepare(
        'SELECT rink_id, name FROM rink_fts ORDER BY rowid',
      ).all<{ rink_id: string; name: string }>();
      return (results ?? []).map((r) => r.name);
    };
    // Name order, not the order they were handed in: the endpoint pages by
    // rowid and would hand back the wrong page otherwise.
    expect(await indexed()).toEqual(['Aardvark Rink', 'Zamboni Pond']);

    await apply([rink('a', { name: 'Aardvark Oval' })], '2026-03-02T00:00:00.000Z');
    expect(await indexed()).toEqual(['Aardvark Oval']);
  });

  // The seed rewrites the whole table, so statistics taken when the directory
  // held 521 rinks describe a table that no longer exists. Without them SQLite
  // guesses between the four filter indexes in migration 0007 and guessed wrong
  // on every two-filter query measured -- a plan regression with no symptom
  // except the bill, which is why it is asserted here rather than left to the
  // release to get right.
  it('leaves the planner statistics describing the table it just wrote', async () => {
    await apply(
      [rink('a'), rink('b'), rink('c', { pickup: true })],
      '2026-04-01T00:00:00.000Z',
    );

    const stats = async () => {
      const { results } = await env.DB.prepare(
        "SELECT idx, stat FROM sqlite_stat1 WHERE tbl = 'rink' ORDER BY idx",
      ).all<{ idx: string; stat: string }>();
      return results ?? [];
    };

    // The first number in `stat` is the row count SQLite plans against.
    const rows = async (idx: string) =>
      Number((await stats()).find((r) => r.idx === idx)?.stat.split(' ')[0]);

    for (const idx of ['rink_kind_name_idx', 'rink_cost_name_idx', 'rink_lights_name_idx']) {
      expect(await rows(idx), idx).toBe(3);
    }

    // rink_pickup_name_idx is partial, and says so: one of the three rinks has
    // pickup confirmed, and the index counts that one. An index that had lost
    // its WHERE clause would say 3 here while still answering every query
    // correctly, which is the whole reason to look at the number.
    expect(await rows('rink_pickup_name_idx')).toBe(1);

    // And they follow the table down, rather than describing the old size.
    await apply([rink('a')], '2026-04-02T00:00:00.000Z');
    expect(await rows('rink_kind_name_idx')).toBe(1);
  });

  it('takes the reports of a removed rink with it, and leaves the others alone', async () => {
    await apply([rink('keep'), rink('drop')], '2026-02-01T00:00:00.000Z');
    for (const id of ['keep', 'drop']) {
      await env.DB.prepare(
        'INSERT INTO condition_report (id, rink_id, device_id, ice) VALUES (?, ?, ?, ?)',
      )
        .bind(`report-${id}`, id, crypto.randomUUID(), 'good')
        .run();
    }

    await apply([rink('keep')], '2026-02-02T00:00:00.000Z');

    const { results } = await env.DB.prepare('SELECT rink_id FROM condition_report').all<{
      rink_id: string;
    }>();
    expect((results ?? []).map((r) => r.rink_id)).toEqual(['keep']);
  });

  // The reason the upserts carry a WHERE at all. A release used to rewrite every
  // rink whether or not anything about it had changed, because the delete worked
  // by stamp and a row cannot be stamped without being written. At 1,253 rinks
  // that was 11,545 rows written against a free daily limit of 100,000, which
  // D1 has enforced with errors since September 2026 -- so the directory could
  // not have passed about 10,900 rinks without releases starting to fail.
  describe('writing only what changed', () => {
    it('leaves a rink that has not changed completely alone', async () => {
      await apply([rink('same'), rink('other')], '2026-07-01T00:00:00.000Z');
      const before = await stamps();

      await apply([rink('same'), rink('other')], '2026-07-02T00:00:00.000Z');

      // The stamp is the evidence: it is written by the same statement that
      // would have written the row, so an unchanged stamp means no write.
      expect(await stamps()).toEqual(before);
    });

    it('writes the rink that changed, and only that one', async () => {
      await apply([rink('a'), rink('b')], '2026-07-03T00:00:00.000Z');
      await apply([rink('a', { name: 'Now Called This' }), rink('b')], '2026-07-04T00:00:00.000Z');

      const after = await stamps();
      expect(after.a).toBe('2026-07-04T00:00:00.000Z');
      expect(after.b).toBe('2026-07-03T00:00:00.000Z');
    });

    // Why the guard compares every column instead of just `doc`. The other
    // columns are derived from the record by seed-sql.mjs, so a change to how
    // one of them is read would leave `doc` byte-identical while the column it
    // feeds went stale -- and `cost` is a browse filter, so a stale one means
    // the API answering with the wrong rinks.
    it('repairs a derived column even when the document is identical', async () => {
      await apply([rink('derived', { cost: 'free' })], '2026-07-05T00:00:00.000Z');
      // Exactly what a changed mapping would leave behind: the column wrong, the
      // document right.
      await env.DB.prepare("UPDATE rink SET cost = 'paid' WHERE id = ?").bind('derived').run();

      await apply([rink('derived', { cost: 'free' })], '2026-07-06T00:00:00.000Z');

      const row = await env.DB.prepare('SELECT cost, updated_at FROM rink WHERE id = ?')
        .bind('derived')
        .first<{ cost: string; updated_at: string }>();
      expect(row?.cost).toBe('free');
      expect(row?.updated_at).toBe('2026-07-06T00:00:00.000Z');
    });

    // `IS NOT`, not `<>`. pickup, stick_and_puck and lights are nullable, and
    // `1 <> NULL` is NULL rather than true, so with `<>` a rink whose amenity
    // went from unknown to confirmed would have compared as unchanged and never
    // been written -- the one case where the guard would have been silently
    // wrong rather than merely wasteful.
    it('writes an amenity that went from unknown to known', async () => {
      await apply([rink('amenity')], '2026-07-07T00:00:00.000Z');
      expect(
        (await env.DB.prepare('SELECT lights FROM rink WHERE id = ?').bind('amenity').first<{ lights: number | null }>())
          ?.lights,
      ).toBeNull();

      await apply([rink('amenity', { lights: true })], '2026-07-08T00:00:00.000Z');

      const row = await env.DB.prepare('SELECT lights, updated_at FROM rink WHERE id = ?')
        .bind('amenity')
        .first<{ lights: number; updated_at: string }>();
      expect(row?.lights).toBe(1);
      expect(row?.updated_at).toBe('2026-07-08T00:00:00.000Z');
    });

    it('chunks a large removal rather than writing one statement over the limit', () => {
      // A whole region leaving at once. The deletes name the departed ids, so
      // this is the one statement whose length depends on the data, and the old
      // id-list delete is the reason to check.
      const gone = Array.from({ length: 20000 }, (_, i) => `us-mn-some-fairly-long-rink-id-${i}`);
      const deletes = seedStatements([rink('left')], '2026-07-09T00:00:00.000Z', [...gone, 'left']).filter((s) =>
        s.startsWith('DELETE FROM rink WHERE id IN'),
      );

      expect(deletes.length).toBeGreaterThan(1);
      for (const sql of deletes) expect(sql.length).toBeLessThan(D1_MAX_STATEMENT_BYTES);
      // Every departed id is in exactly one of them, and nothing else is.
      const named = deletes.join('').match(/'[^']+'/g)!.map((s) => s.slice(1, -1));
      expect(named.sort()).toEqual([...gone].sort());
    });

    it('refuses to build a seed without being told what the table holds', () => {
      // Optional, this would have been a seed that adds and updates correctly
      // and never deletes anything -- a rink removed from the dataset staying in
      // the API forever, with nothing to notice it by.
      expect(() => seedStatements([rink('a')], '2026-07-10T00:00:00.000Z', undefined as never)).toThrow(
        /ids the table already holds/i,
      );
    });
  });

  it('refuses an empty dataset instead of emptying the table', () => {
    // The delete keeps only what this run stamped, so an empty list means every
    // rink and, by cascade, every report anybody ever filed.
    expect(() => seedStatements([], '2026-03-01T00:00:00.000Z', [])).toThrow(/empty dataset/i);
  });

  it('writes no statement that grows with the size of the dataset', () => {
    // This is the regression. The delete used to name every surviving id as a
    // literal -- 31 bytes a rink -- so it crossed D1's 100,000-byte statement
    // limit at about 3,200 rinks and took `npm run release` with it.
    const many = Array.from({ length: 5000 }, (_, i) => rink(`rink-${i}`));
    const few = Array.from({ length: 50 }, (_, i) => rink(`rink-${i}`));
    const longest = (rinks: Seeded[]) =>
      Math.max(...seedStatements(rinks, '2026-04-01T00:00:00.000Z', []).map((s) => s.length));

    expect(longest(many)).toBeLessThan(D1_MAX_STATEMENT_BYTES);
    // Within a hundred bytes of each other: what is left is the id width, not
    // the row count.
    expect(Math.abs(longest(many) - longest(few))).toBeLessThan(100);
  });

  it('says which rink is too big rather than letting D1 refuse the batch', () => {
    const huge = rink('bloated', { notes: 'x'.repeat(D1_MAX_STATEMENT_BYTES) });
    expect(() => seedSql([huge], '2026-05-01T00:00:00.000Z', [])).toThrow(/bloated.*D1 refuses/s);
  });

  it('produces statements D1 itself accepts', async () => {
    // The limit is checked by us; that the SQL parses at all is checked by D1.
    const sql = seedSql([rink('syntax', { name: "O'Brien's Pond", notes: null })], '2026-06-01T00:00:00.000Z', []);
    expect(sql.endsWith('\n')).toBe(true);
    await apply([rink('syntax', { name: "O'Brien's Pond" })], '2026-06-01T00:00:00.000Z');
    const row = await env.DB.prepare('SELECT name FROM rink WHERE id = ?').bind('syntax').first<{ name: string }>();
    expect(row?.name).toBe("O'Brien's Pond");
  });
});
