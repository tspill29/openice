import { SELF, env } from 'cloudflare:test';
import { beforeEach, describe, expect, it } from 'vitest';
import { device, json, jpeg, postReport, seedRinks } from './helpers';
import { sweepOrphanedRows } from '../src/index';

const RINK = 'us-mn-social-rink';
const OTHER = 'us-mn-social-other';
const seed = () =>
  seedRinks([
    { id: RINK, name: 'Social Rink', lat: 44.9778, lon: -93.265 },
    { id: OTHER, name: 'Other Rink', lat: 44.98, lon: -93.27 },
  ]);

const today = () => new Date().toISOString().slice(0, 10);

/** Write a review and return its id, which is what a photo or a reply needs. */
async function postReview(rinkId: string, text = 'Good sheet, bad parking', dev = device()) {
  const res = await SELF.fetch(
    `https://t/v1/rinks/${rinkId}/rating`,
    json({ stars: 4, review: text }, dev),
  );
  if (res.status !== 200) throw new Error(`review failed: ${res.status} ${await res.text()}`);
  return ((await res.json()) as { id: string }).id;
}

describe('check-ins', () => {
  beforeEach(seed);

  it('counts one skater, however many times they tap', async () => {
    const dev = device();
    for (let i = 0; i < 3; i += 1) {
      const res = await SELF.fetch(
        `https://t/v1/rinks/${RINK}/checkin`,
        json({ day: today(), skated: true }, dev),
      );
      expect(res.status, `tap ${i + 1}`).toBe(200);
    }

    // Three taps, one skater. The primary key is what makes this true, so this
    // is a test of the schema as much as of the handler.
    const rows = await env.DB.prepare('SELECT COUNT(*) AS n FROM checkin WHERE rink_id = ?')
      .bind(RINK)
      .first<{ n: number }>();
    expect(rows?.n).toBe(1);
  });

  it('adds up different phones on the rink page', async () => {
    for (let i = 0; i < 3; i += 1) {
      await SELF.fetch(`https://t/v1/rinks/${RINK}/checkin`, json({ day: today(), skated: i < 2 }));
    }
    const body = await (await SELF.fetch(`https://t/v1/rinks/${RINK}`)).json<{
      checkins: { week: number; skated: number };
    }>();
    expect(body.checkins.week).toBe(3);
    // Two of the three said they got on the ice.
    expect(body.checkins.skated).toBe(2);
  });

  // The day is the client's, because only the client knows what day it is where
  // the rink is -- but a clock that is wrong by years would sit in every "this
  // week" count forever.
  it('refuses a day that is not about now', async () => {
    for (const day of ['2031-01-01', '1999-12-31', 'tomorrow', '2026-1-1']) {
      const res = await SELF.fetch(`https://t/v1/rinks/${RINK}/checkin`, json({ day }));
      expect(res.status, `day=${day}`).toBe(400);
    }
  });

  it('refuses a check-in at a rink that does not exist', async () => {
    const res = await SELF.fetch('https://t/v1/rinks/us-xx-nowhere/checkin', json({ day: today() }));
    expect(res.status).toBe(404);
  });

  it('ranks rinks by check-ins without sending the rinks back', async () => {
    await SELF.fetch(`https://t/v1/rinks/${RINK}/checkin`, json({ day: today() }));
    await SELF.fetch(`https://t/v1/rinks/${RINK}/checkin`, json({ day: today() }));
    await SELF.fetch(`https://t/v1/rinks/${OTHER}/checkin`, json({ day: today() }));

    const body = await (await SELF.fetch('https://t/v1/checkins')).json<{
      counts: Record<string, number>;
    }>();
    expect(body.counts[RINK]).toBe(2);
    expect(body.counts[OTHER]).toBe(1);
    // A rink nobody checked into is absent, not zero: the client has every rink
    // already and does not need them listed to learn they are quiet.
    expect(Object.keys(body.counts)).toHaveLength(2);
  });
});

