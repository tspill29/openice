import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { Body, Card, Label, ScreenScroll, Small } from '@/components/ui';
import { allRinks, DATASET_ETAG, regionSummary } from '@/data/rinks';
import { config } from '@/lib/config';
import { colors, HIT, space, type } from '@/theme';

export default function MoreScreen() {
  const regions = regionSummary();

  return (
    <ScreenScroll>
      <View style={styles.body}>
        <Text style={styles.heading}>More</Text>

        <Card style={styles.card}>
          <Label>Add to the map</Label>
          <Body>
            Know a rink that isn't here? Send it in. A person reads every submission before it
            reaches the dataset, so nothing lands on the map unchecked.
          </Body>
          <Link href="/submit" asChild>
            <Pressable accessibilityRole="link" style={({ pressed }) => [styles.action, pressed && styles.actionPressed]}>
              <Text style={styles.actionText}>Add a rink ›</Text>
            </Pressable>
          </Link>
        </Card>

        <Card style={styles.card}>
          <Label>What's in here</Label>
          <Body>
            {allRinks.length} rinks{regions.length ? ` across ${regions.map((r) => r.label).join(', ')}` : ''}.
            The list is open data — anyone can read it, correct it or reuse it.
          </Body>
          {regions.map((region) => (
            <View key={region.code} style={styles.regionRow}>
              <Text style={styles.regionName}>{region.label}</Text>
              <Text style={styles.regionCount}>{region.count}</Text>
            </View>
          ))}
          <Row label="See the dataset" onPress={() => void WebBrowser.openBrowserAsync(config.datasetUrl)} />
          <Row label="How to add or fix a rink" onPress={() => void WebBrowser.openBrowserAsync(config.contributeUrl)} />
        </Card>

        <Card style={styles.card}>
          <Label>Ice safety</Label>
          <Body>
            Ponds and lakes in here are natural water. No app and no forecast can tell you the ice is
            thick enough to stand on. Check with whoever maintains it, go with somebody, and if you
            are not sure, don't.
          </Body>
        </Card>

        <Card style={styles.card}>
          <Label>Reports from other skaters</Label>
          <Body>
            Condition reports are written by whoever was at the rink. We don't check them before
            they appear, so some will be wrong and the odd one will be worse than wrong. Tap Report
            on anything that shouldn't be there — two reports hide it until a person has looked.
          </Body>
          <Row
            label={`Email us: ${config.contactEmail}`}
            onPress={() => void Linking.openURL(`mailto:${config.contactEmail}?subject=Open%20Ice`)}
          />
        </Card>

        <Card style={styles.card}>
          <Label>Privacy</Label>
          <Body>
            There are no accounts. The app sends a random id for this phone when you post a report or
            a rating — that's how one person gets one rating per rink. No name, no email, no
            tracking. Your location, if you share it, is used on the phone to sort the list and is
            never sent anywhere. Saved rinks stay on the phone.
          </Body>
        </Card>

        <Small style={styles.footer}>
          Open Ice — a Fjallout product. Dataset build {DATASET_ETAG}.
        </Small>
      </View>
    </ScreenScroll>
  );
}

function Row({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.action, pressed && styles.actionPressed]}
    >
      <Text style={styles.actionText}>{label} ›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  body: {
    paddingHorizontal: space.lg,
    paddingTop: space.lg,
    gap: space.md,
  },
  heading: {
    ...type.hero,
    marginBottom: space.xs,
  },
  card: {
    gap: space.sm,
  },
  action: {
    minHeight: HIT - 10,
    justifyContent: 'center',
    marginTop: space.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: space.sm,
  },
  actionPressed: {
    opacity: 0.6,
  },
  actionText: {
    ...type.bodyStrong,
    color: colors.accent,
  },
  regionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  regionName: {
    ...type.smallStrong,
  },
  regionCount: {
    ...type.mono,
    color: colors.textMuted,
  },
  footer: {
    marginTop: space.lg,
    color: colors.textFaint,
    fontSize: 12,
  },
});
