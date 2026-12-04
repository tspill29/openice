// The map. Since 2.0 this is the app's first screen.
//
// It used to be a list with the map behind a toggle, which meant the app opened
// on a column of names when the question is almost always "what is near me".
// Now the map owns the screen, the sheet over it lists whatever is in frame, and
// the search and filters float on the map so they apply to both at once —
// there is no second place for a filter to be set and not take effect.
//
// Pins, search, filters and the sheet all run against the bundled dataset, so
// this screen works with the radio off. Two things come from a server and both
// are additions rather than requirements: the base tiles, and the check-in
// counts behind the "busiest" order. With no signal there are no counts, so
// that order is not offered and everything else behaves as it always did.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import BottomSheet, { BottomSheetFlatList, BottomSheetView } from '@gorhom/bottom-sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Empty, Small } from '@/components/ui';
import { RinkCard } from '@/components/RinkCard';
import { RinkMap } from '@/components/RinkMap';
import { RinkPeek } from '@/components/RinkPeek';
import { MapSearch } from '@/components/MapSearch';
import { DownloadArea } from '@/components/DownloadArea';
import { useDataset } from '@/data/dataset';
import { byCheckins, prepare, search, type Filter, type Searchable } from '@/lib/browse';
import { inBounds, type Bounds } from '@/lib/bounds';
import { currentLocation, type Coords } from '@/lib/geo';
import { fetchCheckinCounts } from '@/lib/api';
import { useDownloadedAreas } from '@/lib/packs';
import { useSaved } from '@/lib/saved';
import { colors, space, type } from '@/theme';
import type { Rink } from '@/data/types';

/**
 * How much of the screen the sheet takes at each rest.
 *
 * The collapsed stop is a fixed height rather than a percentage so the map
 * knows exactly how much of its bottom is covered — the attribution and the
 * peek card both sit on that number, and a percentage of an unknown screen
 * would put them a few points off on every device.
 */
const COLLAPSED = 112;
const SNAP_POINTS: (string | number)[] = [COLLAPSED, '48%', '92%'];