describe('reviews', () => {
  beforeEach(seed);

  it('hands back an id so the writer can attach a photo', async () => {
    const id = await postReview(RINK);
    expect(id).toMatch(/^[0-9a-f-]{36}$/);

    const res = await SELF.fetch(`https://t/v1/reviews/${id}/photo`, {
      method: 'POST',
      headers: { 'content-type': 'image/jpeg', 'X-Device-Id': device() },
      body: jpeg(),
    });
    // Somebody else's review is not yours to illustrate.
    expect(res.status).toBe(403);
  });

  it('keeps the id when the writer rewrites the review', async () => {
    const dev = device();
    const first = await postReview(RINK, 'First go', dev);
    const second = await postReview(RINK, 'Thought about it more', dev);
    // Replies hang off this id. Reassigning it would orphan every one of them.
    expect(second).toBe(first);
  });

  it('lists reviews with words and leaves bare stars to the average', async () => {
    await postReview(RINK, 'Lovely ice');
    const silent = device();
    await SELF.fetch(`https://t/v1/rinks/${RINK}/rating`, json({ stars: 2 }, silent));

    const body = await (await SELF.fetch(`https://t/v1/rinks/${RINK}`)).json<{
      reviews: { review: string }[];
      rating: { count: number; average: number };
    }>();
    expect(body.reviews).toHaveLength(1);
    expect(body.reviews[0].review).toBe('Lovely ice');
    // The silent two stars is still a vote: counted, just not quoted.
    expect(body.rating.count).toBe(2);
    expect(body.rating.average).toBe(3);
  });

  it('takes a hidden review out of the average as well as out of the list', async () => {
    const id = await postReview(RINK, 'Something unrepeatable');
    await postReview(RINK, 'Fine', device());
    await env.DB.prepare('UPDATE rating SET hidden = 1 WHERE id = ?').bind(id).run();

    const body = await (await SELF.fetch(`https://t/v1/rinks/${RINK}`)).json<{
      reviews: unknown[];
      rating: { count: number };
    }>();
    expect(body.reviews).toHaveLength(1);
    // An average that still counts content we took down is moderation that did
    // not happen.
    expect(body.rating.count).toBe(1);
  });
});

describe('replies', () => {
  beforeEach(seed);

  it('replies to a report and to a review, and says which is which', async () => {
    const report = await postReport(RINK);
    const review = await postReview(RINK);

    expect(
      (await SELF.fetch(`https://t/v1/conditions/${report}/comments`, json({ body: 'Still true?' })))
        .status,
    ).toBe(201);
    expect(
      (await SELF.fetch(`https://t/v1/reviews/${review}/comments`, json({ body: 'Agreed' })))
        .status,
    ).toBe(201);

    const body = await (await SELF.fetch(`https://t/v1/rinks/${RINK}`)).json<{
      replies: { target_kind: string; target_id: string; body: string }[];
    }>();
    expect(body.replies).toHaveLength(2);
    expect(body.replies.find((r) => r.target_kind === 'report')?.target_id).toBe(report);
    expect(body.replies.find((r) => r.target_kind === 'review')?.target_id).toBe(review);
  });

  it('will not reply to a reply', async () => {
    const report = await postReport(RINK);
    const res = await SELF.fetch(`https://t/v1/conditions/${report}/comments`, json({ body: 'Hi' }));
    const { id } = await res.json<{ id: string }>();

    // One level deep is a missing route and a schema CHECK, not a rule written
    // down and hoped for.
    const nested = await SELF.fetch(`https://t/v1/comments/${id}/comments`, json({ body: 'Hi' }));
    expect(nested.status).toBe(404);
  });

  it('refuses a reply with nothing in it', async () => {
    const report = await postReport(RINK);
    for (const body of [{}, { body: '' }, { body: '   ' }]) {
      const res = await SELF.fetch(`https://t/v1/conditions/${report}/comments`, json(body));
      expect(res.status, JSON.stringify(body)).toBe(400);
    }
  });

  it('closes the conversation under a report that flags took down', async () => {
    const report = await postReport(RINK);
    await env.DB.prepare('UPDATE condition_report SET hidden = 1 WHERE id = ?').bind(report).run();

    const res = await SELF.fetch(`https://t/v1/conditions/${report}/comments`, json({ body: 'Me too' }));
    expect(res.status).toBe(404);
  });

  it('hides the replies to a report that was hidden after they were written', async () => {
    const report = await postReport(RINK);
    await SELF.fetch(`https://t/v1/conditions/${report}/comments`, json({ body: 'Visible for now' }));
    await env.DB.prepare('UPDATE condition_report SET hidden = 1 WHERE id = ?').bind(report).run();

    const body = await (await SELF.fetch(`https://t/v1/rinks/${RINK}`)).json<{ replies: unknown[] }>();
    expect(body.replies).toHaveLength(0);
  });
});

