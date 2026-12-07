import { SELF, env } from 'cloudflare:test';
import { beforeEach, describe, expect, it } from 'vitest';
import { device, json, postReport, seedRinks } from './helpers';

const RINK = 'us-mn-keeper-rink';
const OTHER = 'us-mn-keeper-other';
const seed = () =>
  seedRinks([
    { id: RINK, name: 'Keeper Rink', lat: 44.9778, lon: -93.265 },
    { id: OTHER, name: 'Other Rink', lat: 44.98, lon: -93.27 },
  ]);

const CLAIM = { role: 'keeper', claim: 'I flood it most mornings before work.' };

/** File a claim and have a person approve it, which is the only way one is. */
async function approvedKeeper(rinkId = RINK, dev = device()): Promise<string> {
  const res = await SELF.fetch(`https://t/v1/rinks/${rinkId}/claim`, json(CLAIM, dev));
  if (res.status !== 201) throw new Error(`claim failed: ${res.status} ${await res.text()}`);
  await env.DB
    .prepare(
      "UPDATE rink_claim SET status = 'approved', decided_at = datetime('now') WHERE rink_id = ? AND device_id = ?",
    )
    .bind(rinkId, dev)
    .run();
  return dev;
}

describe('claiming a rink', () => {
  beforeEach(seed);

  it('lands as pending and grants nothing', async () => {
    const dev = device();
    const res = await SELF.fetch(`https://t/v1/rinks/${RINK}/claim`, json(CLAIM, dev));
    expect(res.status).toBe(201);
    expect(await res.json()).toMatchObject({ ok: true, status: 'pending' });

    // The rink page must not start calling this phone the keeper on its own say-so.
    const page = await (await SELF.fetch(`https://t/v1/rinks/${RINK}`)).json<{
      keeper: { kept: boolean; state: string | null };
    }>();
    expect(page.keeper).toEqual({ kept: false, state: null, state_at: null });
  });

  it('refuses a claim on a rink that is not there', async () => {
    const res = await SELF.fetch('https://t/v1/rinks/us-mn-nope/claim', json(CLAIM));
    expect(res.status).toBe(404);
  });

  it('insists on a role it knows and a claim with words in it', async () => {
    const bad = await SELF.fetch(
      `https://t/v1/rinks/${RINK}/claim`,
      json({ role: 'owner', claim: 'mine' }),
    );
    expect(bad.status).toBe(400);

    const blank = await SELF.fetch(
      `https://t/v1/rinks/${RINK}/claim`,
      json({ role: 'keeper', claim: '   ' }),
    );
    expect(blank.status).toBe(400);
  });

  it('lets a pending claim be written again, and keeps one row', async () => {
    const dev = device();
    await SELF.fetch(`https://t/v1/rinks/${RINK}/claim`, json(CLAIM, dev));
    const again = await SELF.fetch(
      `https://t/v1/rinks/${RINK}/claim`,
      json({ role: 'volunteer', claim: 'Part of the crew, not the one with the hose.' }, dev),
    );
    expect(again.status).toBe(201);

    const rows = await env.DB
      .prepare('SELECT role, claim FROM rink_claim WHERE rink_id = ? AND device_id = ?')
      .bind(RINK, dev)
      .all<{ role: string; claim: string }>();
    expect(rows.results).toHaveLength(1);
    expect(rows.results?.[0]?.role).toBe('volunteer');
  });

  // The upsert's WHERE is the whole point of this one: an approval that could be
  // re-edited afterwards would let somebody be approved for one claim and end up
  // holding a different one.
  it('will not rewrite a claim a person has already decided', async () => {
    const dev = await approvedKeeper();
    const res = await SELF.fetch(
      `https://t/v1/rinks/${RINK}/claim`,
      json({ role: 'staff', claim: 'Actually I am the parks department.' }, dev),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ status: 'approved' });

    const row = await env.DB
      .prepare('SELECT role, status FROM rink_claim WHERE rink_id = ? AND device_id = ?')
      .bind(RINK, dev)
      .first<{ role: string; status: string }>();
    expect(row).toMatchObject({ role: 'keeper', status: 'approved' });
  });

  it('tells a phone where it stands, and nobody else', async () => {
    const dev = await approvedKeeper();

    const mine = await SELF.fetch(`https://t/v1/rinks/${RINK}/claim`, {
      headers: { 'X-Device-Id': dev },
    });
    expect(mine.headers.get('cache-control')).toBe('no-store');
    expect(await mine.json()).toMatchObject({ status: 'approved', role: 'keeper' });

    const stranger = await SELF.fetch(`https://t/v1/rinks/${RINK}/claim`, {
      headers: { 'X-Device-Id': device() },
    });
    expect(await stranger.json()).toEqual({ status: 'none' });
  });

  it('charges the hour and then refuses', async () => {
    const dev = device();
    // Two is the budget; the third is the test.
    for (const rink of [RINK, OTHER]) {
      const res = await SELF.fetch(`https://t/v1/rinks/${rink}/claim`, json(CLAIM, dev));
      expect(res.status).toBe(201);
    }
    const third = await SELF.fetch(`https://t/v1/rinks/${RINK}/claim`, json(CLAIM, dev));
    expect(third.status).toBe(429);
  });

  it('does not charge the hour for a rink that is not there', async () => {
    const dev = device();
    for (let i = 0; i < 3; i += 1) {
      await SELF.fetch('https://t/v1/rinks/us-mn-nope/claim', json(CLAIM, dev));
    }
    // All three were 404s, so the budget is untouched and a real claim still works.
    const real = await SELF.fetch(`https://t/v1/rinks/${RINK}/claim`, json(CLAIM, dev));
    expect(real.status).toBe(201);
  });
});

