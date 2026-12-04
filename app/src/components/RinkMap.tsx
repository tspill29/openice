// The map. Since 2.0 this is the app's opening screen rather than half of a
// toggle, so it owns the camera and reports what is in frame; the sheet over it
// lists whatever it reports.
//
// MapLibre rather than react-native-maps, and the reason is offline: on iOS
// react-native-maps draws Apple Maps, and Apple's offline maps are not exposed
// to third-party apps, so "download this area" cannot be built on it at all.
// Tiles come from our own Worker — see basemap/ and docs/V2-PLAN.md.
//
// Two things fell out of the swap that are worth having on their own. Clustering
// is native here, which 1,901 pins need and react-native-maps does not do; and
// the style is ours, so the map is the app's own cold palette instead of Apple's
// daylight grey.
//
// Pins still come from the bundled dataset, so the only thing on this screen
// that needs a connection is the base tiles.
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { StyleSheet, View, type NativeSyntheticEvent } from 'react-native';
// `Map` is aliased because this file also needs the JS `Map` constructor, which
// the component would otherwise shadow.
import {
  Camera,
  GeoJSONSource,
  Layer,
  Map as MapView,
  UserLocation,
  type CameraRef,
  type GeoJSONSourceRef,
  type FilterSpecification,
  type GeoJSONSourceSpecification,
  type PressEventWithFeatures,
  type ViewStateChangeEvent,
} from '@maplibre/maplibre-react-native';
import * as Haptics from 'expo-haptics';
import { config } from '@/lib/config';
import { anyWithin, type Coords } from '@/lib/geo';
import {
  CLUSTER_PROPERTIES,
  chipFilter,
  clusterCount,
  clusterFilter,
  pinSource,
} from '@/lib/pins';
import type { Filter } from '@/lib/browse';
import { boundsAround, boundsOf, type Bounds } from '@/lib/bounds';
import { colors } from '@/theme';
import type { Rink } from '@/data/types';

/**
 * The lower 48 and the populated half of Canada. Alaska is in the dataset and
 * off this frame on purpose: opening on a box that holds every rink would open
 * on an ocean.
 */
const HOME: Bounds = [-125, 32, -66, 52];

/** Miles around the skater to open on, when there is a rink that close. */
const LOCAL_MILES = 45;

/**
 * Labels on the map come from the basemap's own glyphs, and so do these. Any
 * string here that the tile host does not serve renders as nothing at all
 * rather than as a fallback face — see basemap/scripts/verify.mjs.
 */
const MAP_FONT = ['Noto Sans Medium'];

/**
 * Clustering is the whole reason the pin cap could go away.
 *
 * The old map rendered at most 250 of the rinks in frame as native marker views
 * and told you to zoom in for the rest, because each marker was a real view and
 * thousands of them is not survivable. These are circles in one GL layer: the
 * count stops mattering, so every rink in frame is on screen and the hint about
 * zooming in is gone.
 */
const CLUSTER_RADIUS = 48;
const CLUSTER_MAX_ZOOM = 12;

export type RinkMapProps = {
  /**
   * What goes in the source. Every rink while you are only using the chips —
   * those are filter expressions and the source stays put — and the matches
   * while something is typed, because a clustered source cannot be narrowed to
   * a list of ids. See lib/pins.ts.
   */
  rinks: Rink[];
  /**
   * What the search and the chips left: the set the sheet is listing. Drives the
   * camera and tells a stale selection it is gone. A subset of `rinks` when the
   * chips are doing the narrowing, equal to it when the search is.
   */
  matches: Rink[];
  /** Which chip is on, so the layers and the cluster counts can answer for it. */
  chip: Filter;
  here: Coords | null;
  /** The peeked rink, drawn with a ring. Owned by the screen, because the sheet can set it too. */
  selectedId: string | null;
  onSelect: (rink: Rink | null) => void;
  /** Fires when the camera settles, with what is now in frame. */
  onBoundsChange: (bounds: Bounds) => void;
  /** How much of the bottom is under the sheet, so controls and attribution sit above it. */
  bottomInset: number;
};

