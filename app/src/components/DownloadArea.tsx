// "Download this area", on the map.
//
// It sits on the map rather than on a settings screen because the thing being
// downloaded is whatever you are looking at: the frame IS the argument. And it
// carries the size before the tap, which is the whole difference between an
// offline map you chose and one that quietly ate your data on a hotel wifi.
//
// The size is an estimate — MapLibre cannot tell us what a pack will weigh
// until it has downloaded it. See src/lib/offline.ts for what the number is
// made of and how it was measured.
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { estimateArea, formatBytes } from '@/lib/offline';
import { colors, HIT, lift, radius, space, type } from '@/theme';
import type { Bounds } from '@/lib/bounds';
import type { Progress } from '@/lib/packs';

export type DownloadAreaProps = {
  /** The camera's current frame. Null before the map has reported one. */
  bounds: Bounds | null;
  /** Set while a pack is downloading, from useDownloadedAreas. */
  progress: Progress | null;
  onDownload: (bounds: Bounds) => void;
};

export function DownloadArea({ bounds, progress, onDownload }: DownloadAreaProps) {
  const area = useMemo(() => (bounds ? estimateArea(bounds) : null), [bounds]);

  if (progress) {
    return (
      <View style={[styles.pill, styles.busy]} accessibilityRole="progressbar">
        <Text style={styles.busyText} numberOfLines={1}>
          Downloading {Math.round(progress.percentage)}% · {formatBytes(progress.bytes)}
        </Text>
      </View>
    );
  }

  if (!area || area.tiles === 0) return null;

  // Too big is said as what to do about it, not as a refusal. The tap is still
  // live so the reason lands somewhere a person reads.
  const label = area.tooBig ? 'Too big — zoom in' : `Download this area · ${area.label}`;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        area.tooBig
          ? `This area is ${area.label}, too big to download. Zoom in.`
          : `Download this area for offline use, about ${area.label}`
      }
      onPress={() => bounds && onDownload(bounds)}
      style={({ pressed }) => [styles.pill, area.tooBig && styles.over, pressed && styles.pressed]}
    >
      <Text style={[styles.text, area.tooBig && styles.overText]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: space.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
    ...lift,
  },
  over: {
    borderColor: colors.border,
    backgroundColor: colors.surfaceAlt,
  },
  busy: {
    borderColor: colors.accent,
    backgroundColor: colors.accent,
    minHeight: HIT - 12,
  },
  pressed: {
    opacity: 0.8,
  },
  text: {
    ...type.smallStrong,
    color: colors.accent,
  },
  overText: {
    color: colors.textMuted,
  },
  busyText: {
    ...type.smallStrong,
    color: colors.onAccent,
  },
});