describe('a built rink arriving with its claim', () => {
  beforeEach(seed);

  it('writes both rows, with the claim naming the submission', async () => {
    const dev = device();
    const res = await SELF.fetch(
      'https://t/v1/submissions',
      json(
        {
          kind: 'new',
          payload: { name: 'Back Forty Rink', city: 'Victor', region: 'CO' },
          terms_version: '1',
          claim: { role: 'builder', claim: 'I built it on our own pasture.' },
        },
        dev,
      ),
    );
    expect(res.status).toBe(201);
    const body = await res.json<{ id: string; claim: string | null }>();
    expect(body.claim).toBe('pending');

    const row = await env.DB
      .prepare('SELECT rink_id, submission_id, role, status FROM rink_claim WHERE device_id = ?')
      .bind(dev)
      .first<{ rink_id: string | null; submission_id: string; role: string; status: string }>();
    expect(row).toMatchObject({
      rink_id: null,
      submission_id: body.id,
      role: 'builder',
      status: 'pending',
    });
  });

  it('refuses a claim bolted onto a correction', async () => {
    const res = await SELF.fetch(
      'https://t/v1/submissions',
      json({
        kind: 'edit',
        rink_id: RINK,
        payload: { correction: 'The lights are gone.' },
        terms_version: '1',
        claim: { role: 'keeper', claim: 'and also it is mine' },
      }),
    );
    expect(res.status).toBe(400);
  });

  it('writes neither row when the terms are out of date', async () => {
    const dev = device();
    const res = await SELF.fetch(
      'https://t/v1/submissions',
      json(
        {
          kind: 'new',
          payload: { name: 'Nope Rink' },
          terms_version: '0.1',
          claim: { role: 'builder', claim: 'I built it.' },
        },
        dev,
      ),
    );
    expect(res.status).toBe(409);
    const n = await env.DB
      .prepare('SELECT COUNT(*) AS n FROM rink_claim WHERE device_id = ?')
      .bind(dev)
      .first<{ n: number }>();
    expect(n?.n).toBe(0);
  });
});

