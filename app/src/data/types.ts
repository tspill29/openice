// Mirrors data/rink.schema.json. If you change one, change both and re-run
// `npm run validate` at the repo root.

export type RinkKind = 'refrigerated' | 'flooded' | 'natural' | 'pond' | 'lake' | 'unknown';
export type Boards = 'none' | 'low' | 'full' | 'unknown';
export type Cost = 'free' | 'fee' | 'membership' | 'unknown';
export type Maintainer = 'city' | 'county' | 'district' | 'volunteer' | 'private' | 'resort' | 'none';
export type RinkStatus = 'active' | 'seasonal' | 'closed' | 'unverified';

export type Source = { name: string; url: string; retrieved: string };
export type Photo = { url: string; credit: string; caption?: string };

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
  count: number;
  regions: string[];
  /**
   * Interned values, present from version 2. A rink's pooled fields hold an
   * index into these arrays; `src/data/rinks.ts` puts them back. Absent in
   * version 1, where the rinks carry their values directly.
   */
  pool?: Record<string, unknown[]>;
  rinks: Rink[];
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
