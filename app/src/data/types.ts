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
  season?: { opens?: string; closes?: string };
  hours_note?: string;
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
};

export type RatingSummary = { count: number; average: number | null };

export type RinkDetail = {
  rink: Rink;
  conditions: ConditionReport[];
  rating: RatingSummary;
};