describe("the keeper's word", () => {
  beforeEach(seed);

  it('is refused with a 403 to anybody a person has not approved', async () => {
    // A pending claim is not an approved one, and that is the case worth testing.
    const dev = device();
    await SELF.fetch(`https://t/v1/rinks/${RINK}/claim`, json(CLAIM, dev));

    const res = await SELF.fetch(`https://t/v1/rinks/${RINK}/keeper`, json({ state: 'open' }, dev));
    expect(res.status).toBe(403);

    const stranger = await SELF.fetch(`https://t/v1/rinks/${RINK}/keeper`, json({ state: 'open' }));
    expect(stranger.status).toBe(403);
  });

  it('does not carry across rinks', async () => {
    const dev = await approvedKeeper(RINK);
    const res = await SELF.fetch(`https://t/v1/rinks/${OTHER}/keeper`, json({ state: 'open' }, dev));
    expect(res.status).toBe(403);
  });

  it('shows on the rink page, newest first', async () => {
    const dev = await approvedKeeper();

    for (const state of ['not_ready', 'flooding', 'open']) {
      const res = await SELF.fetch(`https://t/v1/rinks/${RINK}/keeper`, json({ state }, dev));
      expect(res.status, state).toBe(201);
      // created_at is a whole second, so without this the three rows share a
      // timestamp and "newest" is whatever SQLite feels like.
      await env.DB
        .prepare("UPDATE keeper_post SET created_at = datetime('now', ?) WHERE state = ?")
        .bind(`${['not_ready', 'flooding', 'open'].indexOf(state) - 3} hours`, state)
        .run();
    }

    const page = await (await SELF.fetch(`https://t/v1/rinks/${RINK}`)).json<{
      keeper: { kept: boolean; state: string | null; state_at: string | null };
    }>();
    expect(page.keeper.kept).toBe(true);
    expect(page.keeper.state).toBe('open');
    expect(page.keeper.state_at).toBeTruthy();

    // Append-only: the history is the point, so nothing was overwritten.
    const n = await env.DB
      .prepare('SELECT COUNT(*) AS n FROM keeper_post WHERE rink_id = ?')
      .bind(RINK)
      .first<{ n: number }>();
    expect(n?.n).toBe(3);
  });

  it('insists on a state it knows', async () => {
    const dev = await approvedKeeper();
    const res = await SELF.fetch(
      `https://t/v1/rinks/${RINK}/keeper`,
      json({ state: 'lovely' }, dev),
    );
    expect(res.status).toBe(400);
  });

  it('says a rink is kept even before the keeper has posted anything', async () => {
    await approvedKeeper();
    const page = await (await SELF.fetch(`https://t/v1/rinks/${RINK}`)).json<{
      keeper: { kept: boolean; state: string | null };
    }>();
    expect(page.keeper).toMatchObject({ kept: true, state: null });
  });
});

describe('badging the reports a keeper wrote', () => {
  beforeEach(seed);

  it('marks the keeper, leaves everybody else alone, and publishes no device id', async () => {
    const keeper = await approvedKeeper();
    await postReport(RINK, keeper);
    await postReport(RINK, device());

    const page = await (await SELF.fetch(`https://t/v1/rinks/${RINK}`)).json<{
      conditions: { from_keeper: number }[];
    }>();
    expect(page.conditions).toHaveLength(2);
    expect(page.conditions.filter((c) => c.from_keeper).length).toBe(1);
    expect(JSON.stringify(page)).not.toContain(keeper);
  });

  it('says the same thing in the full list as on the page', async () => {
    const keeper = await approvedKeeper();
    await postReport(RINK, keeper);

    const list = await (
      await SELF.fetch(`https://t/v1/rinks/${RINK}/conditions`)
    ).json<{ conditions: { from_keeper: number }[] }>();
    expect(list.conditions[0]?.from_keeper).toBe(1);
  });

  // A claim nobody has approved must not badge anything: this is the whole
  // reason the badge is a join against `status = 'approved'` and not against the
  // claim existing.
  it('ignores a pending claim', async () => {
    const dev = device();
    await SELF.fetch(`https://t/v1/rinks/${RINK}/claim`, json(CLAIM, dev));
    await postReport(RINK, dev);

    const page = await (await SELF.fetch(`https://t/v1/rinks/${RINK}`)).json<{
      conditions: { from_keeper: number }[];
    }>();
    expect(page.conditions[0]?.from_keeper).toBe(0);
  });
});
