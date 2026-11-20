import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Chip } from './ui';
import { amenityLine, KIND_LABEL, miles, playable } from '@/lib/format';
import { colors, HIT, radius, space, type } from '@/theme';
import type { Rink } from '@/data/types';

type Props = {
  rink: Rink;
  /** Set when the list is sorted by distance. */
  distanceMi?: number;
  saved: boolean;
  onToggleSave: (id: string) => void;
};

export const RinkCard = memo(function RinkCard({ rink, distanceMi, saved, onToggleSave }: Props) {
  return (
    <View style={styles.row}>
      {/* The flex child is this View, not the Link: on web expo-router renders an
          <a> around the Pressable, and an anchor does not inherit the flex. */}
      <View style={styles.mainSlot}>
        <Link href={`/rink/${rink.id}`} asChild>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={`${rink.name}, ${rink.city}`}
          style={({ pressed }) => [styles.main, pressed && styles.mainPressed]}
        >
          <View style={styles.headline}>
            <Text style={styles.name} numberOfLines={2}>
              {rink.name}
            </Text>
            {distanceMi !== undefined ? <Text style={styles.distance}>{miles(distanceMi)}</Text> : null}
          </View>

          <Text style={styles.where} numberOfLines={1}>
            {rink.city} · {KIND_LABEL[rink.kind]}
          </Text>

          <Text style={styles.amenities} numberOfLines={1}>
            {amenityLine(rink)}
          </Text>

          <View style={styles.chips}>
            {playable(rink) ? <Chip label="Hockey" tone="accent" /> : null}
            {rink.status === 'unverified' ? <Chip label="Unconfirmed" tone="fair" /> : null}
            {rink.status === 'closed' ? <Chip label="Closed" tone="poor" /> : null}
          </View>
        </Pressable>
        </Link>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={saved ? `Remove ${rink.name} from saved` : `Save ${rink.name}`}
        accessibilityState={{ selected: saved }}
        hitSlop={8}
        onPress={() => {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onToggleSave(rink.id);
        }}
        style={({ pressed }) => [styles.save, pressed && styles.savePressed]}
      >
        {/* A filled vs hollow star, drawn as text so there's no icon font to load. */}
        <Text style={[styles.star, saved && styles.starOn]}>{saved ? '★' : '☆'}</Text>
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'stretch',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  mainSlot: {
    flex: 1,
  },
  main: {
    flex: 1,
    padding: space.lg,
    gap: 3,
  },
  mainPressed: {
    backgroundColor: colors.pressed,
  },
  headline: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space.sm,
  },
  name: {
    ...type.heading,
    flex: 1,
  },
  distance: {
    ...type.mono,
    color: colors.textMuted,
    marginTop: 4,
  },
  where: {
    ...type.smallStrong,
  },
  amenities: {
    ...type.small,
    color: colors.textFaint,
  },
  chips: {
    flexDirection: 'row',
    gap: space.sm,
    marginTop: space.sm,
  },
  save: {
    width: HIT,
    alignItems: 'center',
    justifyContent: 'center',
    borderLeftWidth: 1,
    borderLeftColor: colors.border,
    backgroundColor: colors.surfaceAlt,
  },
  savePressed: {
    backgroundColor: colors.surfaceSunk,
  },
  star: {
    fontSize: 20,
    lineHeight: 24,
    color: colors.textFaint,
  },
  starOn: {
    color: colors.accent,
  },
});
