// Display strings. Every "unknown" here reads as unknown, never as a no — the
// dataset omits a flag when nobody has confirmed it, and the UI must not quietly
// turn that into a claim.
import type { Boards, Cost, Crowd, Ice, Maintainer, Rink, RinkKind, RinkStatus } from '@/data/types';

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
