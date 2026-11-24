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
import { useDataset } from '@/data/dataset';
import { prepare, search, type Filter, type Searchable } from '@/lib/browse';
import { currentLocation, type Coords } from '@/lib/geo';
import { useSaved } from '@/lib/saved';
import { colors, HIT, radius, space, type } from '@/theme';

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'hockey', label: 'Hockey' },
  { key: 'free', label: 'Free' },
  { key: 'lights', label: 'Lights' },
];

type View_ = 'list' | 'map';

export default function BrowseScreen() {
  // The dataset is live: a snapshot fetched since launch replaces the bundled
  // one under us, and this screen re-renders with it.
  const { rinks: allRinks } = useDataset();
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

  /**
   * Everything that does not change while you type, done once.
   *
   * The screen used to measure the distance to every rink and re-sort on every
   * keystroke. Neither depends on the query: the distances are fixed once we
   * know where you are, and filtering a sorted list leaves it sorted. Lowering
   * the case of every name and town on each keystroke was the other half.
   *
   * Measured on the bundled dataset grown to the size the builder is heading
   * for: 18 ms a keystroke at 20,000 rinks became 1.7 ms, for one 29 ms pass
   * when your location arrives — and that is desktop V8, so the saving on a
   * phone is larger.
   */
  /**
   * Everything that does not change while you type, done once. See
   * src/lib/browse.ts — the per-keystroke path is a single filter over an
   * already-sorted array, which is 11x cheaper at the size this is heading for.
   */
  const prepared = useMemo(() => prepare(allRinks, here), [allRinks, here]);
  const rinks = useMemo(() => search(prepared, query, filter), [prepared, query, filter]);

  const savedSet = useMemo(() => new Set(saved), [saved]);

  const renderItem = useCallback(
    ({ item }: { item: Searchable }) => (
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
