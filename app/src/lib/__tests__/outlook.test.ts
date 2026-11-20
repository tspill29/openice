import { buildOutlook, inSeason, type HourlyWeather } from '../outlook';
import type { Rink } from '@/data/types';

const BASE: Rink = {
  id: 'us-co-test-pond',
  name: 'Test Pond',
  kind: 'pond',
  lat: 39.5,
  lon: -105.5,
  city: 'Testville',
  region: 'CO',
  country: 'US',
  timezone: 'America/Denver',
  sheets: 1,
  boards: 'none',
  cost: 'free',
  maintainer: 'none',
  sources: [{ name: 'test', url: 'https://example.com', retrieved: '2026-11-20' }],
  status: 'seasonal',
};

const rink = (over: Partial<Rink> = {}): Rink => ({ ...BASE, ...over });

/**
 * 96 hourly rows centred on `now`: 72 hours of history then 24 of forecast.
 * `pastTemp`/`futureTemp` can be a number or a per-hour function so a test can
 * describe, say, cold nights and mild afternoons.
 */
function weather(opts: {
  now: Date;
  pastTemp: number | ((hoursAgo: number) => number);
  futureTemp?: number | ((hoursAhead: number) => number);
  snowPerHour?: number;
  rainPerHour?: number;
  windPerHour?: number;
}): HourlyWeather {
  const { now, pastTemp, futureTemp = 20, snowPerHour = 0, rainPerHour = 0, windPerHour = 5 } = opts;
  const time: string[] = [];
  const temperature_2m: number[] = [];
  const snowfall: number[] = [];
  const rain: number[] = [];
  const wind_speed_10m: number[] = [];

  const at = (offsetHours: number) => new Date(now.getTime() + offsetHours * 3600_000).toISOString().slice(0, 16);

  for (let hoursAgo = 72; hoursAgo >= 1; hoursAgo -= 1) {
    time.push(at(-hoursAgo));
    temperature_2m.push(typeof pastTemp === 'function' ? pastTemp(hoursAgo) : pastTemp);
    // Snow and rain are "in the last 24 h", so only put them in that window.
    snowfall.push(hoursAgo <= 24 ? snowPerHour : 0);
    rain.push(hoursAgo <= 24 ? rainPerHour : 0);
    wind_speed_10m.push(windPerHour);
  }
  for (let ahead = 0; ahead < 24; ahead += 1) {
    time.push(at(ahead));
    temperature_2m.push(typeof futureTemp === 'function' ? futureTemp(ahead) : futureTemp);
    snowfall.push(0);
    rain.push(0);
    wind_speed_10m.push(windPerHour);
  }

  return { time, temperature_2m, snowfall, rain, wind_speed_10m };
}

const NOW = new Date('2026-01-15T12:00:00Z');

describe('buildOutlook — natural ice', () => {
  it('says there is no ice after a warm stretch', () => {
    const out = buildOutlook(rink(), weather({ now: NOW, pastTemp: 45, futureTemp: 45 }), NOW);
    expect(out.verdict).toBe('no_ice_yet');
    expect(out.freezeHours72).toBe(0);
  });

  it('is optimistic after three days of hard freeze', () => {
    const out = buildOutlook(rink(), weather({ now: NOW, pastTemp: 12 }), NOW);
    expect(out.verdict).toBe('likely_good');
    expect(out.freezeHours72).toBe(72);
    expect(out.thawHours48).toBe(0);
  });

  it('turns pessimistic when a long thaw undoes the freeze', () => {
    // Cold three days ago, then two solid days above freezing.
    const out = buildOutlook(
      rink(),
      weather({ now: NOW, pastTemp: (hoursAgo) => (hoursAgo > 48 ? 10 : 42) }),
      NOW,
    );
    expect(out.thawHours48).toBeGreaterThanOrEqual(12);
    expect(out.verdict).toBe('probably_not');
  });

  it('hedges when the cold is real but so is the thaw', () => {
    // Freezing nights, mild afternoons: 8 h/day above 34 °F = 16 h in 48.
    const out = buildOutlook(
      rink(),
      weather({ now: NOW, pastTemp: (hoursAgo) => (hoursAgo % 24 < 8 ? 38 : 20) }),
      NOW,
    );
    // 16 hours of thaw crosses the "probably not" line, which is the point:
    // afternoons above 34 °F genuinely wreck natural ice.
    expect(out.thawHours48).toBe(16);
    expect(out.verdict).toBe('probably_not');
  });

  it('calls rain on natural ice the worst case', () => {
    const out = buildOutlook(
      rink(),
      weather({ now: NOW, pastTemp: 15, rainPerHour: 0.02 }),
      NOW,
    );
    expect(out.rain24in).toBeGreaterThan(0.05);
    expect(out.verdict).toBe('probably_not');
  });

  it('mentions snow you would have to shovel', () => {
    const out = buildOutlook(rink(), weather({ now: NOW, pastTemp: 12, snowPerHour: 0.1 }), NOW);
    expect(out.snow24in).toBeCloseTo(2.4, 1);
    expect(out.reasons.join(' ')).toMatch(/shovel/i);
  });

  it('always warns that natural water is nobody’s promise', () => {
    for (const kind of ['pond', 'lake'] as const) {
      const out = buildOutlook(rink({ kind }), weather({ now: NOW, pastTemp: 10 }), NOW);
      expect(out.reasons.join(' ')).toMatch(/check locally/i);
    }
  });
});

