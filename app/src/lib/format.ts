// Display strings. Every "unknown" here reads as unknown, never as a no — the
// dataset omits a flag when nobody has confirmed it, and the UI must not quietly
// turn that into a claim.
import type {
  Boards,
  Closure,
  Cost,
  Crowd,
  ClaimRole,
  Hours,
  Ice,
  KeeperState,
  Maintainer,
  Price,
  PriceUnit,
  Rink,
  RinkKind,
  RinkStatus,
  Weekday,
} from '@/data/types';

export const KIND_LABEL: Record<RinkKind, string> = {
  refrigerated: 'Refrigerated',
  flooded: 'Flooded rink',
  natural: 'Natural ice',
  pond: 'Pond',
  lake: 'Lake',
  // Plenty of town and plaza rinks never say whether they are chilled from
  // below or flooded by hand, and that decides whether a thaw ends your plans.
  unknown: 'Outdoor ice',
};

/** One line explaining what that kind means for whether you can skate today. */
export const KIND_BLURB: Record<RinkKind, string> = {
  refrigerated: 'Chilled from below, so it holds ice through a warm spell. Snow and rain are what close it.',
  flooded: 'Flooded and frozen by hand. Needs hard nights to build, and a thaw sets it back.',
  natural: 'Whatever the weather makes. Judge it yourself before you step on.',
  pond: 'Natural pond ice. Thickness is nobody’s promise — check locally, and never go out alone.',
  lake: 'Natural lake ice. Thickness is nobody’s promise — check locally, and never go out alone.',
  unknown:
    'Outdoor ice. Nobody has told us whether it is refrigerated or flooded, so treat a warm week as a reason to ring ahead.',
};

export const BOARDS_LABEL: Record<Boards, string> = {
  none: 'No boards',
  low: 'Low boards',
  full: 'Full boards',
  unknown: 'Boards unknown',
};

export const COST_LABEL: Record<Cost, string> = {
  free: 'Free',
  fee: 'Paid',
  membership: 'Members',
  // Plenty of town rinks publish no price at all. Saying "Free" for those would
  // be a guess, and saying "Paid" would be a worse one.
  unknown: 'Cost unknown',
};

export const MAINTAINER_LABEL: Record<Maintainer, string> = {
  city: 'Kept by the town',
  county: 'Kept by the county',
  district: 'Kept by a parks district',
  volunteer: 'Kept by volunteers',
  private: 'Privately run',
  resort: 'Run by the resort',
  none: 'Nobody maintains it',
};

export const STATUS_LABEL: Record<RinkStatus, string> = {
  active: 'Open year-round',
  seasonal: 'Seasonal',
  closed: 'Closed',
  unverified: 'Unconfirmed',
};

export const ICE_LABEL: Record<Ice, string> = {
  great: 'Great ice',
  good: 'Good ice',
  fair: 'Fair ice',
  rough: 'Rough ice',
  unskateable: 'Not skateable',
  no_ice: 'No ice',
};

export const CROWD_LABEL: Record<Crowd, string> = {
  empty: 'Empty',
  light: 'A few people',
  busy: 'Busy',
  packed: 'Packed',
};

export function miles(value: number): string {
  if (value < 0.1) return 'here';
  if (value < 10) return `${value.toFixed(1)} mi`;
  return `${Math.round(value)} mi`;
}

export function elevation(feet?: number): string | null {
  return feet ? `${feet.toLocaleString('en-US')} ft` : null;
}

/** "Dec 20 – Mar 1", or null when the dataset doesn't claim a season. */
export function seasonRange(rink: Rink): string | null {
  const { opens, closes } = rink.season ?? {};
  if (!opens && !closes) return null;
  const pretty = (md?: string) => {
    if (!md) return null;
    const [m, d] = md.split('-').map(Number);
    const month = new Date(2001, (m ?? 1) - 1, 1).toLocaleString('en-US', { month: 'short' });
    return `${month} ${d}`;
  };
  const from = pretty(opens);
  const to = pretty(closes);
  if (from && to) return `${from} – ${to}`;
  return from ? `from ${from}` : `until ${to}`;
}