describe('one flag table over three kinds', () => {
  beforeEach(seed);

  const flag = (where: string, id: string, dev = device()) =>
    SELF.fetch(`https://t/v1/${where}/${id}/flag`, json({ reason: 'offensive' }, dev));

  const hiddenOf = async (table: string, id: string) =>
    (
      await env.DB.prepare(`SELECT hidden FROM ${table} WHERE id = ?`).bind(id).first<{ hidden: number }>()
    )?.hidden;

  it('hides a review at the threshold, like a report', async () => {
    const id = await postReview(RINK, 'Unpleasant');
    expect((await flag('reviews', id)).status).toBe(200);
    expect(await hiddenOf('rating', id)).toBe(0);
    expect((await flag('reviews', id)).status).toBe(200);
    expect(await hiddenOf('rating', id)).toBe(1);
  });

  it('hides a reply at the threshold, like a report', async () => {
    const report = await postReport(RINK);
    const res = await SELF.fetch(`https://t/v1/conditions/${report}/comments`, json({ body: 'Nasty' }));
    const { id } = await res.json<{ id: string }>();

    expect((await flag('comments', id)).status).toBe(200);
    expect(await hiddenOf('comment', id)).toBe(0);
    expect((await flag('comments', id)).status).toBe(200);
    expect(await hiddenOf('comment', id)).toBe(1);
  });

  it('counts one flag per device, whatever the kind', async () => {
    const id = await postReview(RINK, 'Unpleasant');
    const dev = device();
    await flag('reviews', id, dev);
    await flag('reviews', id, dev);
    // Flagging twice is not agreeing with yourself.
    expect(await hiddenOf('rating', id)).toBe(0);
  });

  it('puts all three kinds in the one review queue', async () => {
    const report = await postReport(RINK);
    const review = await postReview(RINK, 'Unpleasant');
    const replyRes = await SELF.fetch(
      `https://t/v1/conditions/${report}/comments`,
      json({ body: 'Nasty' }),
    );
    const { id: reply } = await replyRes.json<{ id: string }>();

    for (const [where, id] of [['conditions', report], ['reviews', review], ['comments', reply]]) {
      await flag(where, id);
      await flag(where, id);
    }

    const { results } = await env.DB.prepare('SELECT kind, excerpt FROM flagged_queue').all<{
      kind: string;
      excerpt: string | null;
    }>();
    expect(new Set((results ?? []).map((r) => r.kind))).toEqual(
      new Set(['report', 'review', 'comment']),
    );
  });

  it('404s on an unknown kind rather than guessing', async () => {
    const res = await SELF.fetch(`https://t/v1/widgets/${crypto.randomUUID()}/flag`, json({}));
    expect(res.status).toBe(404);
  });
});

describe('the nightly orphan sweep', () => {
  beforeEach(seed);

  // `flag` and `comment` name their target across three tables, so neither can
  // have the foreign key that used to cascade them away. The seed deletes a
  // rink that has left the dataset and takes its reports with it, so something
  // has to collect what was attached to them.
  it('clears flags and replies whose target the seed deleted', async () => {
    const report = await postReport(RINK);
    const review = await postReview(RINK);
    await SELF.fetch(`https://t/v1/conditions/${report}/comments`, json({ body: 'Hello' }));
    await SELF.fetch(`https://t/v1/reviews/${review}/comments`, json({ body: 'Hello' }));
    await SELF.fetch(`https://t/v1/conditions/${report}/flag`, json({ reason: 'wrong' }));

    // What `npm run seed` does to a rink that is no longer in the dataset.
    await env.DB.prepare('DELETE FROM rink WHERE id = ?').bind(RINK).run();

    const swept = await sweepOrphanedRows(env);
    expect(swept).toBeGreaterThan(0);
    for (const table of ['flag', 'comment']) {
      const left = await env.DB.prepare(`SELECT COUNT(*) AS n FROM ${table}`).first<{ n: number }>();
      expect(left?.n, table).toBe(0);
    }
  });

  it('leaves alone a flag whose target is still there', async () => {
    const report = await postReport(RINK);
    await SELF.fetch(`https://t/v1/conditions/${report}/flag`, json({ reason: 'wrong' }));

    expect(await sweepOrphanedRows(env)).toBe(0);
    const left = await env.DB.prepare('SELECT COUNT(*) AS n FROM flag').first<{ n: number }>();
    expect(left?.n).toBe(1);
  });
});
