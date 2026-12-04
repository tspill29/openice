import { SELF, env } from 'cloudflare:test';
import { beforeEach, describe, expect, it } from 'vitest';
import { device, json, seedRinks } from './helpers';

const RINK = 'us-mn-test-rink';
const seed = () => seedRinks([{ id: RINK, name: 'Test Rink', lat: 44.9778, lon: -93.265 }]);

describe('identity', () => {
  beforeEach(seed);

  // There are no accounts. A device id is the entire notion of who wrote what,
  // so a write without a usable one must not land.
  it('refuses a write with no device id', async () => {
    const res = await SELF.fetch(`https://t/v1/rinks/${RINK}/conditions`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ice: 'good' }),
    });
    expect(res.status).toBe(400);
  });

  it('refuses a device id that is not a UUID', async () => {
    for (const bad of ['', 'me', '123', 'not-a-uuid-at-all', '../../etc/passwd']) {
      const res = await SELF.fetch(`https://t/v1/rinks/${RINK}/conditions`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'X-Device-Id': bad },
        body: JSON.stringify({ ice: 'good' }),
      });
      expect(res.status, `device=${JSON.stringify(bad)}`).toBe(400);
    }
  });

  it('insists on a JSON content type', async () => {
    const res = await SELF.fetch(`https://t/v1/rinks/${RINK}/conditions`, {
      method: 'POST',
      headers: { 'X-Device-Id': device() },
      body: 'ice=good',
    });
    expect(res.status).toBe(415);
  });

  // `required` used to be checked before trimming, so whitespace passed the
  // check, trimmed to nothing and reached a NOT NULL column as null -- a 500
  // from a field the validator had just said was present. Every required field
  // in the Worker goes through the same helper, so all of them had it.
  it('rejects a required field that is only whitespace', async () => {
    const res = await SELF.fetch(`https://t/v1/rinks/${RINK}/conditions`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'X-Device-Id': device() },
      body: JSON.stringify({ ice: '   ' }),
    });
    expect(res.status).toBe(400);
  });

  it('rejects a body that is not valid JSON', async () => {
    const res = await SELF.fetch(`https://t/v1/rinks/${RINK}/conditions`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'X-Device-Id': device() },
      body: '{not json',
    });
    expect(res.status).toBe(400);
  });
});

