import { useMemo } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { Empty, Screen, Small } from '@/components/ui';
import { RinkCard } from '@/components/RinkCard';
import { useDataset } from '@/data/dataset';
import { useSaved } from '@/lib/saved';
import { space, type } from '@/theme';
import type { Rink } from '@/data/types';

export default function SavedScreen() {
  const { byId } = useDataset();
  const { saved, ready, toggle } = useSaved();

  // A saved id can outlive its rink if the dataset drops one; skip quietly
  // rather than rendering a hole. More likely now than it was: the dataset can
  // change under the app, not only between App Store releases.
  const rinks = useMemo(
    () => saved.map((id) => byId.get(id)).filter((rink): rink is Rink => rink !== undefined),
    [saved, byId],
  );

  const savedSet = useMemo(() => new Set(saved), [saved]);

  if (!ready) return <Screen />;

  return (
    <Screen>
      <FlatList
        data={rinks}
        keyExtractor={(rink) => rink.id}
        renderItem={({ item }) => (
          <RinkCard rink={item} saved={savedSet.has(item.id)} onToggleSave={toggle} />
        )}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          rinks.length > 0 ? (
            <View style={styles.header}>
              <Text style={styles.heading}>Saved</Text>
              <Small>{rinks.length === 1 ? '1 rink' : `${rinks.length} rinks`}, newest first.</Small>
            </View>
          ) : null
        }
        ListEmptyComponent={
          <Empty
            title="Nothing saved"
            body="Tap the star on a rink to keep it here. Saved rinks stay on this phone — no account, nothing synced."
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
    gap: 2,
  },
  heading: {
    ...type.hero,
  },
});
