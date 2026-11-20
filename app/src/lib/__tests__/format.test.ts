import { amenityLine, COST_LABEL, KIND_BLURB, KIND_LABEL, miles, playable, seasonRange, timeAgo } from '../format';
import { distanceMiles } from '../geo';
import type { Rink } from '@/data/types';

const BASE: Rink = {
  id: 'us-co-test-rink',
  name: 'Test Rink',
  kind: 'flooded',
  lat: 39.5,
  lon: -105.5,
  city: 'Testville',
  region: 'CO',
  country: 'US',
  timezone: 'America/Denver',
  sheets: 1,
  boards: 'none',
  cost: 'free',
  maintainer: 'city',
  sources: [{ name: 'test', url: 'https://example.com', retrieved: '2026-11-20' }],
  status: 'seasonal',
};

const rink = (over: Partial<Rink> = {}): Rink => ({ ...BASE, ...over });

describe('playable', () => {
  it('is true only when the dataset actually says so', () => {
    expect(playable(rink({ pickup: true }))).toBe(true);
    expect(playable(rink({ stick_and_puck: true }))).toBe(true);
  });

  it('treats an unknown flag as not a yes', () => {
    // The whole point of omitting a flag: unknown must never read as confirmed.
    expect(playable(rink())).toBe(false);
    expect(playable(rink({ pickup: undefined }))).toBe(false);
  });

  it('respects an explicit no', () => {
    expect(playable(rink({ stick_and_puck: false }))).toBe(false);
  });
});

describe('miles', () => {
  it('collapses anything underfoot to "here"', () => {
    expect(miles(0.02)).toBe('here');
  });

  it('keeps one decimal while it matters', () => {
    expect(miles(2.34)).toBe('2.3 mi');
  });

  it('rounds once the decimal is noise', () => {
    expect(miles(41.6)).toBe('42 mi');
  });
});

describe('seasonRange', () => {
  it('formats a wrapped season', () => {
    expect(seasonRange(rink({ season: { opens: '12-20', closes: '03-01' } }))).toBe('Dec 20 – Mar 1');
  });

  it('handles a one-sided season', () => {
    expect(seasonRange(rink({ season: { opens: '01-01' } }))).toBe('from Jan 1');
    expect(seasonRange(rink({ season: { closes: '03-15' } }))).toBe('until Mar 15');
  });

  it('claims nothing when the dataset claims nothing', () => {
    expect(seasonRange(rink())).toBeNull();
  });
});

describe('timeAgo', () => {
  // D1 returns "YYYY-MM-DD HH:MM:SS" in UTC with no zone marker, which
  // Date.parse would otherwise read as local time and be hours wrong.
  const now = Date.parse('2026-01-15T12:00:00Z');

  it('reads a D1 timestamp as UTC', () => {
    expect(timeAgo('2026-01-15 10:00:00', now)).toBe('2 h ago');
  });

  it('handles an ISO timestamp too', () => {
    expect(timeAgo('2026-01-15T11:30:00Z', now)).toBe('30 min ago');
  });

  it('walks up the scale', () => {
    expect(timeAgo('2026-01-15 11:59:30', now)).toBe('just now');
    expect(timeAgo('2026-01-14 12:00:00', now)).toBe('yesterday');
    expect(timeAgo('2026-01-12 12:00:00', now)).toBe('3 days ago');
  });

  it('falls back to a date once a report stops being news', () => {
    expect(timeAgo('2026-01-01 12:00:00', now)).toBe('Jan 1');
  });

  it('returns the input rather than NaN on junk', () => {
    expect(timeAgo('not a date', now)).toBe('not a date');
  });
});

describe('amenityLine', () => {
  it('only lists what the dataset asserts', () => {
    expect(amenityLine(rink())).toBe('Free');
  });

  it('builds up as facts arrive', () => {
    const line = amenityLine(
      rink({ cost: 'fee', sheets: 11, boards: 'full', lights: true, warming_house: true, skate_rental: true }),
    );
    expect(line).toBe('Paid · 11 sheets · full boards · lights · warming house · rentals');
  });

  it('leaves out a flag that is explicitly false', () => {
    expect(amenityLine(rink({ lights: false }))).toBe('Free');
  });

  it('says nothing about a cost nobody has published', () => {
    // Most town rinks publish no price. "Free" would be a guess and "Paid" a
    // worse one, so the line simply does not mention cost.
    expect(amenityLine(rink({ cost: 'unknown' }))).toBe('');
    expect(amenityLine(rink({ cost: 'unknown', lights: true }))).toBe('lights');
  });
});

describe('labels cover every value the schema allows', () => {
  // A missing entry renders as "undefined" on a card, which is how a new enum
  // value quietly breaks the UI.
  it('has a label and a blurb for every ice kind', () => {
    for (const kind of ['refrigerated', 'flooded', 'natural', 'pond', 'lake', 'unknown'] as const) {
      expect(KIND_LABEL[kind]).toBeTruthy();
      expect(KIND_BLURB[kind]).toBeTruthy();
    }
  });

  it('has a label for every cost', () => {
    for (const cost of ['free', 'fee', 'membership', 'unknown'] as const) {
      expect(COST_LABEL[cost]).toBeTruthy();
    }
  });
});

describe('distanceMiles', () => {
  it('matches a known distance', () => {
    // Denver to Colorado Springs is about 62 miles as the crow flies.
    const denver = { lat: 39.7392, lon: -104.9903 };
    const springs = { lat: 38.8339, lon: -104.8214 };
    expect(distanceMiles(denver, springs)).toBeGreaterThan(60);
    expect(distanceMiles(denver, springs)).toBeLessThan(65);
  });

  it('is zero for the same point and symmetric', () => {
    const a = { lat: 39.5, lon: -105.5 };
    const b = { lat: 40.1, lon: -106.2 };
    expect(distanceMiles(a, a)).toBe(0);
    expect(distanceMiles(a, b)).toBeCloseTo(distanceMiles(b, a), 6);
  });
});
