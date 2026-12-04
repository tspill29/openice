// Downloaded areas: listing them, making one, deleting one.
//
// This is the only file that talks to MapLibre's OfflineManager, so the screens
// deal in plain objects and the awkward parts are in one place. The awkward
// parts are real:
//
//   * A pack remembers its id, its bounds and whatever metadata you gave it,
//     and nothing else. Not its name, not its zoom range, not when it was made.
//     So those go in metadata or they are gone, and metadata crosses the bridge
//     as a JSON string, which means anything in it has to be read back
//     defensively — a pack made by an older build of the app is a thing that
//     will exist on somebody's phone.
//   * Size is only known after the fact, from status(), which is a separate
//     async call per pack.
//   * The progress callback fires on a throttle for whichever pack is
//     downloading, and the listener has to be taken off again or it leaks.
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  OfflineManager,
  type OfflinePack,
  type OfflinePackDownloadState,
  type OfflinePackError,
  type OfflinePackStatus,
} from '@maplibre/maplibre-react-native';
import { config } from './config';
import { MAX_ZOOM, MIN_ZOOM, TILE_LIMIT, estimateArea } from './offline';
import type { Bounds } from './bounds';

/**
 * A hard stop under the app's own check, enforced natively.
 *
 * `estimateArea().tooBig` is what somebody actually sees; this is what happens
 * if a download starts anyway — a bad bounds off the camera, or a future caller
 * that forgets to look. Both settings are global to the manager rather than
 * per-pack, so they are applied once.
 *
 * Once, but not at module load. This module is imported by the map screen,
 * which is the app's first screen, so module-scope work here runs during
 * startup — and a native call that throws there is a white screen on launch
 * rather than a broken download. Guarded and deferred to the first time the
 * hook actually mounts.
 */
let configured = false;

function configureOnce(): void {
  if (configured) return;
  configured = true;
  try {
    OfflineManager.setTileCountLimit(TILE_LIMIT);
    // Half a second is the default; said out loud because the progress UI is
    // built around how often it ticks.
    OfflineManager.setProgressEventThrottle(500);
  } catch {
    // Worth nothing and worth no noise: the limit is a backstop under a check
    // the app does itself, and the throttle has a working default.
  }
}

export type DownloadedArea = {
  id: string;
  name: string;
  bounds: Bounds;
  minZoom: number;
  maxZoom: number;
  /** ISO, or null for a pack from before the app recorded one. */
  created: string | null;
  /** Bytes on the device. Zero until the first status() comes back. */
  bytes: number;
  tiles: number;
  state: OfflinePackDownloadState;
  percentage: number;
};

export type Progress = {
  name: string;
  percentage: number;
  tiles: number;
  bytes: number;
  state: OfflinePackDownloadState;
};

function readMetadata(pack: OfflinePack): { name: string; minZoom: number; maxZoom: number; created: string | null } {
  const meta = pack.metadata ?? {};
  const name = typeof meta.name === 'string' && meta.name.trim() ? meta.name.trim() : 'Downloaded area';
  const minZoom = typeof meta.minZoom === 'number' ? meta.minZoom : MIN_ZOOM;
  const maxZoom = typeof meta.maxZoom === 'number' ? meta.maxZoom : MAX_ZOOM;
  const created = typeof meta.created === 'string' ? meta.created : null;
  return { name, minZoom, maxZoom, created };
}

/**
 * Bounds off a pack, defensively.
 *
 * Natively these are four doubles, and the typing says LngLatBounds, but this
 * has been round-tripped through a bridge: a pack whose bounds did not survive
 * should show up as an area with no size rather than crash the Downloads
 * screen.
 */
function readBounds(pack: OfflinePack): Bounds {
  const raw = pack.bounds as unknown;
  if (Array.isArray(raw) && raw.length === 4 && raw.every((n) => typeof n === 'number' && Number.isFinite(n))) {
    return [raw[0], raw[1], raw[2], raw[3]] as Bounds;
  }
  return [0, 0, 0, 0];
}

