// How big is "download this area"?
//
// MapLibre will not tell us. OfflineManager reports a pack's size while it
// downloads and after it finishes, and nothing before — so the only honest way
// to put a number in front of somebody before they tap is to count the tiles
// ourselves and multiply by what a tile weighs.
//
// Counting is exact: a tile pyramid over a rectangle is arithmetic. The weight
// is measured, not guessed, and the measurement is in `BYTES_PER_TILE` below.
import { lonSpan, wrapsAntimeridian, type Bounds } from './bounds';

/**
 * The archive stops at z14 — see basemap/README.md. MapLibre overzooms the z14
 * tile above that, so asking for 15 is asking for tiles that do not exist and
 * the pack would stall on 404s.
 */
export const MAX_ZOOM = 14;

/**
 * The shallowest zoom a pack goes to.
 *
 * z8 is about a 150-mile view: far enough out that an area download still shows
 * you where you are in the state when you open it with no signal, which is the
 * whole point of having it. Everything above z8 is shared with every other pack
 * and with the ambient cache, so the cost of including it is paid once.
 */
export const MIN_ZOOM = 8;

/**
 * Mean bytes per tile, by zoom, as the app actually receives them today.
 *
 * Measured 2026-12-04 against tiles.fjallout.com: 3x3 tiles at each zoom around
 * Colorado Springs, Minneapolis, Winnipeg, Saranac Lake and rural
 * Saskatchewan — 45 tiles a zoom, 9 of them empty, which is the right mix
 * because a real download box contains empty squares too.
 *
 * These are the INFLATED sizes, because that is what comes down the wire. The
 * archive stores the same tiles 1.42x smaller and Cloudflare does not compress
 * this content type; basemap/README.md has the measurements and why it is not
 * fixed in the Worker. If a zone compression rule ever lands, every number here
 * drops by about 30% and the estimate quietly becomes pessimistic, which is the
 * safe direction for it to be wrong in.
 *
 * On-device storage is smaller again — MapLibre compresses tile data when it
 * writes the offline database — so this estimates the DOWNLOAD, which is the
 * number somebody on a phone plan at a trailhead actually cares about.
 */
const BYTES_PER_TILE: Record<number, number> = {
  8: 83586,
  9: 55305,
  10: 41801,
  11: 40979,
  12: 42638,
  13: 38405,
  14: 35476,
};

/** Falls back to the deepest measured zoom, which is also the smallest. */
function bytesAtZoom(zoom: number): number {
  return BYTES_PER_TILE[zoom] ?? BYTES_PER_TILE[MAX_ZOOM];
}

/**
 * Web-Mercator tile coordinates. Standard slippy-map maths.
 *
 * Latitude is clamped before the projection: Mercator sends ±90 to infinity,
 * and a camera tilted at the horizon reports a north of exactly 90, which would
 * otherwise produce NaN tile counts and an estimate of "NaN MB".
 */
const MERCATOR_LIMIT = 85.0511287798066;

export function lonToTileX(lon: number, zoom: number): number {
  const scale = 2 ** zoom;
  const x = Math.floor((((((lon + 180) % 360) + 360) % 360) / 360) * scale);
  return Math.min(scale - 1, Math.max(0, x));
}