describe('buildOutlook — refrigerated', () => {
  const chilled = rink({ kind: 'refrigerated', season: undefined });

  it('ignores a warm spell, because a chiller does not care', () => {
    const out = buildOutlook(chilled, weather({ now: NOW, pastTemp: 55, futureTemp: 55 }), NOW);
    expect(out.verdict).toBe('likely_good');
  });

  it('flags rain, which a chiller cannot fix', () => {
    const out = buildOutlook(chilled, weather({ now: NOW, pastTemp: 30, rainPerHour: 0.02 }), NOW);
    expect(out.verdict).toBe('probably_not');
  });

  it('hedges on fresh snow, since clearing is up to the crew', () => {
    const out = buildOutlook(chilled, weather({ now: NOW, pastTemp: 25, snowPerHour: 0.1 }), NOW);
    expect(out.verdict).toBe('maybe');
    expect(out.reasons.join(' ')).toMatch(/cleared/i);
  });
});

describe('buildOutlook — surface nobody has described', () => {
  const vague = rink({ kind: 'unknown' });

  it('never tells you not to bother', () => {
    // Judged as natural ice this is a flat "no ice yet". But an unknown rink
    // may well have a chiller under it, and a confident no would be a guess
    // dressed up as a forecast.
    const out = buildOutlook(vague, weather({ now: NOW, pastTemp: 45, futureTemp: 45 }), NOW);
    expect(out.verdict).toBe('maybe');
    expect(out.reasons.join(' ')).toContain('refrigerated');
  });

  it('still says yes when the cold is unarguable', () => {
    // Hard freeze and no thaw means ice either way, so the good news stands.
    const out = buildOutlook(vague, weather({ now: NOW, pastTemp: 10 }), NOW);
    expect(out.verdict).toBe('likely_good');
  });

  it('defers to a stated season over the weather', () => {
    const out = buildOutlook(
      rink({ kind: 'unknown', season: { opens: '06-01', closes: '08-31' } }),
      weather({ now: NOW, pastTemp: 10 }),
      NOW,
    );
    expect(out.verdict).toBe('off_season');
  });
});

describe('buildOutlook — season and wind', () => {
  it('says off season rather than guessing at the ice', () => {
    const july = new Date('2026-07-04T12:00:00Z');
    const out = buildOutlook(
      rink({ season: { opens: '12-20', closes: '03-01' } }),
      weather({ now: july, pastTemp: 80, futureTemp: 80 }),
      july,
    );
    expect(out.verdict).toBe('off_season');
  });

  it('warns about wind on a cold day', () => {
    const out = buildOutlook(
      rink({ season: undefined }),
      weather({ now: NOW, pastTemp: 10, futureTemp: 5, windPerHour: 28 }),
      NOW,
    );
    expect(out.windNext24Mph).toBe(28);
    expect(out.reasons.join(' ')).toMatch(/Dress for it/);
  });

  it('reports the next 24 hours’ range, not the past', () => {
    const out = buildOutlook(
      rink({ season: undefined }),
      weather({ now: NOW, pastTemp: 10, futureTemp: (ahead) => 20 + ahead }),
      NOW,
    );
    expect(out.lowNext24F).toBe(20);
    expect(out.highNext24F).toBe(43);
  });
});

describe('inSeason', () => {
  const wrapped = rink({ season: { opens: '12-20', closes: '03-01' } });

  it('handles a season that wraps the new year', () => {
    expect(inSeason(wrapped, new Date('2026-12-25T12:00:00'))).toBe(true);
    expect(inSeason(wrapped, new Date('2026-02-10T12:00:00'))).toBe(true);
    expect(inSeason(wrapped, new Date('2026-07-01T12:00:00'))).toBe(false);
  });

  it('handles a season inside one year', () => {
    const summer = rink({ season: { opens: '06-01', closes: '08-31' } });
    expect(inSeason(summer, new Date('2026-07-01T12:00:00'))).toBe(true);
    expect(inSeason(summer, new Date('2026-01-01T12:00:00'))).toBe(false);
  });

  it('returns null when the dataset makes no claim, which is not "closed"', () => {
    expect(inSeason(rink({ season: undefined }))).toBeNull();
    expect(inSeason(rink({ season: { opens: '12-01' } }))).toBeNull();
  });
});