export default function MapScreen() {
  // The dataset is live: a snapshot fetched since launch replaces the bundled
  // one under us, and this screen re-renders with it.
  const { rinks: allRinks } = useDataset();
  const insets = useSafeAreaInsets();
  const sheet = useRef<BottomSheet>(null);

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [here, setHere] = useState<Coords | null>(null);
  const [locationNote, setLocationNote] = useState<string | null>(null);
  const [bounds, setBounds] = useState<Bounds | null>(null);
  const [selected, setSelected] = useState<Rink | null>(null);
  const [sort, setSort] = useState<'near' | 'busy'>('near');
  /** Check-ins per rink over the last week. Empty until the request lands, and
      empty for good with no signal. */
  const [checkins, setCheckins] = useState<Record<string, number>>({});
  const { saved, toggle } = useSaved();
  const { progress, error: downloadError, download } = useDownloadedAreas();

  // Ask once, on mount. A refusal is fine — the map just opens on the country
  // and the sheet stays name-sorted.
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
   * Everything that does not change while you type, done once. See
   * src/lib/browse.ts — the per-keystroke path is a single filter over an
   * already-sorted array, which is 11x cheaper at the size this is heading for.
   */
  const prepared = useMemo(() => prepare(allRinks, here), [allRinks, here]);

  /** What the search and the filter leave. These are the pins. */
  const matching = useMemo(() => search(prepared, query, filter), [prepared, query, filter]);

  /**
   * What the map's source holds.
   *
   * The chips do not change it: they are filter expressions the map applies to
   * the pins it already has, which is the difference between a tap costing
   * nothing and a tap shipping the whole dataset across the bridge again — see
   * lib/pins.ts. A typed query does rebuild it, because a clustered source
   * cannot be narrowed to a list of ids, and by then the set is small anyway.
   */
  const searching = query.trim().length > 0;
  const pins = searching ? matching : allRinks;

  /**
   * What the sheet lists: the ones actually in frame, in the order `prepare`
   * left them, so the top of the list is the closest rink on screen.
   *
   * Before the first camera report there are no bounds, so the sheet lists
   * everything the search left rather than nothing — a blank sheet for the
   * first frame would look like a filter that matched nothing.
   */
  const visible = useMemo(() => (bounds ? inBounds(matching, bounds) : matching), [matching, bounds]);

  /**
   * How the sheet is ordered.
   *
   * 'near' is `prepare`'s order and costs nothing — the list arrives sorted and
   * filtering a sorted list leaves it sorted, which is why that sort happens
   * once per location fix instead of once per keystroke. 'busy' has to copy and
   * re-sort, so it does that only while it is the chosen order.
   *
   * Ties fall back to the order already there, which is distance where we have
   * a fix: two rinks with four check-ins each are listed nearest first rather
   * than in whatever order the counts came back in.
   */
  // Nothing to sort by until some rink has a check-in, and a control that
  // reorders nothing reads as broken.
  const anyCheckins = useMemo(
    () => visible.some((rink) => (checkins[rink.id] ?? 0) > 0),
    [visible, checkins],
  );

  const ordered = useMemo(
    () => (sort === 'near' ? visible : byCheckins(visible, checkins)),
    [visible, sort, checkins],
  );

  const savedSet = useMemo(() => new Set(saved), [saved]);

  // A tap on a pin brings the sheet down to its collapsed stop, because the
  // peek card sits on top of it and a sheet at 92% would hide it.
  const handleSelect = useCallback((rink: Rink | null) => {
    setSelected(rink);
    if (rink) sheet.current?.snapToIndex(0);
  }, []);

  const clearSelection = useCallback(() => setSelected(null), []);

  /**
   * Name the area after the town you were looking at.
   *
   * `visible` is in `prepare`'s order, so its first entry is the closest rink
   * on screen — which is a better name for a box than its coordinates, and the
   * only one available without a network call. The Downloads screen shows the
   * centre point underneath it for the cases where it is not obvious.
   */
  const startDownload = useCallback(
    (box: Bounds) => {
      const nearest = visible[0];
      void download(nearest ? `${nearest.city}, ${nearest.region}` : 'Downloaded area', box);
    },
    [download, visible],
  );

  // Once per visit to this screen. The counts are a week-long tally, so polling
  // them would spend a request to watch a number that barely moves.
  useEffect(() => {
    let alive = true;
    void fetchCheckinCounts().then((result) => {
      if (alive && result.ok) setCheckins(result.data.counts ?? {});
    });
    return () => {
      alive = false;
    };
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: Searchable }) => (
      <RinkCard
        rink={item}
        distanceMi={item.distance_mi}
        checkins={checkins[item.id]}
        saved={savedSet.has(item.id)}
        onToggleSave={toggle}
      />
    ),
    [savedSet, toggle, checkins],
  );

  const selectedDistance = selected
    ? (matching.find((rink) => rink.id === selected.id)?.distance_mi ?? undefined)
    : undefined;

  return (
    <View style={styles.fill}>
      <RinkMap
        rinks={pins}
        matches={matching}
        chip={filter}
        here={here}
        selectedId={selected?.id ?? null}
        onSelect={handleSelect}
        onBoundsChange={setBounds}
        bottomInset={COLLAPSED}
      />

      <View style={[styles.chrome, { top: insets.top + space.sm }]} pointerEvents="box-none">
        <MapSearch query={query} onQuery={setQuery} filter={filter} onFilter={setFilter} />
        <DownloadArea bounds={bounds} progress={progress} onDownload={startDownload} />
      </View>

      {selected ? (
        <View style={styles.peek} pointerEvents="box-none">
          <RinkPeek
            rink={selected}
            distanceMi={selectedDistance}
            saved={savedSet.has(selected.id)}
            onToggleSave={toggle}
            onClose={clearSelection}
          />
        </View>
      ) : null}

      <BottomSheet
        ref={sheet}
        index={1}
        snapPoints={SNAP_POINTS}
        enableDynamicSizing={false}
        backgroundStyle={styles.sheet}
        handleIndicatorStyle={styles.handle}
      >
        <BottomSheetView style={styles.sheetHeader}>
          {/* The line that says what the order is becomes the control that
              changes it, rather than a separate chip row over the map: there is
              one statement of the order and tapping it is how you change it.
              It is plain text until there is a second order to offer. */}
          <Pressable
            accessibilityRole={anyCheckins ? 'button' : 'text'}
            accessibilityLabel={
              anyCheckins
                ? sort === 'near'
                  ? 'Sorted by distance. Tap to sort by check-ins this week.'
                  : 'Sorted by check-ins this week. Tap to sort by distance.'
                : undefined
            }
            disabled={!anyCheckins}
            hitSlop={8}
            onPress={() => setSort((prev) => (prev === 'near' ? 'busy' : 'near'))}
          >
            <Text style={styles.count}>
              {visible.length === allRinks.length
                ? `${allRinks.length} outdoor rinks`
                : `${visible.length} ${visible.length === 1 ? 'rink' : 'rinks'} in view`}
              {sort === 'busy' ? ', busiest this week' : here ? ', closest first' : ', by name'}
              {anyCheckins ? <Text style={styles.sortHint}>  change</Text> : null}
            </Text>
          </Pressable>
          {downloadError ? <Small style={styles.warn}>{downloadError}</Small> : null}
          {locationNote ? <Small style={styles.note}>{locationNote}</Small> : null}
          {filter === 'hockey' ? (
            <Small style={styles.note}>
              Only rinks somebody has confirmed you can bring a stick to. Plenty more allow it and
              nobody has told us yet.
            </Small>
          ) : null}
        </BottomSheetView>

        <BottomSheetFlatList
          data={ordered}
          keyExtractor={(rink) => rink.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          keyboardDismissMode="on-drag"
          ListEmptyComponent={
            <Empty
              title={query || filter !== 'all' ? 'Nothing matches' : 'No rinks in view'}
              body={
                query
                  ? `No rink or town called “${query.trim()}” in the dataset yet. If you know one, add it from the More tab.`
                  : filter !== 'all'
                    ? 'No rinks match that filter. Clear it, or move the map.'
                    : 'Zoom out or move the map to find some.'
              }
            />
          }
        />
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  chrome: {
    position: 'absolute',
    left: space.lg,
    right: space.lg,
    gap: space.sm,
  },
  peek: {
    position: 'absolute',
    left: space.lg,
    right: space.lg,
    bottom: COLLAPSED + space.sm,
  },
  sheet: {
    backgroundColor: colors.surface,
  },
  handle: {
    backgroundColor: colors.borderStrong,
  },
  sortHint: {
    ...type.small,
    color: colors.accent,
  },
  sheetHeader: {
    paddingHorizontal: space.lg,
    paddingBottom: space.sm,
    gap: space.xs,
  },
  count: {
    ...type.smallStrong,
    color: colors.text,
  },
  note: {
    color: colors.textFaint,
    fontSize: 12,
    lineHeight: 17,
  },
  warn: {
    color: colors.poor,
    fontSize: 12,
    lineHeight: 17,
  },
  list: {
    paddingHorizontal: space.lg,
    paddingBottom: space.xxxl,
    gap: space.md,
  },
});
