// The search box and filter chips, floating over the map.
//
// Map-first means these cannot live in a header above the map, because there is
// no header any more — the map is the screen. So they sit on it, on a plate
// solid enough to read against tiles, and the count under them is how you know
// the filter did something when the pins are too small to count.
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, HIT, lift, radius, space, type } from '@/theme';
import type { Filter } from '@/lib/browse';

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'hockey', label: 'Hockey' },
  { key: 'free', label: 'Free' },
  { key: 'lights', label: 'Lights' },
];

export type MapSearchProps = {
  query: string;
  onQuery: (query: string) => void;
  filter: Filter;
  onFilter: (filter: Filter) => void;
};

export function MapSearch({ query, onQuery, filter, onFilter }: MapSearchProps) {
  return (
    <View style={styles.wrap} pointerEvents="box-none">
      <TextInput
        value={query}
        onChangeText={onQuery}
        placeholder="Search a rink or a town"
        placeholderTextColor={colors.textFaint}
        style={styles.search}
        autoCorrect={false}
        autoCapitalize="none"
        clearButtonMode="while-editing"
        returnKeyType="search"
        accessibilityLabel="Search rinks"
      />

      <View style={styles.filters} pointerEvents="box-none">
        {FILTERS.map(({ key, label }) => {
          const active = filter === key;
          return (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => onFilter(key)}
              style={({ pressed }) => [
                styles.chip,
                active && styles.chipActive,
                pressed && styles.chipPressed,
              ]}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: space.sm,
  },
  search: {
    ...type.body,
    color: colors.text,
    minHeight: HIT,
    paddingHorizontal: space.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
    ...lift,
  },
  filters: {
    flexDirection: 'row',
    gap: space.sm,
  },
  chip: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: space.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    // Opaque, not the plate scrim: a chip over a dark tile has to stay legible.
    backgroundColor: colors.surface,
    ...lift,
  },
  chipActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accent,
  },
  chipPressed: {
    opacity: 0.8,
  },
  chipText: {
    ...type.smallStrong,
  },
  chipTextActive: {
    color: colors.onAccent,
  },
});
