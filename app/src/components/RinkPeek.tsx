// The card that appears when you tap a pin.
//
// Map-first means a tap on a pin has to answer "is this worth driving to" and
// "how do I get there" without leaving the map. So: the name, where it is, the
// same stats line the list card carries, and the two things somebody does with
// a rink they just found — directions and sending it to whoever they skate
// with. Everything else is a tap away on the rink's own page.
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Button } from './ui';
import { COST_LABEL, miles } from '@/lib/format';
import { openDirections, shareRink } from '@/lib/links';
import { card, colors, HIT, lift, space, type } from '@/theme';
import type { Rink } from '@/data/types';

/** The same facts as the list card, in the same order, so the two agree. */
function stats(rink: Rink, distanceMi?: number): string {
  const bits: string[] = [];
  if (distanceMi !== undefined) bits.push(miles(distanceMi));
  bits.push(rink.sheets === 1 ? '1 sheet' : `${rink.sheets} sheets`);
  if (rink.boards === 'full') bits.push('boards');
  if (rink.lights) bits.push('lights');
  if (rink.cost === 'free') bits.push('free');
  else if (rink.cost !== 'unknown') bits.push(COST_LABEL[rink.cost].toLowerCase());
  return bits.join(' · ');
}

export type RinkPeekProps = {
  rink: Rink;
  distanceMi?: number;
  saved: boolean;
  onToggleSave: (id: string) => void;
  onClose: () => void;
};

export const RinkPeek = memo(function RinkPeek({ rink, distanceMi, saved, onToggleSave, onClose }: RinkPeekProps) {
  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`${rink.name}, ${rink.city}. Open the rink`}
        onPress={() => {
          void Haptics.selectionAsync();
          router.push(`/rink/${rink.id}`);
        }}
        style={({ pressed }) => [styles.body, pressed && styles.pressed]}
      >
        <View style={styles.text}>
          <Text style={styles.name} numberOfLines={1}>
            {rink.name}
          </Text>
          <Text style={styles.where} numberOfLines={1}>
            {rink.city}, {rink.region}
          </Text>
          <Text style={styles.stats} numberOfLines={1}>
            {stats(rink, distanceMi)}
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={saved ? `Remove ${rink.name} from saved` : `Save ${rink.name}`}
          accessibilityState={{ selected: saved }}
          hitSlop={8}
          onPress={() => {
            void Haptics.selectionAsync();
            onToggleSave(rink.id);
          }}
          style={styles.save}
        >
          <Text style={[styles.saveMark, saved && styles.saveMarkOn]}>{saved ? '★' : '☆'}</Text>
        </Pressable>
      </Pressable>

      <View style={styles.actions}>
        <Button
          title="Directions"
          accessibilityLabel={`Directions to ${rink.name}`}
          onPress={() => openDirections(rink)}
          style={styles.grow}
        />
        <Button
          title="Share"
          variant="quiet"
          accessibilityLabel={`Share ${rink.name}`}
          onPress={() => shareRink(rink)}
          style={styles.grow}
        />
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close"
        hitSlop={8}
        onPress={onClose}
        style={styles.close}
      >
        <Text style={styles.closeMark}>✕</Text>
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    ...card,
    ...lift,
    padding: space.md,
    gap: space.sm,
  },
  body: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space.sm,
  },
  pressed: {
    opacity: 0.7,
  },
  text: {
    flex: 1,
    // Room for the close mark in the corner.
    paddingRight: space.lg,
  },
  name: {
    ...type.heading,
  },
  where: {
    ...type.small,
    color: colors.textMuted,
  },
  stats: {
    ...type.small,
    color: colors.textFaint,
    marginTop: space.xs,
  },
  save: {
    minWidth: HIT,
    minHeight: HIT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveMark: {
    fontSize: 22,
    color: colors.textFaint,
  },
  saveMarkOn: {
    color: colors.accent,
  },
  actions: {
    flexDirection: 'row',
    gap: space.sm,
  },
  grow: {
    flex: 1,
  },
  close: {
    position: 'absolute',
    top: space.xs,
    right: space.xs,
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeMark: {
    ...type.small,
    color: colors.textFaint,
    fontSize: 15,
  },
});