describe('POST a condition report', () => {
  beforeEach(seed);

  it('accepts a minimal report and returns its id', async () => {
    const res = await SELF.fetch(`https://t/v1/rinks/${RINK}/conditions`, json({ ice: 'good' }));
    expect(res.status).toBe(201);
    const body = (await res.json()) as { ok: boolean; id: string };
    expect(body.ok).toBe(true);
    expect(body.id).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('requires ice, and only accepts the known values', async () => {
    expect((await SELF.fetch(`https://t/v1/rinks/${RINK}/conditions`, json({}))).status).toBe(400);
    expect(
      (await SELF.fetch(`https://t/v1/rinks/${RINK}/conditions`, json({ ice: 'lovely' }))).status,
    ).toBe(400);
    expect(
      (await SELF.fetch(`https://t/v1/rinks/${RINK}/conditions`, json({ ice: 'great' }))).status,
    ).toBe(201);
  });

  it('404s for a rink that does not exist', async () => {
    const res = await SELF.fetch('https://t/v1/rinks/no-such-rink/conditions', json({ ice: 'good' }));
    expect(res.status).toBe(404);
  });

  it('shows up in the rink detail and the conditions list', async () => {
    await SELF.fetch(`https://t/v1/rinks/${RINK}/conditions`, json({ ice: 'rough', crowd: 'busy' }));
    const detail = (await (await SELF.fetch(`https://t/v1/rinks/${RINK}`)).json()) as {
      conditions: { ice: string; crowd: string }[];
    };
    expect(detail.conditions[0]).toMatchObject({ ice: 'rough', crowd: 'busy' });
  });
});

describe('POST a rating', () => {
  beforeEach(seed);

  it('accepts 1 through 5', async () => {
    for (const stars of [1, 2, 3, 4, 5]) {
      const res = await SELF.fetch(`https://t/v1/rinks/${RINK}/rating`, json({ stars }));
      expect(res.status, `stars=${stars}`).toBe(200);
    }
  });

  it('rejects anything else', async () => {
    for (const stars of [0, 6, -1, 2.5, 'four', null]) {
      const res = await SELF.fetch(`https://t/v1/rinks/${RINK}/rating`, json({ stars }));
      expect(res.status, `stars=${JSON.stringify(stars)}`).toBe(400);
    }
  });

  // One rating per device: rating again replaces, it does not stack.
  it('upserts per device rather than counting twice', async () => {
    const dev = device();
    await SELF.fetch(`https://t/v1/rinks/${RINK}/rating`, json({ stars: 1 }, dev));
    await SELF.fetch(`https://t/v1/rinks/${RINK}/rating`, json({ stars: 5 }, dev));
    const detail = (await (await SELF.fetch(`https://t/v1/rinks/${RINK}`)).json()) as {
      rating: { count: number; average: number };
    };
    expect(detail.rating.count).toBe(1);
    expect(detail.rating.average).toBe(5);
  });
});

describe('POST a submission', () => {
  beforeEach(seed);

  const body = (extra: Record<string, unknown> = {}) => ({
    kind: 'new',
    payload: { name: 'A Pond', lat: 44.9, lon: -93.2 },
    terms_version: '1',
    ...extra,
  });

  it('accepts one under the current terms and keeps it pending', async () => {
    const res = await SELF.fetch('https://t/v1/submissions', json(body()));
    expect(res.status).toBe(201);
    const out = (await res.json()) as { status: string; message: string };
    // Nothing a stranger sends may go straight to the map.
    expect(out.status).toBe('pending');
    expect(out.message).toMatch(/person reviews/i);
  });

  it('refuses a submission with no terms version', async () => {
    const res = await SELF.fetch(
      'https://t/v1/submissions',
      json(body({ terms_version: undefined })),
    );
    expect(res.status).toBe(400);
  });

  // 409 rather than 400: the client is not wrong, it is stale, and the message
  // tells it which version to show.
  it('refuses terms the app has not shown', async () => {
    const res = await SELF.fetch('https://t/v1/submissions', json(body({ terms_version: '0' })));
    expect(res.status).toBe(409);
    expect(((await res.json()) as { error: string }).error).toMatch(/version 1/);
  });

  it('requires a payload object', async () => {
    expect(
      (await SELF.fetch('https://t/v1/submissions', json(body({ payload: undefined })))).status,
    ).toBe(400);
    expect(
      (await SELF.fetch('https://t/v1/submissions', json(body({ payload: 'a pond' })))).status,
    ).toBe(400);
  });

  it('rejects an oversized payload', async () => {
    const res = await SELF.fetch(
      'https://t/v1/submissions',
      json(body({ payload: { note: 'x'.repeat(9000) } })),
    );
    expect(res.status).toBe(400);
  });

  it('404s an edit that names a rink we do not have', async () => {
    const res = await SELF.fetch(
      'https://t/v1/submissions',
      json(body({ kind: 'edit', rink_id: 'no-such-rink' })),
    );
    expect(res.status).toBe(404);
  });

  it('requires a rink id when correcting', async () => {
    const res = await SELF.fetch('https://t/v1/submissions', json(body({ kind: 'edit' })));
    expect(res.status).toBe(400);
  });

  it('publishes the terms it expects, so a client can show them', async () => {
    const res = await SELF.fetch('https://t/v1/contributor-terms');
    expect(res.status).toBe(200);
    const out = (await res.json()) as { version: string };
    expect(out.version).toBe('1');
  });
});

// The budget is per device, per action, per hour. A fresh device id gets a
// fresh budget, which is what keeps these independent of each other.
describe('write budgets', () => {
  beforeEach(seed);

  it('refuses the seventh condition report from one device in an hour', async () => {
    const dev = device();
    for (let i = 0; i < 6; i += 1) {
      const res = await SELF.fetch(
        `https://t/v1/rinks/${RINK}/conditions`,
        json({ ice: 'good' }, dev),
      );
      expect(res.status, `report ${i + 1}`).toBe(201);
    }
    const over = await SELF.fetch(
      `https://t/v1/rinks/${RINK}/conditions`,
      json({ ice: 'good' }, dev),
    );
    expect(over.status).toBe(429);
  });

  it('does not charge one device for the writes of another', async () => {
    for (let i = 0; i < 6; i += 1) {
      await SELF.fetch(`https://t/v1/rinks/${RINK}/conditions`, json({ ice: 'good' }, device()));
    }
    const fresh = await SELF.fetch(
      `https://t/v1/rinks/${RINK}/conditions`,
      json({ ice: 'good' }, device()),
    );
    expect(fresh.status).toBe(201);
  });

  it('budgets each action separately', async () => {
    const dev = device();
    // Spend the ratings budget (4), then check conditions still work.
    for (let i = 0; i < 4; i += 1) {
      await SELF.fetch(`https://t/v1/rinks/${RINK}/rating`, json({ stars: 3 }, dev));
    }
    expect(
      (await SELF.fetch(`https://t/v1/rinks/${RINK}/rating`, json({ stars: 3 }, dev))).status,
    ).toBe(429);
    expect(
      (await SELF.fetch(`https://t/v1/rinks/${RINK}/conditions`, json({ ice: 'good' }, dev)))
        .status,
    ).toBe(201);
  });
});

// The check, the charge and the write are one batch now -- one round trip
// instead of three -- so nothing can be decided between them: each statement
// carries the condition that used to stop it. Which makes these the tests that
// matter, because a gate that silently stopped working would leave every test
// above still passing.
//
// Two rules, both observable: a 404 must not spend the device's budget, and a
// 429 must not write.
describe('a refusal leaves nothing behind', () => {
  beforeEach(seed);

  const spent = async (dev: string, action: string): Promise<number> => {
    const row = await env.DB.prepare(
      'SELECT COALESCE(SUM(n), 0) AS n FROM write_budget WHERE device_id = ? AND action = ?',
    )
      .bind(dev, action)
      .first<{ n: number }>();
    return row?.n ?? 0;
  };

  const reports = async (): Promise<number> => {
    const row = await env.DB.prepare('SELECT COUNT(*) AS n FROM condition_report').first<{ n: number }>();
    return row?.n ?? 0;
  };

  it('does not charge for a report against a rink that does not exist', async () => {
    const dev = device();
    for (let i = 0; i < 3; i += 1) {
      const res = await SELF.fetch('https://t/v1/rinks/nope/conditions', json({ ice: 'good' }, dev));
      expect(res.status).toBe(404);
    }
    expect(await spent(dev, 'condition')).toBe(0);

    // And the hour is still whole: six real reports, none of them refused.
    for (let i = 0; i < 6; i += 1) {
      const res = await SELF.fetch(`https://t/v1/rinks/${RINK}/conditions`, json({ ice: 'good' }, dev));
      expect(res.status, `report ${i + 1}`).toBe(201);
    }
  });

  it('does not charge for a rating against a rink that does not exist', async () => {
    const dev = device();
    expect((await SELF.fetch('https://t/v1/rinks/nope/rating', json({ stars: 3 }, dev))).status).toBe(404);
    expect(await spent(dev, 'rating')).toBe(0);
  });

  it('does not charge for a correction to a rink that does not exist', async () => {
    const dev = device();
    const res = await SELF.fetch(
      'https://t/v1/submissions',
      json({ kind: 'edit', rink_id: 'nope', payload: { name: 'x' }, terms_version: '1' }, dev),
    );
    expect(res.status).toBe(404);
    expect(await spent(dev, 'submission')).toBe(0);
  });

  it('writes nothing once the budget is spent', async () => {
    const dev = device();
    for (let i = 0; i < 6; i += 1) {
      await SELF.fetch(`https://t/v1/rinks/${RINK}/conditions`, json({ ice: 'good' }, dev));
    }
    expect(await reports()).toBe(6);

    const over = await SELF.fetch(`https://t/v1/rinks/${RINK}/conditions`, json({ ice: 'rough' }, dev));
    expect(over.status).toBe(429);
    // The seventh is refused, so the sixth is still the newest thing there.
    expect(await reports()).toBe(6);
    const latest = await env.DB.prepare(
      'SELECT ice FROM condition_report ORDER BY created_at DESC LIMIT 1',
    ).first<{ ice: string }>();
    expect(latest?.ice).toBe('good');
  });

  it('leaves the rating it already had when the budget is spent', async () => {
    const dev = device();
    for (let i = 0; i < 4; i += 1) {
      await SELF.fetch(`https://t/v1/rinks/${RINK}/rating`, json({ stars: 3 }, dev));
    }
    // A rating is an upsert, so a refusal that wrote anyway would overwrite the
    // one the device had -- the one case where losing the gate changes an
    // existing row rather than adding one.
    const over = await SELF.fetch(`https://t/v1/rinks/${RINK}/rating`, json({ stars: 5 }, dev));
    expect(over.status).toBe(429);
    const row = await env.DB.prepare('SELECT stars FROM rating WHERE device_id = ?')
      .bind(dev)
      .first<{ stars: number }>();
    expect(row?.stars).toBe(3);
  });

  it('still charges for a new rink, which has nothing to check', async () => {
    const dev = device();
    for (let i = 0; i < 3; i += 1) {
      const res = await SELF.fetch(
        'https://t/v1/submissions',
        json({ kind: 'new', payload: { name: 'Somewhere' }, terms_version: '1' }, dev),
      );
      expect(res.status, `submission ${i + 1}`).toBe(201);
    }
    expect(await spent(dev, 'submission')).toBe(3);
    const over = await SELF.fetch(
      'https://t/v1/submissions',
      json({ kind: 'new', payload: { name: 'Somewhere' }, terms_version: '1' }, dev),
    );
    expect(over.status).toBe(429);
  });
});

// Validation runs before the rink lookup so a malformed body costs no D1 round
// trip. That makes 400 win over 404 when both apply, which these pin down --
// the body is wrong whichever rink it names, and that is the more useful answer.
describe('400 beats 404 when the body is also wrong', () => {
  beforeEach(seed);

  it('answers 400 for a bad condition against a rink that does not exist', async () => {
    const res = await SELF.fetch(
      'https://t/v1/rinks/no-such-rink/conditions',
      json({ ice: 'lovely' }),
    );
    expect(res.status).toBe(400);
  });

  it('answers 400 for a bad rating against a rink that does not exist', async () => {
    const res = await SELF.fetch('https://t/v1/rinks/no-such-rink/rating', json({ stars: 99 }));
    expect(res.status).toBe(400);
  });

  // Still 404 when the body itself is fine, which is the common case.
  it('still answers 404 when only the rink is missing', async () => {
    expect(
      (await SELF.fetch('https://t/v1/rinks/no-such-rink/conditions', json({ ice: 'good' })))
        .status,
    ).toBe(404);
    expect(
      (await SELF.fetch('https://t/v1/rinks/no-such-rink/rating', json({ stars: 3 }))).status,
    ).toBe(404);
  });
});
