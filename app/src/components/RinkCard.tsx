// A rink in a list.
//
// Shaped the way the trail apps shape theirs: picture first, then the name,
// then one line of place, then a single row of the few numbers that decide
// whether you get in the car. The detail belongs on the rink's own page.
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Chip } from './ui';
import { RinkPhoto } from './RinkPhoto';
import { photoUrl } from '@/lib/api';
import { BOARDS_LABEL, COST_LABEL, KIND_LABEL, miles, playable } from '@/lib/format';
import { colors, radius, space, type } from '@/theme';
import type { Rink } from '@/data/types';

type Props = {
  rink: Rink;
  /** Set when the list is sorted by distance. */
  distanceMi?: number;
  /** Shown only where somebody has actually rated the rink. */
  rating?: { average: number | null; count: number } | null;
  /** Check-ins in the last week. Absent, or zero, means nothing is shown. */
  checkins?: number;
  saved: boolean;
  onToggleSave: (id: string) => void;
};

/**
 * The stats line. Only facts the dataset asserts, in the order a skater cares
 * about them: how far, how much ice, and whether it is a real sheet.
 */
function stats(rink: Rink, distanceMi?: number, checkins?: number): string[] {
  const bits: string[] = [];
  if (distanceMi !== undefined) bits.push(miles(distanceMi));
  // Before the fixed facts, because it is the only one that changed this week.
  if (checkins) bits.push(checkins === 1 ? '1 skater this week' : `${checkins} this week`);
  bits.push(rink.sheets === 1 ? '1 sheet' : `${rink.sheets} sheets`);
  if (rink.boards === 'full') bits.push('boards');
  if (rink.lights) bits.push('lights');
  if (rink.cost === 'free') bits.push('free');
  else if (rink.cost !== 'unknown') bits.push(COST_LABEL[rink.cost].toLowerCase());
  return bits;
}

export const RinkCard = memo(function RinkCard({
  rink,
  distanceMi,
  rating,
  checkins,
  saved,
  onToggleSave,
}: Props) {
  const rated = rating && rating.count > 0 && rating.average !== null;

  return (
    <View style={styles.card}>
      <Link href={`/rink/${rink.id}`} asChild>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={`${rink.name}, ${rink.city}`}
          style={({ pressed }) => [styles.press, pressed && styles.pressed]}
        >
          <View style={styles.photoWrap}>
            <RinkPhoto
              id={rink.id}
              kind={rink.kind}
              boards={rink.boards}
              photo={rink.photos?.[0] ? photoUrl(rink.photos[0].url) : null}
              height={148}
            />
            <View style={styles.photoChips}>
              {playable(rink) ? <Chip label="Hockey" tone="accent" /> : null}
              {rink.provenance === 'contributed' ? (
                <Chip label="From a skater" tone="fair" />
              ) : rink.status === 'unverified' ? (
                <Chip label="Unconfirmed" tone="fair" />
              ) : null}
              {rink.status === 'closed' ? <Chip label="Closed" tone="poor" /> : null}
            </View>
          </View>

          <View style={styles.body}>
            <Text style={styles.name} numberOfLines={2}>
              {rink.name}
            </Text>

            <Text style={styles.where} numberOfLines={1}>
              {rink.city}, {rink.region} · {KIND_LABEL[rink.kind]}
            </Text>

            {rated ? (
              <View style={styles.ratingRow}>
                <Text style={styles.star}>★</Text>
                <Text style={styles.rating}>{rating.average!.toFixed(1)}</Text>
                <Text style={styles.ratingCount}>
                  ({rating.count} {rating.count === 1 ? 'rating' : 'ratings'})
                </Text>
              </View>
            ) : null}

            <Text style={styles.stats} numberOfLines={1}>
              {stats(rink, distanceMi, checkins).join(' · ')}
            </Text>
          </View>
        </Pressable>
      </Link>

      {/* Over the artwork, the way the trail apps do it — reachable without
          opening the rink, and out of the way of the text. */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={saved ? `Remove ${rink.name} from saved` : `Save ${rink.name}`}
        accessibilityState={{ selected: saved }}
        hitSlop={10}
        onPress={() => {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onToggleSave(rink.id);
        }}
        style={({ pressed }) => [styles.save, pressed && styles.savePressed]}
      >
        <Text style={[styles.saveIcon, saved && styles.saveIconOn]}>{saved ? '★' : '☆'}</Text>
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  press: {
    width: '100%',
  },
  pressed: {
    backgroundColor: colors.pressed,
  },
  photoWrap: {
    width: '100%',
  },
  photoChips: {
    position: 'absolute',
    left: space.md,
    bottom: space.md,
    flexDirection: 'row',
    gap: space.sm,
  },
  body: {
    padding: space.lg,
    gap: 3,
  },
  name: {
    ...type.heading,
  },
  where: {
    ...type.small,
    color: colors.textMuted,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  star: {
    color: colors.fair,
    fontSize: 14,
  },
  rating: {
    ...type.smallStrong,
    color: colors.text,
  },
  ratingCount: {
    ...type.small,
    color: colors.textFaint,
  },
  stats: {
    ...type.smallStrong,
    color: colors.textSecondary,
    marginTop: 2,
  },
  save: {
    position: 'absolute',
    top: space.sm,
    right: space.sm,
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: colors.scrim,
  },
  savePressed: {
    backgroundColor: colors.band,
  },
  saveIcon: {
    fontSize: 19,
    lineHeight: 23,
    color: colors.onBand,
  },
  saveIconOn: {
    color: colors.fair,
  },
});
