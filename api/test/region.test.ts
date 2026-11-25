import { SELF } from 'cloudflare:test';
import { beforeEach, describe, expect, it } from 'vitest';
import { seedRinks } from './helpers';

describe('GET /v1/rinks?region= for a Canadian province', () => {
  beforeEach(() =>
    seedRinks([
      { id: 'ca-on-test', name: 'Ontario Rink', lat: 43.65, lon: -79.38, region: 'ON', country: 'CA' },
      { id: 'us-or-test', name: 'Oregon Rink', lat: 44.06, lon: -121.31, region: 'OR' },
    ]),
  );

  // A bare code used to be read as a US state, so every province came back empty.
  it('accepts a province with or without the country prefix', async () => {
    for (const region of ['ON', 'on', 'CA-ON', 'ca-on']) {
      const res = await SELF.fetch(`https://t/v1/rinks?region=${region}`);
      const { rinks } = (await res.json()) as { rinks: { id: string }[] };
      expect(rinks.map((r) => r.id)).toEqual(['ca-on-test']);
    }
  });
});
