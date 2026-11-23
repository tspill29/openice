import { SELF } from 'cloudflare:test';
import { beforeEach, describe, expect, it } from 'vitest';
import { device, jpeg, json, postReport, seedRinks } from './helpers';

const RINK = 'us-mn-test-rink';

async function flag(reportId: string, dev = device(), reason = 'wrong') {
  return SELF.fetch(`https://t/v1/conditions/${reportId}/flag`, json({ reason }, dev));
}

async function visibleReports(): Promise<unknown[]> {
  const res = await SELF.fetch(`https://t/v1/rinks/${RINK}/conditions`);
  return ((await res.json()) as { conditions: unknown[] }).conditions;
}

// Guideline 1.2: user content has to be reportable and reports have to do
// something. These tests are the evidence that they do.
describe('flagging a condition report', () => {
  beforeEach(() => seedRinks([{ id: RINK, name: 'Test Rink', lat: 44.9778, lon: -93.265 }]));

  it('leaves the report visible after a single flag', async () => {
    const id = await postReport(RINK);
    expect(await flag(id)).toMatchObject({ status: 200 });
    expect(await visibleReports()).toHaveLength(1);
  });

  it('hides it once two different devices flag it', async () => {
    const id = await postReport(RINK);
    await flag(id, device());
    await flag(id, device());
    expect(await visibleReports()).toHaveLength(0);
  });

  it('does not let one device reach the threshold by flagging twice', async () => {
    const id = await postReport(RINK);
    const same = device();
    await flag(id, same, 'wrong');
    await flag(id, same, 'spam');
    // The second is an upsert of the first, not a second vote.
    expect(await visibleReports()).toHaveLength(1);
  });

  it('hides it from the rink detail too, not just the list', async () => {
    const id = await postReport(RINK);
    await flag(id, device());
    await flag(id, device());
    const res = await SELF.fetch(`https://t/v1/rinks/${RINK}`);
    const body = (await res.json()) as { conditions: unknown[] };
    expect(body.conditions).toHaveLength(0);
  });

  it('never reveals how many others have flagged it', async () => {
    const id = await postReport(RINK);
    const res = await flag(id, device());
    const body = await res.text();
    expect(body).not.toMatch(/\b[0-9]+\b/);
  });

  it('404s on a report that does not exist', async () => {
    expect((await flag(crypto.randomUUID())).status).toBe(404);
  });

  it('rejects a reason it does not recognise', async () => {
    const id = await postReport(RINK);
    expect((await flag(id, device(), 'because-i-say-so')).status).toBe(400);
  });
});

// The photos bucket is private precisely so that hiding a report hides its
// photo. If this ever passes through a public URL instead, the moderation is
// decorative.
describe('photos follow their report', () => {
  beforeEach(() => seedRinks([{ id: RINK, name: 'Test Rink', lat: 44.9778, lon: -93.265 }]));

  async function reportWithPhoto(): Promise<{ reportId: string; url: string; dev: string }> {
    const dev = device();
    const reportId = await postReport(RINK, dev);
    const res = await SELF.fetch(`https://t/v1/conditions/${reportId}/photo`, {
      method: 'POST',
      headers: { 'content-type': 'image/jpeg', 'X-Device-Id': dev },
      body: jpeg(),
    });
    expect(res.status).toBe(201);
    const { photo_url } = (await res.json()) as { photo_url: string };
    return { reportId, url: photo_url, dev };
  }

  it('serves the photo while the report is visible', async () => {
    const { url } = await reportWithPhoto();
    const res = await SELF.fetch(`https://t${url}`);
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toBe('image/jpeg');
  });

  it('404s the photo once the report is hidden', async () => {
    const { reportId, url } = await reportWithPhoto();
    await flag(reportId, device());
    await flag(reportId, device());
    const res = await SELF.fetch(`https://t${url}`);
    expect(res.status).toBe(404);
  });

  it('refuses a photo that is not JPEG', async () => {
    const dev = device();
    const reportId = await postReport(RINK, dev);
    const res = await SELF.fetch(`https://t/v1/conditions/${reportId}/photo`, {
      method: 'POST',
      headers: { 'content-type': 'image/jpeg', 'X-Device-Id': dev },
      body: new Uint8Array([0x89, 0x50, 0x4e, 0x47]), // PNG
    });
    expect(res.status).toBe(415);
  });

  it('refuses an empty body', async () => {
    const dev = device();
    const reportId = await postReport(RINK, dev);
    const res = await SELF.fetch(`https://t/v1/conditions/${reportId}/photo`, {
      method: 'POST',
      headers: { 'content-type': 'image/jpeg', 'X-Device-Id': dev },
      body: new Uint8Array(0),
    });
    expect(res.status).toBe(400);
  });

  it('refuses a device attaching to somebody else’s report', async () => {
    const reportId = await postReport(RINK, device());
    const res = await SELF.fetch(`https://t/v1/conditions/${reportId}/photo`, {
      method: 'POST',
      headers: { 'content-type': 'image/jpeg', 'X-Device-Id': device() },
      body: jpeg(),
    });
    expect(res.status).toBe(403);
  });

  it('refuses a second photo on the same report', async () => {
    const { reportId, dev } = await reportWithPhoto();
    const res = await SELF.fetch(`https://t/v1/conditions/${reportId}/photo`, {
      method: 'POST',
      headers: { 'content-type': 'image/jpeg', 'X-Device-Id': dev },
      body: jpeg(),
    });
    expect(res.status).toBe(409);
  });
});