/**
 * Two filters at once, skipping the one that is not there.
 *
 * Expressions arrive from lib/pins.ts typed loosely, because that module has no
 * business importing the map library. This is the one place they meet the style
 * spec, so it is the one place that casts.
 */
function both(always: unknown[], chip: unknown[] | null): FilterSpecification {
  return (chip ? ['all', always, chip] : always) as FilterSpecification;
}

/** The same crossing, for an expression that is a style value rather than a filter. */
function styled<T>(value: unknown[]): T {
  return value as T;
}

export function RinkMap({
  rinks,
  matches,
  chip,
  here,
  selectedId,
  onSelect,
  onBoundsChange,
  bottomInset,
}: RinkMapProps) {
  const camera = useRef<CameraRef>(null);
  const source = useRef<GeoJSONSourceRef>(null);

  // Lets a tap look a rink up by id without closing over the array, so the
  // handler does not have to be rebuilt on every filter change.
  const byId = useMemo(() => new Map(rinks.map((rink) => [rink.id, rink])), [rinks]);

  /**
   * The source itself. This is the expensive thing on the screen — it is
   * serialised, crosses the bridge and is re-clustered natively — so it is
   * rebuilt only when `rinks` is actually a different set, which under the
   * chips alone is never. lib/pins.ts has the measurement.
   */
  const shape = useMemo(() => pinSource(rinks), [rinks]);

  // The chips, as expressions the engine applies to the source it already has.
  const chipPins = useMemo(() => chipFilter(chip), [chip]);
  const chipClusters = useMemo(() => clusterFilter(chip), [chip]);

  // Open where the skater is, but only if there is actually a rink within
  // reach — otherwise map-first means opening on an empty field. `anyWithin`
  // stops at the first rink close enough instead of measuring all of them.
  const opened = useRef(false);
  useEffect(() => {
    if (opened.current || !here || rinks.length === 0) return;
    if (!anyWithin(rinks, here, 150)) return;
    opened.current = true;
    camera.current?.fitBounds(boundsAround(here, LOCAL_MILES), { duration: 700 });
  }, [here, rinks]);

  /**
   * A search that leaves one rink in frame should show it, not leave the camera
   * wherever it was. Only when the result is small: fitting 1,400 rinks is a
   * zoom all the way out, which is not what asking for "free" means.
   */
  const previous = useRef(matches.length);
  useEffect(() => {
    const wasDifferent = previous.current !== matches.length;
    previous.current = matches.length;
    if (!wasDifferent || matches.length === 0 || matches.length > 12) return;
    const box = boundsOf(matches);
    if (box) camera.current?.fitBounds(box, { duration: 500, padding: { top: 80, left: 40, right: 40, bottom: bottomInset + 40 } });
  }, [matches, bottomInset]);

  // A rink that has dropped out of the matching set should not keep its ring.
  // Against `matches` rather than the source, because under a chip the source
  // still holds every rink and the filtered-out one is simply not drawn.
  useEffect(() => {
    if (!selectedId) return;
    if (!matches.some((rink) => rink.id === selectedId)) onSelect(null);
  }, [matches, selectedId, onSelect]);

  const handleSourcePress = useCallback(
    async (event: NativeSyntheticEvent<PressEventWithFeatures>) => {
      const feature = event.nativeEvent.features[0];
      if (!feature) return;
      void Haptics.selectionAsync();

      // A cluster has no rink behind it; tapping one means "show me what is in
      // there", which is a zoom to the level where it breaks apart.
      const count = feature.properties?.point_count as number | undefined;
      if (count && feature.geometry.type === 'Point') {
        const [lon, lat] = feature.geometry.coordinates;
        const clusterId = feature.properties?.cluster_id as number | undefined;
        let zoom: number | undefined;
        if (clusterId !== undefined) {
          // The archive stops at z14 and MapLibre overzooms above it, so an
          // expansion zoom past that is still drawable — but there is no point
          // going deeper than the cluster actually needs.
          zoom = await source.current?.getClusterExpansionZoom(clusterId).catch(() => undefined);
        }
        camera.current?.flyTo({ center: [lon, lat], zoom: zoom ?? 11, duration: 500 });
        return;
      }

      const id = feature.properties?.id as string | undefined;
      const rink = id ? byId.get(id) : undefined;
      onSelect(rink ?? null);
    },
    [byId, onSelect],
  );

  const handleRegion = useCallback(
    (event: NativeSyntheticEvent<ViewStateChangeEvent>) => {
      onBoundsChange(event.nativeEvent.bounds);
    },
    [onBoundsChange],
  );

  return (
    <View style={styles.fill}>
      <MapView
        style={styles.fill}
        mapStyle={config.basemapStyle}
        // OpenStreetMap under ODbL: the attribution is not decoration, and it
        // is lifted clear of the sheet rather than hidden behind it.
        attribution
        attributionPosition={{ bottom: bottomInset + 8, left: 8 }}
        logo={false}
        compass={false}
        // A tap on the tiles rather than on a pin means "put that card away".
        onPress={() => onSelect(null)}
        onRegionDidChange={handleRegion}
      >
        <Camera ref={camera} initialViewState={{ bounds: HOME }} maxZoom={16} />

        {here ? <UserLocation /> : null}

        <GeoJSONSource
          ref={source}
          id="rinks"
          data={shape}
          cluster
          clusterRadius={CLUSTER_RADIUS}
          clusterMaxZoom={CLUSTER_MAX_ZOOM}
          // So a cluster knows how many of its own pins each chip would keep,
          // and can be filtered and counted without rebuilding the source.
          clusterProperties={CLUSTER_PROPERTIES as GeoJSONSourceSpecification['clusterProperties']}
          onPress={handleSourcePress}
        >
          <Layer
            id="rink-clusters"
            type="circle"
            filter={both(['has', 'point_count'], chipClusters)}
            paint={{
              // Stepped rather than interpolated: a cluster of 4 and a cluster
              // of 400 should be obviously different sizes, and a smooth ramp
              // makes everything in the middle look the same.
              'circle-radius': ['step', ['get', 'point_count'], 15, 10, 19, 50, 24, 250, 30],
              'circle-color': colors.accent,
              'circle-opacity': 0.92,
              'circle-stroke-width': 2,
              'circle-stroke-color': colors.white,
            }}
          />
          <Layer
            id="rink-cluster-count"
            type="symbol"
            filter={both(['has', 'point_count'], chipClusters)}
            layout={{
              'text-field': styled(clusterCount(chip)),
              'text-font': MAP_FONT,
              'text-size': 13,
              'text-allow-overlap': true,
            }}
            paint={{ 'text-color': colors.onAccent }}
          />
          <Layer
            id="rink-points"
            type="circle"
            filter={both(['!', ['has', 'point_count']], chipPins)}
            paint={{
              'circle-radius': ['interpolate', ['linear'], ['zoom'], 8, 5, 14, 9],
              // Hockey rinks take the accent, everything else is muted, so the
              // map answers "where can I play" without being read.
              'circle-color': ['case', ['==', ['get', 'hockey'], 1], colors.accent, colors.steel],
              'circle-stroke-width': 2,
              'circle-stroke-color': colors.white,
            }}
          />
          <Layer
            id="rink-selected"
            type="circle"
            filter={['==', ['get', 'id'], selectedId ?? '']}
            paint={{
              'circle-radius': ['interpolate', ['linear'], ['zoom'], 8, 11, 14, 16],
              'circle-color': colors.transparent,
              'circle-stroke-width': 3,
              'circle-stroke-color': colors.accent,
            }}
          />
        </GeoJSONSource>
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.surfaceSunk },
});
