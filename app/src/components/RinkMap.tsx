// The map half of the browse screen.
//
// It takes the rinks it is given rather than reading the dataset itself, so the
// search box and the filters apply to the map exactly as they apply to the
// list. Pins come from the bundle, so only the base tiles need a connection.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, type Region } from 'react-native-maps';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Small } from './ui';
import { KIND_LABEL, miles, playable } from '@/lib/format';
import { anyWithin, distanceMiles, nearest, type Coords } from '@/lib/geo';
import { colors, radius, space, type } from '@/theme';
import type { Rink } from '@/data/types';

/** The lower 48 plus a little. Alaska is in the dataset and off this frame on purpose. */
const FALLBACK_REGION: Region = {
  latitude: 42.5,
  longitude: -96.0,
  latitudeDelta: 22,
  longitudeDelta: 40,
};

/**
 * How many pins to put on the map at once.
 *
 * Each Marker is a real native view, so the cost is not in our code and no
 * amount of memoisation helps: a few hundred is comfortable, thousands is not,
 * and the dataset is heading for thousands. Rather than thin the pins
 * everywhere, show only what is on screen and cap that — zooming in is how you
 * ask for detail, and it is what a skater does anyway.
 */
const MAX_PINS = 250;

export function RinkMap({ rinks, here }: { rinks: Rink[]; here: Coords | null }) {
  const router = useRouter();
  const mapRef = useRef<MapView>(null);
  const [selected, setSelected] = useState<Rink | null>(null);
  const [region, setRegion] = useState<Region>(FALLBACK_REGION);

  useEffect(() => {
    if (!here || rinks.length === 0) return;

    // Only move the camera if there is actually a rink within reach; otherwise
    // centring on the skater shows an empty map. It is a yes-or-no question, so
    // `anyWithin` stops at the first rink close enough rather than measuring
    // all of them to find the nearest and then comparing it once.
    if (anyWithin(rinks, here, 150)) {
      mapRef.current?.animateToRegion(
        { latitude: here.lat, longitude: here.lon, latitudeDelta: 1.4, longitudeDelta: 1.4 },
        600,
      );
    }
  }, [here, rinks]);

  // A pin that is no longer in the filtered set should not keep its callout.
  useEffect(() => {
    if (selected && !rinks.some((r) => r.id === selected.id)) setSelected(null);
  }, [rinks, selected]);

  /**
   * The pins actually rendered: what falls inside the visible region, and if
   * that is still too many, the ones nearest the middle of it. A margin keeps
   * pins just off-screen rendered so they do not pop in during a small pan.
   */
  const visible = useMemo(() => {
    const latPad = region.latitudeDelta * 0.6;
    const lonPad = region.longitudeDelta * 0.6;
    const inFrame = rinks.filter(
      (rink) =>
        Math.abs(rink.lat - region.latitude) <= latPad &&
        Math.abs(rink.lon - region.longitude) <= lonPad,
    );
    if (inFrame.length <= MAX_PINS) return inFrame;

    // This runs on every pan and zoom, so the distances are measured once and
    // sorted on rather than recomputed inside a comparator. See `nearest`.
    return nearest(inFrame, { lat: region.latitude, lon: region.longitude }, MAX_PINS);
  }, [rinks, region]);

  const capped = visible.length < rinks.length;

  const distance = useMemo(
    () => (selected && here ? distanceMiles(here, { lat: selected.lat, lon: selected.lon }) : null),
    [selected, here],
  );

  return (
    <View style={styles.wrap}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        initialRegion={FALLBACK_REGION}
        showsUserLocation={here !== null}
        showsMyLocationButton
        toolbarEnabled={false}
        onPress={() => setSelected(null)}
        onRegionChangeComplete={setRegion}
      >
        {visible.map((rink) => (
          <Marker
            key={rink.id}
            coordinate={{ latitude: rink.lat, longitude: rink.lon }}
            // Hockey rinks get the accent pin; the rest are muted, so the map
            // answers "where can I play" at a glance.
            pinColor={playable(rink) ? colors.accent : colors.steel}
            tracksViewChanges={false}
            onPress={(event) => {
              event.stopPropagation();
              void Haptics.selectionAsync();
              setSelected(rink);
            }}
            accessibilityLabel={`${rink.name}, ${rink.city}`}
          />
        ))}
      </MapView>

      {selected ? (
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={`Open ${selected.name}`}
          onPress={() => router.push(`/rink/${selected.id}`)}
          style={({ pressed }) => [styles.callout, pressed && styles.calloutPressed]}
        >
          <Text style={styles.calloutName} numberOfLines={1}>
            {selected.name}
          </Text>
          <Small>
            {selected.city}, {selected.region} · {KIND_LABEL[selected.kind]}
            {distance !== null ? ` · ${miles(distance)}` : ''}
          </Small>
          <Text style={styles.calloutGo}>Open rink ›</Text>
        </Pressable>
      ) : (
        <View style={styles.hint} pointerEvents="none">
          <Small style={styles.hintText}>
            {rinks.length === 0
              ? 'No rinks match that search.'
              : capped
                ? `Showing ${visible.length} of ${rinks.length}. Zoom in for the rest.`
                : 'Blue pins are rinks where somebody has confirmed you can bring a stick.'}
          </Small>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    backgroundColor: colors.surfaceSunk,
  },
  callout: {
    position: 'absolute',
    left: space.lg,
    right: space.lg,
    bottom: space.lg,
    padding: space.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    gap: 2,
    shadowColor: colors.black,
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  calloutPressed: {
    backgroundColor: colors.surfaceAlt,
  },
  calloutName: {
    ...type.heading,
  },
  calloutGo: {
    ...type.smallStrong,
    color: colors.accent,
    marginTop: space.xs,
  },
  hint: {
    position: 'absolute',
    left: space.lg,
    right: space.lg,
    bottom: space.lg,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radius.md,
    backgroundColor: colors.scrimLight,
    borderWidth: 1,
    borderColor: colors.border,
  },
  hintText: {
    fontSize: 12,
    lineHeight: 17,
    textAlign: 'center',
  },
});