/** "2 h ago", "yesterday", "Nov 3". Reports older than a week stop being news. */
export function timeAgo(iso: string, now = Date.now()): string {
  // D1 hands back "YYYY-MM-DD HH:MM:SS" in UTC with no zone marker.
  const normalised = iso.includes('T') ? iso : `${iso.replace(' ', 'T')}Z`;
  const then = Date.parse(normalised);
  if (Number.isNaN(then)) return iso;

  const mins = Math.round((now - then) / 60000);
  if (mins < 2) return 'just now';
  if (mins < 60) return `${mins} min ago`;

  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  if (hours < 48) return 'yesterday';

  const days = Math.round(hours / 24);
  if (days < 7) return `${days} days ago`;

  return new Date(then).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/**
 * The keeper's five states.
 *
 * Three strings each, and they are not three ways of saying one thing. The
 * chip has to fit next to a timestamp; the sentence has to be the only thing
 * somebody reads before driving out; the tone is the ice scale and nothing
 * else, which is why `flooding` is fair rather than poor -- the ice is fine, it
 * is tonight that is the problem.
 */
export const KEEPER_LABEL: Record<KeeperState, string> = {
  open: 'Open',
  flooding: 'Being flooded',
  not_ready: 'Not ready yet',
  closed: 'Closed',
  season_over: 'Season over',
};

export const KEEPER_LINE: Record<KeeperState, string> = {
  open: 'The ice is in, and the keeper says you can skate on it.',
  flooding: 'Water is going down. Stay off it until it sets.',
  not_ready: 'Not frozen hard enough to skate on yet.',
  closed: 'Shut today.',
  season_over: 'Done for the season.',
};

export const KEEPER_TONE: Record<KeeperState, 'good' | 'fair' | 'poor'> = {
  open: 'good',
  flooding: 'fair',
  not_ready: 'fair',
  closed: 'poor',
  season_over: 'poor',
};

/**
 * How old the keeper's word may be and still be about today.
 *
 * Two days, which is longer than it sounds and shorter than it looks. A keeper
 * says "open" and then goes to work: nothing has changed, and a status that
 * expired overnight would make the whole feature read as broken. But "open"
 * from last week, with a thaw in between, is a lie the app would be telling on
 * somebody else's behalf -- so past this it is shown with its date and stops
 * being the headline.
 */
export const KEEPER_CURRENT_HOURS = 48;

export function keeperIsCurrent(iso: string | null | undefined, now = Date.now()): boolean {
  if (!iso) return false;
  // Same normalisation as timeAgo: D1 hands back UTC with no zone marker.
  const then = Date.parse(iso.includes('T') ? iso : `${iso.replace(' ', 'T')}Z`);
  if (Number.isNaN(then)) return false;
  return now - then < KEEPER_CURRENT_HOURS * 3600 * 1000;
}

/**
 * The four ways of being involved with a rink, and what each one asks of the
 * person reading the claim. `staff` is the only one that is a job; the other
 * three are people with a shovel.
 */
export const ROLE_LABEL: Record<ClaimRole, string> = {
  builder: 'I built it',
  keeper: 'I flood and look after it',
  volunteer: "I'm one of the crew",
  staff: 'City, parks or club staff',
};

export const ROLE_HINT: Record<ClaimRole, string> = {
  builder: 'Your own ice — a backyard sheet, a flooded pasture, a pond you cleared.',
  keeper: 'You are the one with the hose, the shovel and the thermometer.',
  volunteer: 'You help look after it, but somebody else makes the calls.',
  staff: 'You look after it as part of your work.',
};

/** Short amenity list for a card. Only what the dataset actually asserts. */
export function amenityLine(rink: Rink): string {
  // An unpublished cost is left off the line rather than announced on it.
  const bits: string[] = rink.cost === 'unknown' ? [] : [COST_LABEL[rink.cost]];
  if (rink.sheets > 1) bits.push(`${rink.sheets} sheets`);
  if (rink.boards !== 'none' && rink.boards !== 'unknown') bits.push(BOARDS_LABEL[rink.boards].toLowerCase());
  if (rink.lights) bits.push('lights');
  if (rink.warming_house) bits.push('warming house');
  if (rink.skate_rental) bits.push('rentals');
  return bits.join(' · ');
}

/** True when this rink is somewhere you can bring a stick, as far as we know. */
export function playable(rink: Rink): boolean {
  return rink.pickup === true || rink.stick_and_puck === true;
}

// ---------------------------------------------------------------- prices

/**
 * A price list's currency, named once rather than on every row.
 *
 * Every row on a rink carries the same currency, and $6.25 CAD on each of
 * eight lines is noise. The app says it once above the list and then prints
 * bare amounts, which is how the rink's own page writes it.
 */
export function priceCurrency(prices: Price[]): 'USD' | 'CAD' {
  return prices[0]?.currency ?? 'USD';
}

/** "$5.25", "$6", "Free". Whole dollars lose the cents, as a sign does. */
export function money(amount: number): string {
  if (amount === 0) return 'Free';
  const whole = Number.isInteger(amount);
  return `$${amount.toFixed(whole ? 0 : 2)}`;
}

const PER: Partial<Record<PriceUnit, string>> = {
  hour: ' / hour',
  day: ' / day',
  season: ' / season',
};

/**
 * One row of the price list, as label and amount.
 *
 * `ages` is a qualifier on the label, not a column: "Admission" repeated four
 * times down the left with 4-12, 13-18, 19+ beside it reads as a tier list,
 * which is what it is. A per-hour or per-day rate says so beside the number,
 * because the same $20 means very different things.
 */
export function priceRow(price: Price): { label: string; amount: string } {
  return {
    label: price.ages ? `${price.label} (${price.ages})` : price.label,
    amount: money(price.amount) + (PER[price.unit ?? 'session'] ?? ''),
  };
}

// ---------------------------------------------------------------- hours

const DAY_LABEL: Record<Weekday, string> = {
  mon: 'Mon',
  tue: 'Tue',
  wed: 'Wed',
  thu: 'Thu',
  fri: 'Fri',
  sat: 'Sat',
  sun: 'Sun',
};
const WEEK: readonly Weekday[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

/** "Daily", "Mon–Fri", "Sat & Sun", "Mon, Wed & Fri". */
export function dayList(days: Weekday[]): string {
  if (days.length === 7) return 'Daily';
  const order = days.map((day) => WEEK.indexOf(day)).sort((a, b) => a - b);
  const names = order.map((i) => DAY_LABEL[WEEK[i]]);
  // A run of three or more is a range; two is an ampersand, because "Sat–Sun"
  // reads as a span of time and these are two separate days.
  const run = order.every((n, i) => i === 0 || n === order[i - 1] + 1);
  if (run && days.length > 2) return `${names[0]}–${names[names.length - 1]}`;
  if (names.length === 1) return names[0];
  return `${names.slice(0, -1).join(', ')} & ${names[names.length - 1]}`;
}

/** "4 pm", "4:30 pm", "midnight", "noon". */
export function clock(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number);
  if (m === 0 && h === 0) return 'midnight';
  if (m === 0 && h === 12) return 'noon';
  const hour = h % 12 === 0 ? 12 : h % 12;
  const suffix = h < 12 ? 'am' : 'pm';
  return m === 0 ? `${hour} ${suffix}` : `${hour}:${String(m).padStart(2, '0')} ${suffix}`;
}

const CLOSURE_REASON: Record<NonNullable<Closure['reason']>, string> = {
  maintenance: 'resurfacing',
  booked: 'booked',
  lessons: 'lessons',
  public_skate_only: 'public skating only',
  other: 'closed',
};

/**
 * The posted hours as lines to print, each a day spread and a time.
 *
 * Deliberately not a verdict. The windows say when the gate is unlocked, and
 * outdoor ice is a separate question from the timetable, so nothing here
 * computes "open now" — see `Hours` in ../data/types.ts. A window that closes
 * before it opens runs past midnight and is written that way.
 */
export function hoursLines(hours: Hours): { days: string; when: string }[] {
  const lines: { days: string; when: string }[] = [];
  for (const w of hours.regular ?? []) {
    lines.push({ days: dayList(w.days), when: `${clock(w.open)} – ${clock(w.close)}` });
  }
  for (const c of hours.closures ?? []) {
    const what = c.reason ? CLOSURE_REASON[c.reason] : 'closed';
    lines.push({ days: dayList(c.days), when: `${clock(c.open)} – ${clock(c.close)} ${what}` });
  }
  if (hours.lights_until) lines.push({ days: 'Lights', when: `until ${clock(hours.lights_until)}` });
  return lines;
}

/**
 * The caveat that belongs under the hours, if any.
 *
 * `conditions_permitting` is the whole reason the app never says "open now":
 * the hours are the operator's intent, and the weather has the last word.
 */
export function hoursCaveat(hours: Hours): string | null {
  if (hours.unposted) return 'Nothing is posted — these are the only hours anyone publishes.';
  if (hours.conditions_permitting) return 'Weather permitting. The hours are the plan, not a promise of ice.';
  return null;
}
