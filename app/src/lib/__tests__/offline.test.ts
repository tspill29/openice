import {
  estimateArea,
  estimateBytes,
  formatBytes,
  latToTileY,
  lonToTileX,
  MAX_ZOOM,
  MIN_ZOOM,
  tileCount,
  tilesAtZoom,
  TILE_LIMIT,
} from '../offline';
import type { Bounds } from '../bounds';

/** The box the phase 1 spike downloaded on a real device. */
const SPIKE: Bounds = [-105.05, 38.72, -104.6, 38.96];
const WORLD: Bounds = [-180, -85, 180, 85];
const WRAPPED: Bounds = [179.5, -1, -179.5, 1];

describe('tile coordinates', () => {
  it('agrees with the tile the basemap actually serves', () => {
    // tiles.fjallout.com/12/855/1567.mvt is Colorado Springs, confirmed on the
    // wire. If this breaks, the estimate is counting tiles nobody will fetch.
    expect(lonToTileX(-104.8214, 12)).toBe(855);
    expect(latToTileY(38.8339, 12)).toBe(1567);
  });

  it('puts the prime meridian and the equator at the middle of the world', () => {
    expect(lonToTileX(0, 1)).toBe(1);
    expect(latToTileY(0, 1)).toBe(1);
  });

  it('clamps the poles instead of returning NaN', () => {
    // Mercator sends ±90 to infinity, and a camera tilted at the horizon
    // reports exactly 90 — which would make the estimate read "NaN MB".
    expect(latToTileY(90, 8)).toBe(0);
    expect(latToTileY(-90, 8)).toBe(255);
    expect(Number.isFinite(latToTileY(90, 14))).toBe(true);
    expect(Number.isFinite(latToTileY(-90, 14))).toBe(true);
  });

  it('stays inside the pyramid at the edges', () => {
    expect(lonToTileX(180, 4)).toBe(0);
    expect(lonToTileX(-180, 4)).toBe(0);
    expect(lonToTileX(179.999, 4)).toBe(15);
  });
});

describe('tilesAtZoom', () => {
  it('is one tile at z0', () => {
    expect(tilesAtZoom(WORLD, 0)).toBe(1);
    expect(tilesAtZoom(WORLD, 1)).toBe(4);
  });

  it('counts the spike box the way the device did', () => {
    // The phase 1 log on hardware reported 452 tiles for z8-14 over this box.
    // That number was produced by MapLibre, not by this file.
    expect(tileCount(SPIKE, 8, 14)).toBe(452);
    expect(tilesAtZoom(SPIKE, 14)).toBe(315);
    expect(tilesAtZoom(SPIKE, 8)).toBe(2);
  });

  it('counts a box across the date line like the same box anywhere else', () => {
    // The invariant that matters: a one-degree box is a one-degree box. Read
    // naively, this box's east - west is -359, which comes out as either
    // nothing or the whole world depending on which mistake you make.
    const elsewhere: Bounds = [-0.5, -1, 0.5, 1];
    for (const z of [8, 10, 12, 14]) {
      expect(tilesAtZoom(WRAPPED, z)).toBe(tilesAtZoom(elsewhere, z));
    }
    expect(tilesAtZoom(WRAPPED, 8)).toBeLessThan(tilesAtZoom(WORLD, 8));
  });

  it('covers every column when the box is the whole world', () => {
    // ±85 is the full height of the pyramid, so the world is the full grid.
    expect(tilesAtZoom(WORLD, 4)).toBe(256);
    expect(tilesAtZoom(WORLD, 8)).toBe(65_536);
  });

  it('is at least one tile for a box with no area', () => {
    expect(tilesAtZoom([-104.8214, 38.8339, -104.8214, 38.8339], 14)).toBe(1);
  });

  it('is nothing for a box whose north is below its south', () => {
    expect(tilesAtZoom([-105, 39, -104, 38], 12)).toBe(0);
    expect(tileCount([-105, 39, -104, 38])).toBe(0);
  });

  it('grows with every zoom, by roughly four', () => {
    // Roughly, not exactly: a small box's rows and columns land on tile
    // boundaries, so a step can be 2x or 5x. What must hold is that deeper is
    // always more, or the estimate would understate the expensive end.
    const big: Bounds = [-105.3, 38.5, -104.3, 39.2];
    for (let z = 9; z <= 14; z += 1) {
      const ratio = tilesAtZoom(big, z) / tilesAtZoom(big, z - 1);
      expect(ratio).toBeGreaterThan(1.5);
      expect(ratio).toBeLessThanOrEqual(5);
    }
    expect(tilesAtZoom(big, 14) / tilesAtZoom(big, 8)).toBeGreaterThan(500);
  });
});

describe('tileCount', () => {
  it('never asks for a zoom the archive does not hold', () => {
    // The extract stops at 14; asking for 15 would be asking for 404s.
    expect(tileCount(SPIKE, 8, 20)).toBe(tileCount(SPIKE, 8, MAX_ZOOM));
  });

  it('defaults to the pack range', () => {
    expect(tileCount(SPIKE)).toBe(tileCount(SPIKE, MIN_ZOOM, MAX_ZOOM));
  });

  it('is the sum of its zooms', () => {
    let sum = 0;
    for (let z = MIN_ZOOM; z <= MAX_ZOOM; z += 1) sum += tilesAtZoom(SPIKE, z);
    expect(tileCount(SPIKE)).toBe(sum);
  });
});

describe('estimateBytes', () => {
  it('puts the spike box in the tens of megabytes', () => {
    const bytes = estimateBytes(SPIKE);
    expect(bytes).toBeGreaterThan(10e6);
    expect(bytes).toBeLessThan(25e6);
  });

  it('is zero for a box with no tiles', () => {
    expect(estimateBytes([-105, 39, -104, 38])).toBe(0);
  });

  it('grows with the box', () => {
    expect(estimateBytes([-105.3, 38.5, -104.3, 39.2])).toBeGreaterThan(estimateBytes(SPIKE));
  });
});

describe('formatBytes', () => {
  it('reads the way a download does', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(940)).toBe('940 B');
    expect(formatBytes(16_800)).toBe('17 KB');
    expect(formatBytes(4_200_000)).toBe('4.2 MB');
    expect(formatBytes(99_200_000)).toBe('99 MB');
    expect(formatBytes(2_400_000_000)).toBe('2.4 GB');
    expect(formatBytes(162_000_000_000)).toBe('162 GB');
  });

  it('does not render a negative size', () => {
    expect(formatBytes(-1)).toBe('0 B');
  });
});

describe('estimateArea', () => {
  it('passes an area somebody would plausibly want', () => {
    const area = estimateArea([-105.3, 38.5, -104.3, 39.2]);
    expect(area.tiles).toBe(2709);
    expect(area.tooBig).toBe(false);
    expect(area.label).toMatch(/MB$/);
  });

  it('refuses the whole country', () => {
    // Pinch all the way out, tap download: 4.45 million tiles and 162 GB.
    const area = estimateArea([-125, 32, -66, 52]);
    expect(area.tiles).toBeGreaterThan(TILE_LIMIT);
    expect(area.tooBig).toBe(true);
  });

  it('agrees with its own parts', () => {
    const area = estimateArea(SPIKE);
    expect(area.tiles).toBe(tileCount(SPIKE));
    expect(area.bytes).toBe(estimateBytes(SPIKE));
    expect(area.label).toBe(formatBytes(area.bytes));
  });
});
