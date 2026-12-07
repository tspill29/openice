// Mirrors data/rink.schema.json. If you change one, change both and re-run
// `npm run validate` at the repo root.

export type RinkKind = 'refrigerated' | 'flooded' | 'natural' | 'pond' | 'lake' | 'unknown';
export type Boards = 'none' | 'low' | 'full' | 'unknown';
export type Cost = 'free' | 'fee' | 'membership' | 'unknown';
export type Maintainer = 'city' | 'county' | 'district' | 'volunteer' | 'private' | 'resort' | 'none';
export type RinkStatus = 'active' | 'seasonal' | 'closed' | 'unverified';

export type Source = { name: string; url: string; retrieved: string };
/**
 * A photo of a rink, and the terms it is used under.
 *
 * Everything but the caption is load-bearing. These are other photographers
 * work, used under a licence that asks to be named and linked, so a photo the
 * app cannot attribute is a photo the app has no right to show. The validator
 * requires all four, which is why `license` and the two urls are not optional
 * the way a caption is.
 *
 * `url` is a path on the API, not an absolute url, so the app joins it to
 * whatever base it is pointed at. `modified` is there because CC BY-SA asks
 * that a change be stated, and these are resized and re-encoded before they
 * are hosted.
 */
export type Photo = {
  url: string;
  credit: string;
  license: string;
  license_url: string;
  source_url: string;
  modified?: string;
  caption?: string;
};

export type Weekday = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
export type PriceUnit =
  | 'session'
  | 'hour'
  | 'day'
  | 'season'
  | 'rental'
  | 'punch_card'
  | 'membership'
  | 'unknown';

/**
 * One line of a rink's price list.
 *
 * `currency` is required and never defaulted: a Canadian rink's $5 and an
 * American rink's $5 are different numbers, and the dataset covers both.
 * An absent `unit` means a session — one skate, one admission.
 */
export type Price = {
  label: string;
  amount: number;
  currency: 'USD' | 'CAD';
  unit?: PriceUnit;
  ages?: string;
};

/** A stretch of a week. A `close` before its `open` runs past midnight. */
export type HoursWindow = { days: Weekday[]; open: string; close: string };
export type Closure = HoursWindow & {
  reason?: 'maintenance' | 'booked' | 'lessons' | 'public_skate_only' | 'other';
};

/**
 * A rink's posted hours, as far as anyone has posted them.
 *
 * `conditions_permitting` is the honesty flag: an outdoor sheet's timetable is
 * when the gate is unlocked, not when there is ice, so nothing in the app may
 * say "open now" on the strength of these windows alone. `unposted` records a
 * source that explicitly declined to give hours, which is a different thing
 * from nobody having looked.
 */
export type Hours = {
  regular?: HoursWindow[];
  closures?: Closure[];
  lights_until?: string;
  conditions_permitting?: boolean;
  unposted?: boolean;
};

export type Rink = {
  id: string;
  name: string;
  kind: RinkKind;
  lat: number;
  lon: number;
  address?: string;
  city: string;
  region: string;
  country: string;
  timezone: string;
  elevation_ft?: number;
  sheets: number;
  size_ft?: { length: number; width: number };
  boards: Boards;
  /** An absent flag means nobody has told us — which is not the same as `false`. */
  nets?: boolean;
  lights?: boolean;
  warming_house?: boolean;
  restrooms?: boolean;
  skate_rental?: boolean;
  pickup?: boolean;
  stick_and_puck?: boolean;
  cost: Cost;
  cost_note?: string;
  prices?: Price[];
  season?: { opens?: string; closes?: string };
  hours_note?: string;
  hours?: Hours;
  maintainer: Maintainer;
  phone?: string;
  url?: string;
  notes?: string;
  photos?: Photo[];
  /**
   * Where the rink came from. 'published' cites an operator page; 'contributed'
   * came from a skater through the app and is shown as unconfirmed until
   * somebody checks it. Absent means published.
   */
  provenance?: 'published' | 'contributed';
  contributed_at?: string;
  sources: Source[];
  status: RinkStatus;
  verified_at?: string;
};

/** A rink plus how far it is from wherever the skater is standing. */
export type NearbyRink = Rink & { distance_mi: number };

