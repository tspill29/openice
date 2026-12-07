import {
  amenityLine,
  clock,
  COST_LABEL,
  dayList,
  hoursCaveat,
  hoursLines,
  KEEPER_CURRENT_HOURS,
  keeperIsCurrent,
  KIND_BLURB,
  KIND_LABEL,
  miles,
  money,
  playable,
  priceCurrency,
  priceRow,
  seasonRange,
  timeAgo,
} from '../format';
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

describe('money', () => {
  it('drops the cents on a whole amount, keeps them otherwise', () => {
    expect(money(6)).toBe('$6');
    expect(money(3.75)).toBe('$3.75');
    expect(money(5.5)).toBe('$5.50');
  });

  it('calls nothing free rather than printing $0', () => {
    // A $0 tier is how a source writes "under 4 skates free", and it is a row
    // on the list rather than an absence.
    expect(money(0)).toBe('Free');
  });
});

describe('priceRow', () => {
  it('folds the age band into the label', () => {
    expect(priceRow({ label: 'Admission', amount: 3.75, currency: 'CAD', ages: '4-12' })).toEqual({
      label: 'Admission (4-12)',
      amount: '$3.75',
    });
  });

  it('says the unit only where it changes the number', () => {
    const per = (unit: 'session' | 'hour' | 'day' | 'rental' | 'season') =>
      priceRow({ label: 'x', amount: 20, currency: 'USD', unit }).amount;
    expect(per('hour')).toBe('$20 / hour');
    expect(per('day')).toBe('$20 / day');
    expect(per('season')).toBe('$20 / season');
    // A session is the default reading of a price, and a rental says so in its
    // own label, so neither earns a suffix.
    expect(per('session')).toBe('$20');
    expect(per('rental')).toBe('$20');
  });

  it('reads the currency off the list, not off each row', () => {
    expect(priceCurrency([{ label: 'x', amount: 1, currency: 'CAD' }])).toBe('CAD');
  });
});

describe('dayList', () => {
  it('names a full week and a weekday run', () => {
    expect(dayList(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'])).toBe('Daily');
    expect(dayList(['mon', 'tue', 'wed', 'thu', 'fri'])).toBe('Mon–Fri');
  });

  it('keeps two days apart rather than spanning them', () => {
    // "Sat-Sun" reads as a stretch of time; it is two separate afternoons.
    expect(dayList(['sat', 'sun'])).toBe('Sat & Sun');
  });

  it('lists a broken run', () => {
    expect(dayList(['mon', 'wed', 'fri'])).toBe('Mon, Wed & Fri');
    expect(dayList(['thu'])).toBe('Thu');
  });

  it('sorts into week order whatever order it is given', () => {
    expect(dayList(['sun', 'fri', 'sat'])).toBe('Fri–Sun');
  });
});

describe('clock', () => {
  it('writes the hour the way a sign does', () => {
    expect(clock('16:00')).toBe('4 pm');
    expect(clock('16:30')).toBe('4:30 pm');
    expect(clock('09:00')).toBe('9 am');
    expect(clock('00:00')).toBe('midnight');
    expect(clock('12:00')).toBe('noon');
    expect(clock('12:30')).toBe('12:30 pm');
    expect(clock('23:59')).toBe('11:59 pm');
  });
});

describe('hoursLines', () => {
  it('lays out the regular windows', () => {
    expect(
      hoursLines({
        regular: [
          { days: ['mon', 'tue', 'wed', 'thu', 'fri'], open: '16:30', close: '21:00' },
          { days: ['sat', 'sun'], open: '12:00', close: '21:00' },
        ],
      }),
    ).toEqual([
      { days: 'Mon–Fri', when: '4:30 pm – 9 pm' },
      { days: 'Sat & Sun', when: 'noon – 9 pm' },
    ]);
  });

  it('says why a closure is a closure', () => {
    expect(
      hoursLines({ closures: [{ days: ['thu'], open: '18:00', close: '20:00', reason: 'public_skate_only' }] }),
    ).toEqual([{ days: 'Thu', when: '6 pm – 8 pm public skating only' }]);
  });

  it('puts the lights on their own line', () => {
    expect(hoursLines({ lights_until: '21:00' })).toEqual([{ days: 'Lights', when: 'until 9 pm' }]);
  });

  it('has no rows for hours that are only a flag', () => {
    // A source that publishes no hours has nothing to tabulate; the caveat
    // carries the whole message.
    expect(hoursLines({ unposted: true })).toEqual([]);
    expect(hoursCaveat({ unposted: true })).toContain('Nothing is posted');
  });

  it('never turns a timetable into a promise of ice', () => {
    const caveat = hoursCaveat({ regular: [{ days: ['sat'], open: '10:00', close: '20:00' }], conditions_permitting: true });
    expect(caveat).toContain('not a promise');
    expect(hoursCaveat({ regular: [{ days: ['sat'], open: '10:00', close: '20:00' }] })).toBeNull();
  });
});

describe("the keeper's word, and when it stops being today's", () => {
  const NOW = Date.parse('2026-12-07T18:00:00Z');
  // D1 hands timestamps back as "YYYY-MM-DD HH:MM:SS" in UTC with no zone
  // marker, which is the format that actually arrives here -- a test written
  // with a Z on the end would pass while the real thing was read as local time
  // and came out hours wrong.
  const ago = (hours: number) =>
    new Date(NOW - hours * 3600 * 1000).toISOString().replace('T', ' ').slice(0, 19);

  it('counts a fresh post as current', () => {
    expect(keeperIsCurrent(ago(1), NOW)).toBe(true);
    expect(keeperIsCurrent(ago(KEEPER_CURRENT_HOURS - 1), NOW)).toBe(true);
  });

  it('stops at the cutoff', () => {
    expect(keeperIsCurrent(ago(KEEPER_CURRENT_HOURS + 1), NOW)).toBe(false);
    expect(keeperIsCurrent(ago(24 * 9), NOW)).toBe(false);
  });

  // Every one of these is "no keeper has said anything", and the card must not
  // read an absence as an open rink.
  it('treats nothing, and nonsense, as not current', () => {
    expect(keeperIsCurrent(null, NOW)).toBe(false);
    expect(keeperIsCurrent(undefined, NOW)).toBe(false);
    expect(keeperIsCurrent('', NOW)).toBe(false);
    expect(keeperIsCurrent('last tuesday', NOW)).toBe(false);
  });

  it('reads an ISO stamp with a zone on it too', () => {
    expect(keeperIsCurrent(new Date(NOW - 3600 * 1000).toISOString(), NOW)).toBe(true);
  });
});
