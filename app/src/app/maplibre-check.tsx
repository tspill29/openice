// DELETE BEFORE SUBMISSION. This is the phase 1 spike from docs/V2-PLAN.md: it
// proves the MapLibre engine draws and that an offline pack downloads on a real
// device. It is not linked from anywhere, and the review notes promise the app
// has no undocumented screens, so it goes out with phase 2.
import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  Camera,
  Map,
  OfflineManager,
  type OfflinePack,
  type OfflinePackStatus,
} from '@maplibre/maplibre-react-native';
import { colors, radius, space, type } from '@/theme';

// Our own stack now: the Protomaps extract in R2, served as plain z/x/y by the
// Worker in basemap/, with the style, glyphs and sprites from the same host. It
// started out on demotiles.maplibre.org to prove the engine alone; what this
// tests now is the engine, the tiles, the fonts and the offline downloader
// together, which is the whole of phase 1.
const STYLE = 'https://tiles.fjallout.com/style.json';

// Colorado Springs, and a box around it to download.
const CENTER: [number, number] = [-104.8214, 38.8339];
const BOUNDS: [number, number, number, number] = [-105.05, 38.72, -104.6, 38.96];

export default function MapLibreCheck() {
  const [log, setLog] = useState<string[]>([]);
  const [packs, setPacks] = useState<OfflinePack[]>([]);
  const say = useCallback((line: string) => setLog((l) => [...l.slice(-7), line]), []);

  const refresh = useCallback(async () => {
    try {
      const list = await OfflineManager.getPacks();
      setPacks(list);
      say(`${list.length} pack${list.length === 1 ? '' : 's'} on this device`);
    } catch (e) {
      say(`getPacks failed: ${String(e)}`);
    }
  }, [say]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const download = useCallback(async () => {
    say('createPack z8-14 over Colorado Springs');
    try {
      await OfflineManager.createPack(
        {
          mapStyle: STYLE,
          bounds: BOUNDS,
          minZoom: 8,
          // The archive stops at 14 and MapLibre overzooms above it, so asking
          // for more would be asking for tiles that do not exist.
          maxZoom: 14,
          metadata: { name: 'Colorado Springs', cut: new Date().toISOString() },
        },
        (_pack: OfflinePack, status: OfflinePackStatus) => {
          const mb = (status.completedResourceSize / 1e6).toFixed(1);
          say(`${status.state} ${status.percentage.toFixed(0)}% — ${status.completedTileCount} tiles, ${mb} MB`);
        },
        (_pack: OfflinePack, error: { message: string }) => say(`error: ${error.message}`),
      );
    } catch (e) {
      say(`createPack threw: ${String(e)}`);
    }
  }, [say]);

  const wipe = useCallback(async () => {
    for (const p of packs) {
      try {
        await OfflineManager.deletePack(p.id);
        say(`deleted ${p.id}`);
      } catch (e) {
        say(`delete failed: ${String(e)}`);
      }
    }
    void refresh();
  }, [packs, refresh, say]);

  return (
    <View style={styles.fill}>
      <Map mapStyle={STYLE} style={styles.fill}>
        <Camera initialViewState={{ center: CENTER, zoom: 10 }} />
      </Map>
      <View style={styles.panel}>
        <View style={styles.row}>
          <Button label="Download this area" onPress={download} />
          <Button label="Delete packs" onPress={wipe} />
          <Button label="Refresh" onPress={refresh} />
        </View>
        <ScrollView style={styles.log}>
          {log.map((line, i) => (
            <Text key={i} style={styles.line}>
              {line}
            </Text>
          ))}
        </ScrollView>
      </View>
    </View>
  );
}

function Button({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable style={styles.button} onPress={onPress}>
      <Text style={styles.buttonLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  panel: {
    position: 'absolute',
    left: space.md,
    right: space.md,
    bottom: space.xl,
    padding: space.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  row: { flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' },
  button: {
    paddingVertical: space.sm,
    paddingHorizontal: space.md,
    backgroundColor: colors.accent,
    borderRadius: radius.sm,
  },
  buttonLabel: { ...type.small, color: colors.bg },
  log: { maxHeight: 140, marginTop: space.sm },
  line: { ...type.small, color: colors.textMuted },
});
