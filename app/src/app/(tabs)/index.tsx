// Browse. The app's main job, so it does it with no network: the list, the
// search, the filters and the map pins all run against the bundled dataset.
//
// List and map are one screen behind a toggle rather than two tabs. They are
// two views of the same search, and splitting them meant a filter set in one
// place did nothing in the other.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Empty, Screen, Small } from '@/components/ui';
import { RinkCard } from '@/components/RinkCard';
import { RinkMap } from '@/components/RinkMap';
import { allRinks } from '@/data/rinks';
import { playable } from '@/lib/format';
import { byDistance, currentLocation, type Coords } from '@/lib/geo';
import { useSaved } from '@/lib/saved';
import { colors, HIT, radius, space, type } from '@/theme';
import type { Rink } from '@/data/types';

type Filter = 'all' | 'hockey' | 'free' | 'lights';
type View_ = 'list' | 'map';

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

export default function BrowseScreen() {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [view, setView] = useState<View_>('list');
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
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View style={styles.titleText}>
            <Text style={styles.heading}>Open Ice</Text>
            <Small style={styles.subhead}>
              {rinks.length === allRinks.length
                ? `${allRinks.length} outdoor rinks`
                : `${rinks.length} of ${allRinks.length} rinks`}
              {here ? ', closest first' : ', by name'}
            </Small>
          </View>

          <View style={styles.toggle}>
            {(['list', 'map'] as const).map((key) => (
              <Pressable
                key={key}
                accessibilityRole="button"
                accessibilityState={{ selected: view === key }}
                accessibilityLabel={key === 'list' ? 'Show the list' : 'Show the map'}
                onPress={() => setView(key)}
                style={[styles.toggleItem, view === key && styles.toggleItemOn]}
              >
                <Text style={[styles.toggleText, view === key && styles.toggleTextOn]}>
                  {key === 'list' ? 'List' : 'Map'}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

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
      </View>

      {view === 'map' ? (
        <RinkMap rinks={rinks} here={here} />
      ) : (
        <FlatList
          data={rinks}
          keyExtractor={(rink) => rink.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          keyboardDismissMode="on-drag"
          ListHeaderComponent={
            <View style={styles.notes}>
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
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: space.lg,
    paddingTop: space.lg,
    paddingBottom: space.md,
    gap: space.sm,
    backgroundColor: colors.bg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: space.md,
  },
  titleText: {
    flex: 1,
  },
  heading: {
    ...type.hero,
  },
  subhead: {
    marginTop: -space.xs,
  },
  toggle: {
    flexDirection: 'row',
    marginTop: space.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  toggleItem: {
    minHeight: 34,
    justifyContent: 'center',
    paddingHorizontal: space.md,
  },
  toggleItemOn: {
    backgroundColor: colors.accent,
  },
  toggleText: {
    ...type.smallStrong,
    color: colors.textMuted,
  },
  toggleTextOn: {
    color: colors.onAccent,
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
  },
  filters: {
    flexDirection: 'row',
    gap: space.sm,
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
    backgroundColor: colors.surfaceAlt,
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
  list: {
    paddingHorizontal: space.lg,
    paddingBottom: space.xxxl,
    gap: space.md,
  },
  notes: {
    gap: space.sm,
    paddingTop: space.md,
  },
  note: {
    color: colors.textFaint,
    fontSize: 12,
    lineHeight: 17,
  },
});
