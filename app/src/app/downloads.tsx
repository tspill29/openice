// Downloaded areas.
//
// Offline map data is the one thing in this app that takes real space on a
// phone, so there has to be a screen that says how much and lets you take it
// back. Everything else here — the directory, the photos, saved rinks — is
// kilobytes.
//
// Deliberately plain: a list, a size each, a total, and delete. The downloading
// happens on the map, where the area is what you can see.
import { useCallback } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { Body, Card, Empty, Label, ScreenScroll, Small } from '@/components/ui';
import { boundsCenter } from '@/lib/bounds';
import { formatBytes } from '@/lib/offline';
import { useDownloadedAreas, type DownloadedArea } from '@/lib/packs';
import { colors, HIT, space, type } from '@/theme';

export default function DownloadsScreen() {
  const { areas, loading, error, progress, remove } = useDownloadedAreas();

  const total = areas.reduce((sum, area) => sum + area.bytes, 0);

  const confirmRemove = useCallback(
    (area: DownloadedArea) => {
      Alert.alert(
        `Delete ${area.name}?`,
        `This frees ${formatBytes(area.bytes)}. The rinks stay — it is only the map tiles, and they come back when you have a connection.`,
        [
          { text: 'Keep', style: 'cancel' },
          { text: 'Delete', style: 'destructive', onPress: () => void remove(area.id) },
        ],
      );
    },
    [remove],
  );

  return (
    <ScreenScroll>
      <View style={styles.body}>
        <Text style={styles.heading}>Downloads</Text>

        <Card style={styles.card}>
          <Label>Offline maps</Label>
          <Body>
            The rink directory already works with no signal. These are the map tiles underneath it,
            which do not — so an area you have downloaded is one you can still find your way around
            at a rink with no bars.
          </Body>
          <Small style={styles.note}>
            Download an area from the map: frame what you want and tap “Download this area”.
          </Small>
        </Card>

        {progress ? (
          <Card style={styles.card}>
            <Label>Downloading</Label>
            <Text style={styles.name}>{progress.name}</Text>
            <View style={styles.bar}>
              <View style={[styles.barFill, { width: `${Math.max(2, Math.min(100, progress.percentage))}%` }]} />
            </View>
            <Small style={styles.note}>
              {Math.round(progress.percentage)}% · {progress.tiles} tiles · {formatBytes(progress.bytes)}
            </Small>
          </Card>
        ) : null}

        {error ? (
          <Card style={[styles.card, styles.warnCard]}>
            <Label>That didn't work</Label>
            <Body>{error}</Body>
          </Card>
        ) : null}

        {areas.length > 0 ? (
          <Card style={styles.card}>
            <Label>On this phone</Label>
            {areas.map((area) => (
              <View key={area.id} style={styles.row}>
                <View style={styles.rowText}>
                  <Text style={styles.name}>{area.name}</Text>
                  <Text style={styles.meta}>
                    {formatBytes(area.bytes)}
                    {area.tiles ? ` · ${area.tiles} tiles` : ''}
                    {area.state === 'active' ? ` · ${Math.round(area.percentage)}%` : ''}
                  </Text>
                  <Text style={styles.where}>{placeOf(area)}</Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Delete ${area.name}`}
                  onPress={() => confirmRemove(area)}
                  style={({ pressed }) => [styles.delete, pressed && styles.deletePressed]}
                >
                  <Text style={styles.deleteText}>Delete</Text>
                </Pressable>
              </View>
            ))}
            <Text style={styles.total}>
              {areas.length === 1 ? '1 area' : `${areas.length} areas`} · {formatBytes(total)} in all
            </Text>
          </Card>
        ) : loading ? null : (
          <Empty
            title="Nothing downloaded yet"
            body="Open the map, frame the area you skate in, and tap “Download this area”. It will still draw when you have no signal."
          />
        )}
      </View>
    </ScreenScroll>
  );
}

/**
 * Where an area is, in coordinates.
 *
 * Not a place name: naming a box would mean reverse-geocoding it, which is a
 * network call and a dependency, and the pack's own name already came from the
 * rinks that were on screen when it was made.
 */
function placeOf(area: DownloadedArea): string {
  const [west, south, east, north] = area.bounds;
  if (west === 0 && south === 0 && east === 0 && north === 0) return 'Area unknown';
  const centre = boundsCenter(area.bounds);
  return `${centre.lat.toFixed(2)}, ${centre.lon.toFixed(2)} · zoom ${area.minZoom}–${area.maxZoom}`;
}

const styles = StyleSheet.create({
  body: {
    paddingHorizontal: space.lg,
    paddingTop: space.lg,
    paddingBottom: space.xxxl,
    gap: space.md,
  },
  heading: {
    ...type.hero,
  },
  card: {
    padding: space.lg,
    gap: space.sm,
  },
  warnCard: {
    borderColor: colors.poor,
  },
  note: {
    color: colors.textFaint,
    fontSize: 12,
    lineHeight: 17,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingTop: space.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  rowText: {
    flex: 1,
  },
  name: {
    ...type.bodyStrong,
  },
  meta: {
    ...type.small,
    color: colors.textSecondary,
  },
  where: {
    ...type.small,
    color: colors.textFaint,
    fontSize: 12,
  },
  delete: {
    minHeight: HIT,
    justifyContent: 'center',
    paddingHorizontal: space.sm,
  },
  deletePressed: {
    opacity: 0.6,
  },
  deleteText: {
    ...type.smallStrong,
    color: colors.poor,
  },
  total: {
    ...type.small,
    color: colors.textMuted,
    paddingTop: space.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  bar: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.surfaceSunk,
    overflow: 'hidden',
  },
  barFill: {
    height: 6,
    backgroundColor: colors.accent,
  },
});
