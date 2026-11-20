// The directory. This is the app's main job, so it does it with no network: the
// list, the search and the filters all run against the bundled dataset.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Empty, Screen, Small } from '@/components/ui';
import { RinkCard } from '@/components/RinkCard';
import { allRinks } from '@/data/rinks';
import { playable } from '@/lib/format';
import { byDistance, currentLocation, type Coords } from '@/lib/geo';
import { useSaved } from '@/lib/saved';
import { colors, HIT, radius, space, type } from '@/theme';
import type { Rink } from '@/data/types';

type Filter = 'all' | 'hockey' | 'free' | 'lights';

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'hockey', label: 'Hockey' },
  { key: 'free', label: 'Free' },
  { key: 'lights', label: 'Lights' },
];

function matches(rink: Rink, filter: Filter): boolean {
  switch (filter) {
    case 'hockey':
      return playable(rink);
    case 'free':
      return rink.cost === 'free';
    case 'lights':
      return rink.lights === true;
    default:
      return true;
  }
}

export default function RinksScreen() {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [here, setHere] = useState<Coords | null>(null);
  const [locationNote, setLocationNote] = useState<string | null>(null);
  const { saved, toggle } = useSaved();

  // Ask once, on mount. A refusal is fine — the list just stays name-sorted.
  useEffect(() => {
    let alive = true;
    currentLocation().then((result) => {
      if (!alive) return;
      if (result.ok) {
        setHere(result.coords);
      } else {
        setLocationNote(
          result.reason === 'denied'
            ? 'Sorted by name. Turn on location to see what is closest.'
            : 'Could not get a location fix. Sorted by name.',
        );
      }
    });
    return () => {
      alive = false;
    };
  }, []);

  const rinks = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const filtered = allRinks.filter((rink) => {
      if (!matches(rink, filter)) return false;
      if (!needle) return true;
      return (
        rink.name.toLowerCase().includes(needle) ||
        rink.city.toLowerCase().includes(needle) ||
        rink.region.toLowerCase() === needle
      );
    });
    return here ? byDistance(filtered, here) : filtered;
  }, [query, filter, here]);

  const savedSet = useMemo(() => new Set(saved), [saved]);

  const renderItem = useCallback(
    ({ item }: { item: Rink & { distance_mi?: number } }) => (
      <RinkCard
        rink={item}
        distanceMi={item.distance_mi}
        saved={savedSet.has(item.id)}
        onToggleSave={toggle}
      />
    ),
    [savedSet, toggle],
  );

  return (
    <Screen>
      <FlatList
        data={rinks}
        keyExtractor={(rink) => rink.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        keyboardDismissMode="on-drag"
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.heading}>Open Ice</Text>
            <Small style={styles.subhead}>
              {allRinks.length} outdoor rinks, {here ? 'closest first' : 'sorted by name'}.
            </Small>

            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search a rink or a town"
              placeholderTextColor={colors.textFaint}
              style={styles.search}
              autoCorrect={false}
              autoCapitalize="none"
              clearButtonMode="while-editing"
              returnKeyType="search"
              accessibilityLabel="Search rinks"
            />

            <View style={styles.filters}>
              {FILTERS.map(({ key, label }) => {
                const active = filter === key;
                return (
                  <Pressable
                    key={key}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    onPress={() => setFilter(key)}
                    style={({ pressed }) => [
                      styles.filter,
                      active && styles.filterActive,
                      pressed && styles.filterPressed,
                    ]}
                  >
                    <Text style={[styles.filterText, active && styles.filterTextActive]}>{label}</Text>
                  </Pressable>
                );
              })}
            </View>

            {locationNote ? <Small style={styles.note}>{locationNote}</Small> : null}

            {filter === 'hockey' ? (
              <Small style={styles.note}>
                Only rinks somebody has confirmed you can bring a stick to. Plenty more allow it and
                nobody has told us yet.
              </Small>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          <Empty
            title="Nothing matches"
            body={
              query
                ? `No rink or town called “${query.trim()}” in the dataset yet. If you know one, add it from the More tab.`
                : 'No rinks match that filter.'
            }
          />
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: space.lg,
    paddingBottom: space.xxxl,
    gap: space.md,
  },
  header: {
    paddingTop: space.lg,
    paddingBottom: space.xs,
    gap: space.sm,
  },
  heading: {
    ...type.hero,
  },
  subhead: {
    marginTop: -space.xs,
  },
  search: {
    ...type.body,
    color: colors.text,
    minHeight: HIT,
    marginTop: space.sm,
    paddingHorizontal: space.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
  },
  filters: {
    flexDirection: 'row',
    gap: space.sm,
    marginTop: space.xs,
  },
  filter: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: space.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  filterActive: {
    borderColor: colors.accent,
    backgroundColor: '#e6f1f8',
  },
  filterPressed: {
    backgroundColor: colors.surfaceSunk,
  },
  filterText: {
    ...type.smallStrong,
  },
  filterTextActive: {
    color: colors.accent,
  },
  note: {
    color: colors.textFaint,
    fontSize: 12,
    lineHeight: 17,
  },
});