export type Snapshot = {
  version: number;
  etag: string;
  /**
   * ISO-8601, when `npm run snapshot` built this copy.
   *
   * This is what orders two copies of the dataset. The app adopts a snapshot
   * only if this is later than the one it is already showing, which is the one
   * thing stopping a production copy that is behind the bundle from walking a
   * phone backwards onto a smaller directory. Absent on any snapshot built
   * before the refresh path existed, and such a copy is never adopted.
   */
  generated?: string;
  count: number;
  regions: string[];
  /**
   * How the bundle is packed. `src/data/rinks.ts` undoes all of it.
   *
   * - `pool` (v2+): repeated values, referenced from a rink by index.
   * - `sourcePool` (v3+): each citation interned on its own; a rink's
   *   `sources` is then a list of indices into this.
   * - `columns` (v3+): the key names, hoisted out. Each rink is a row of
   *   values in this order, with null where the rink has no such field.
   *
   * All three are absent in version 1, where the rinks carry their own values.
   * The served copy at GET /v1/snapshot is always plain.
   */
  pool?: Record<string, unknown[]>;
  sourcePool?: Source[];
  columns?: string[];
  /** Plain objects in v1/v2, rows of values in v3. */
  rinks: Rink[] | unknown[];
};

export type Ice = 'great' | 'good' | 'fair' | 'rough' | 'unskateable' | 'no_ice';
export type Crowd = 'empty' | 'light' | 'busy' | 'packed';

export type ConditionReport = {
  /** Present on API reads; needed to flag the report. */
  id?: string;
  ice: Ice;
  crowd?: Crowd | null;
  cleared?: boolean | number | null;
  note?: string | null;
  photo_url?: string | null;
  created_at: string;
  /**
   * 1 when the phone that wrote this report belongs to a keeper a person has
   * approved for this rink. The API computes it by joining the report's device
   * id against the approved claims and sends a boolean, because the device id
   * itself must never reach another phone.
   */
  from_keeper?: boolean | number | null;
};

/**
 * The vocabulary a rink's keeper has, and all of it. A keeper post carries no
 * text at all -- see the header of api/migrations/0010_stewardship.sql for why
 * -- so this list is the entire message.
 */
export type KeeperState = 'open' | 'flooding' | 'not_ready' | 'closed' | 'season_over';

/**
 * What the rink page knows about whoever looks after the rink.
 *
 * `kept` without a `state` is the ordinary case for most of the year: somebody
 * is approved here and has had nothing to say since the thaw. The app says that
 * as a badge rather than as a status, which is why they are two fields.
 */
export type Keeper = {
  kept: boolean;
  state: KeeperState | null;
  state_at: string | null;
};

/** How somebody says they are involved with a rink, when they claim it. */
export type ClaimRole = 'builder' | 'keeper' | 'volunteer' | 'staff';

/**
 * Where this phone stands with one rink. `none` is the answer for every phone
 * and every rink until somebody files a claim, and `pending` grants nothing:
 * a person decides, and until they have, the app must not call anybody a keeper.
 */
export type ClaimStatus = 'none' | 'pending' | 'approved' | 'declined';

export type MyClaim = {
  status: ClaimStatus;
  role?: ClaimRole;
  created_at?: string;
  message?: string | null;
};

export type RatingSummary = { count: number; average: number | null };

/**
 * A rating with something to read in it.
 *
 * The API only lists the ones carrying words or a photo; a bare four stars is a
 * vote and lives in `RatingSummary`. So `review` and `photo_url` are optional
 * in the type and never both absent in practice.
 */
export type Review = {
  id: string;
  stars: number;
  review?: string | null;
  photo_url?: string | null;
  created_at: string;
};

/** One level of reply, on a condition report or on a review. Never on a reply. */
export type Reply = {
  id: string;
  target_kind: 'report' | 'review';
  target_id: string;
  body: string;
  created_at: string;
};

/**
 * How many people said they were here in the last seven days, and how many of
 * them got on the ice. A tally, with no text in it and nothing to moderate.
 */
export type CheckinTally = { week: number; skated: number };

export type RinkDetail = {
  rink: Rink;
  conditions: ConditionReport[];
  rating: RatingSummary;
  reviews: Review[];
  replies: Reply[];
  checkins: CheckinTally;
  keeper: Keeper;
};

/** What a flag can be aimed at. The API has one endpoint shape for each. */
export type FlagKind = 'report' | 'review' | 'comment';
