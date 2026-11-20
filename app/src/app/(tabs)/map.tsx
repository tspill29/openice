// Every rink as a pin. Works with no network: the pins come from the bundled
// dataset, and only the base tiles need a connection.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, type Region } from 'react-native-maps';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Small } from '@/components/ui';
import { allRinks } from '@/data/rinks';
import { KIND_LABEL, miles, playable } from '@/lib/format';
import { currentLocation, distanceMiles, type Coords } from '@/lib/geo';
import { colors, radius, space, type } from '@/theme';
import type { Rink } from '@/data/types';

/** Colorado, which is all the dataset covers today. Fits the whole state. */
const FALLBACK_REGION: Region = {
  latitude: 39.1,
  longitude: -105.7,
  latitudeDelta: 6.2,
  longitudeDelta: 6.2,
};

export default function MapScreen() {
  const router = useRouter();
  const mapRef = useRef<MapView>(null);
  const [here, setHere] = useState<Coords | null>(null);
  const [selected, setSelected] = useState<Rink | null>(null);

  useEffect(() => {
    let alive = true;
    currentLocation().then((result) => {
      if (!alive || !result.ok) return;
      setHere(result.coords);

      // Only move the camera if there is actually a rink within reach; otherwise
      // centring on the skater shows an empty map.
      const nearest = Math.min(
        ...allRinks.map((rink) => distanceMiles(result.coords, { lat: rink.lat, lon: rink.lon })),
      );
      if (nearest <= 150) {
        mapRef.current?.animateToRegion(
          {
            latitude: result.coords.lat,
            longitude: result.coords.lon,
            latitudeDelta: 1.4,
            longitudeDelta: 1.4,
          },
          600,
        );
      }
    });
    return () => {
      alive = false;
    };
  }, []);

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
      >
        {allRinks.map((rink) => (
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
            {selected.city} · {KIND_LABEL[selected.kind]}
            {distance !== null ? ` · ${miles(distance)}` : ''}
          </Small>
          <Text style={styles.calloutGo}>Open rink ›</Text>
        </Pressable>
      ) : (
        <View style={styles.hint} pointerEvents="none">
          <Small style={styles.hintText}>
            Blue pins are rinks where somebody has confirmed you can bring a stick.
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
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  hintText: {
    fontSize: 12,
    lineHeight: 17,
    textAlign: 'center',
  },
});