async function describe(pack: OfflinePack): Promise<DownloadedArea> {
  const meta = readMetadata(pack);
  const bounds = readBounds(pack);

  let status: OfflinePackStatus | null = null;
  try {
    status = await pack.status();
  } catch {
    // A pack mid-write can refuse to report. Better to list it with no size
    // than to drop it from a screen whose only job is letting you delete it.
    status = null;
  }

  return {
    id: pack.id,
    ...meta,
    bounds,
    // completedTileSize is the tiles themselves; completedResourceSize adds the
    // style, the glyphs and the sprite sheet, which is what the download
    // actually cost and what deleting it gives back.
    bytes: status?.completedResourceSize ?? 0,
    tiles: status?.completedTileCount ?? 0,
    state: status?.state ?? 'inactive',
    percentage: status?.percentage ?? 0,
  };
}

export function useDownloadedAreas() {
  const [areas, setAreas] = useState<DownloadedArea[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<Progress | null>(null);

  // Listeners are per-pack and have to come off again; this remembers which
  // one is attached so unmounting mid-download does not leak it.
  const listening = useRef<string | null>(null);
  const alive = useRef(true);

  useEffect(() => {
    configureOnce();
    alive.current = true;
    return () => {
      alive.current = false;
      if (listening.current) OfflineManager.removeListener(listening.current);
    };
  }, []);

  const refresh = useCallback(async () => {
    try {
      configureOnce();
      const packs = await OfflineManager.getPacks();
      const described = await Promise.all(packs.map(describe));
      if (!alive.current) return;
      // Newest first, and anything without a date last — it is older than the
      // app recording them.
      described.sort((a, b) => (b.created ?? '').localeCompare(a.created ?? ''));
      setAreas(described);
      setError(null);
    } catch (e) {
      if (alive.current) setError(e instanceof Error ? e.message : String(e));
    } finally {
      if (alive.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const download = useCallback(
    async (name: string, bounds: Bounds) => {
      const area = estimateArea(bounds);
      if (area.tiles === 0) {
        setError('That area has nothing in it. Move the map and try again.');
        return;
      }
      if (area.tooBig) {
        setError(`That area is ${area.label}, which is too big to download in one go. Zoom in and try again.`);
        return;
      }

      setError(null);
      setProgress({ name, percentage: 0, tiles: 0, bytes: 0, state: 'active' });

      const onProgress = (pack: OfflinePack, status: OfflinePackStatus) => {
        if (!alive.current) return;
        setProgress({
          name,
          percentage: status.percentage,
          tiles: status.completedTileCount,
          bytes: status.completedResourceSize,
          state: status.state,
        });
        if (status.state === 'complete') {
          OfflineManager.removeListener(pack.id);
          listening.current = null;
          setProgress(null);
          void refresh();
        }
      };

      const onError = (pack: OfflinePack, packError: OfflinePackError) => {
        if (!alive.current) return;
        OfflineManager.removeListener(pack.id);
        listening.current = null;
        setProgress(null);
        setError(packError.message);
        void refresh();
      };

      try {
        const pack = await OfflineManager.createPack(
          {
            mapStyle: config.basemapStyle,
            bounds,
            minZoom: MIN_ZOOM,
            // Never above the archive's own maxzoom: MapLibre overzooms the z14
            // tile, so asking for 15 is asking for tiles that do not exist.
            maxZoom: MAX_ZOOM,
            metadata: { name, minZoom: MIN_ZOOM, maxZoom: MAX_ZOOM, created: new Date().toISOString() },
          },
          onProgress,
          onError,
        );
        listening.current = pack.id;
        void refresh();
      } catch (e) {
        if (!alive.current) return;
        setProgress(null);
        setError(e instanceof Error ? e.message : String(e));
      }
    },
    [refresh],
  );

  const remove = useCallback(
    async (id: string) => {
      try {
        OfflineManager.removeListener(id);
        if (listening.current === id) {
          listening.current = null;
          setProgress(null);
        }
        await OfflineManager.deletePack(id);
        setError(null);
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      }
      await refresh();
    },
    [refresh],
  );

  return { areas, loading, error, progress, refresh, download, remove };
}