export function latToTileY(lat: number, zoom: number): number {
  const scale = 2 ** zoom;
  const clamped = Math.min(MERCATOR_LIMIT, Math.max(-MERCATOR_LIMIT, lat));
  const rad = (clamped * Math.PI) / 180;
  const y = Math.floor(((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * scale);
  return Math.min(scale - 1, Math.max(0, y));
}

/**
 * How many tiles cover this box at one zoom.
 *
 * The longitude span is taken from `lonSpan`, not from `east - west`, so a box
 * that wraps the antimeridian counts the tiles it actually contains rather than
 * the whole globe minus them. `bounds.ts` carries the same convention for
 * deciding which rinks are on screen; there is one longitude rule in this app
 * and this is it.
 */
export function tilesAtZoom(bounds: Bounds, zoom: number): number {
  const scale = 2 ** zoom;
  const [, south, , north] = bounds;

  const top = latToTileY(north, zoom);
  const bottom = latToTileY(south, zoom);
  // north below south is a nonsense box, not a wrapped one: no tiles.
  if (bottom < top) return 0;
  const rows = bottom - top + 1;

  const span = lonSpan(bounds);
  // A whole-world box: lonSpan gives 0 for 360 degrees, since it is modulo.
  if (span === 0 && bounds[0] !== bounds[2]) return rows * scale;

  const west = lonToTileX(bounds[0], zoom);
  const east = lonToTileX(bounds[2], zoom);
  const columns = wrapsAntimeridian(bounds) ? scale - west + east + 1 : east - west + 1;

  return rows * Math.min(scale, columns);
}

/** Every tile a pack over this box would hold, across the zoom range. */
export function tileCount(bounds: Bounds, minZoom = MIN_ZOOM, maxZoom = MAX_ZOOM): number {
  let total = 0;
  for (let z = Math.max(0, minZoom); z <= Math.min(MAX_ZOOM, maxZoom); z += 1) {
    total += tilesAtZoom(bounds, z);
  }
  return total;
}

/** Bytes that would come down the wire, from the per-zoom measurements. */
export function estimateBytes(bounds: Bounds, minZoom = MIN_ZOOM, maxZoom = MAX_ZOOM): number {
  let total = 0;
  for (let z = Math.max(0, minZoom); z <= Math.min(MAX_ZOOM, maxZoom); z += 1) {
    total += tilesAtZoom(bounds, z) * bytesAtZoom(z);
  }
  return total;
}

/**
 * What a size looks like to somebody deciding whether to wait for it.
 *
 * One decimal below 10 and none above, because "1.2 GB" and "340 MB" are both
 * the precision a decision needs and "1.23 GB" is not. Bytes are powers of ten,
 * the way a phone's storage is sold and the way iOS reports a download.
 */
export function formatBytes(bytes: number): string {
  if (bytes < 1_000) return `${Math.max(0, Math.round(bytes))} B`;
  if (bytes < 1_000_000) return `${Math.round(bytes / 1_000)} KB`;
  const mb = bytes / 1_000_000;
  if (mb < 1_000) return mb < 10 ? `${mb.toFixed(1)} MB` : `${Math.round(mb)} MB`;
  const gb = mb / 1_000;
  return gb < 10 ? `${gb.toFixed(1)} GB` : `${Math.round(gb)} GB`;
}

/**
 * The most tiles one tap is allowed to ask for, and why this number.
 *
 * A box 25,000 tiles deep is about 900 MB here, and that is already generous:
 * the area around a city is 2,700 tiles (99 MB) and a 150-mile square is about
 * 11,000 (400 MB). What it stops is the obvious accident — pinching all the way
 * out and tapping download. The lower 48 at z8-14 is 4.45 million tiles and
 * 162 GB, which would fill the phone before anybody noticed it had started.
 *
 * The number in front of somebody before they tap is the real guard; this is
 * the floor under it. MapLibre takes the same figure through
 * `setTileCountLimit`, so a download that got past the app's own check still
 * fails natively rather than running away.
 */
export const TILE_LIMIT = 25_000;

export type AreaEstimate = {
  tiles: number;
  bytes: number;
  /** Ready to put in front of somebody: "about 240 MB". */
  label: string;
  /** True when this is more than one tap should be allowed to start. */
  tooBig: boolean;
};

export function estimateArea(bounds: Bounds, minZoom = MIN_ZOOM, maxZoom = MAX_ZOOM): AreaEstimate {
  const tiles = tileCount(bounds, minZoom, maxZoom);
  const bytes = estimateBytes(bounds, minZoom, maxZoom);
  return { tiles, bytes, label: formatBytes(bytes), tooBig: tiles > TILE_LIMIT };
}
