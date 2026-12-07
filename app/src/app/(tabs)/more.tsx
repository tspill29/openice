import { useCallback, useMemo, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { Body, Card, Label, ScreenScroll, Small } from '@/components/ui';
import { refreshDataset, useDataset, type RefreshOutcome } from '@/data/dataset';
import { regionSummary } from '@/data/rinks';
import { config } from '@/lib/config';
import { timeAgo } from '@/lib/format';
import { colors, HIT, space, type } from '@/theme';

/** What a manual check turned up. Said plainly, including when it found nothing. */
const CHECK_RESULT: Record<RefreshOutcome, string> = {
  updated: 'Updated. The list you are looking at is current.',
  unchanged: 'Already up to date.',
  rejected: "That didn't come through properly, so nothing changed.",
  offline: 'No connection. The rinks you have still work offline.',
};

export default function MoreScreen() {
  const { rinks, etag, generated, source } = useDataset();
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<RefreshOutcome | null>(null);

  // Memoised because it walks the whole directory and this screen re-renders
  // for reasons that have nothing to do with it: one tap on "check for
  // updates" sets `checking` and `result` and costs two or three renders.
  // 0.27 ms a render today and 2.27 ms at 20,000 rinks -- small, and the only
  // screen left that recomputed over the dataset on every render while every
  // other one memoised.
  const regions = useMemo(() => regionSummary(rinks), [rinks]);

  // The app checks for itself every few hours. This is for the skater who knows
  // a rink went in last week and wants it now, and for us when a release needs
  // proving on a real phone.
  const check = useCallback(() => {
    setChecking(true);
    setResult(null);
    void refreshDataset().then((outcome) => {
      setResult(outcome);
      setChecking(false);
    });
  }, []);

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

        {/*
          Its own card, and not a second row under "add a rink", because it is a
          different kind of contribution: not a rink you found, a rink you made.
          Nobody scanning a list of links reads "add a rink" and thinks of the
          sheet in their own back field.
        */}
        <Card style={styles.card}>
          <Label>Built your own?</Label>
          <Body>
            A rink you flood yourself counts — a backyard sheet, a flooded pasture, a pond you keep
            cleared. There is no parks page to check and there doesn't need to be: you are the
            source, and the form asks who's welcome before anyone else sees it.
          </Body>
          <Body>
            It goes in with your claim on it, so once a person has read that, you can post its
            status from the rink's own page: open, being flooded, shut for the week.
          </Body>
          <Link href={{ pathname: '/submit', params: { built: '1' } }} asChild>
            <Pressable accessibilityRole="link" style={({ pressed }) => [styles.action, pressed && styles.actionPressed]}>
              <Text style={styles.actionText}>Add a rink you built ›</Text>
            </Pressable>
          </Link>
        </Card>

        <Card style={styles.card}>
          <Label>What's in here</Label>
          <Body>
            {rinks.length} rinks{regions.length ? ` across ${regions.map((r) => r.label).join(', ')}` : ''}.
            The list is open data — anyone can read it, correct it or reuse it.
          </Body>
          {regions.map((region) => (
            <View key={region.code} style={styles.regionRow}>
              <Text style={styles.regionName}>{region.label}</Text>
              <Text style={styles.regionCount}>{region.count}</Text>
            </View>
          ))}
          <Row label={checking ? 'Checking…' : 'Check for new rinks'} onPress={check} />
          {result ? <Small style={styles.note}>{CHECK_RESULT[result]}</Small> : null}
          <Row label="See the dataset" onPress={() => void WebBrowser.openBrowserAsync(config.datasetUrl)} />
          <Row label="How to add or fix a rink" onPress={() => void WebBrowser.openBrowserAsync(config.contributeUrl)} />
        </Card>

        <Card style={styles.card}>
          <Label>Offline maps</Label>
          <Body>
            The rinks work with no signal already. The map underneath them does not, so download the
            area you skate in and it will still draw at a rink with no bars.
          </Body>
          <Link href="/downloads" asChild>
            <Pressable accessibilityRole="link" style={({ pressed }) => [styles.action, pressed && styles.actionPressed]}>
              <Text style={styles.actionText}>Downloads ›</Text>
            </Pressable>
          </Link>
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
          <Label>What other skaters post</Label>
          {/* The disclosure Apple looks for under Guideline 1.2, and it has to
              name everything a stranger can write, not just the reports it named
              in 1.0: phase 5 added reviews and replies, and all three carry a
              Report control for the same reason. */}
          <Body>
            Condition reports, reviews and replies are written by whoever turned up. We don't check
            them before they appear, so some will be wrong and the odd one will be worse than wrong.
            Tap Report on anything that shouldn't be there — two reports hide it until a person
            has looked.
          </Body>
          <Row
            label={`Email us: ${config.contactEmail}`}
            onPress={() => void Linking.openURL(`mailto:${config.contactEmail}?subject=Open%20Ice`)}
          />
        </Card>

        <Card style={styles.card}>
          <Label>Privacy</Label>
          <Body>
            There are no accounts. The app sends a random id for this phone when you check in or
            post a report, a review, a reply or a rating — that's how one person gets one rating
            per rink. No name, no email, no tracking. Your location, if you share it, is used on the
            phone to sort the list and show where you are, and is never sent anywhere. The map tiles
            are fetched as you pan, so the server that serves them sees which areas you looked at;
            download an area and it stops asking. Saved rinks stay on the phone.
          </Body>
        </Card>

        <Small style={styles.footer}>
          Open Ice — a Fjallout product. Dataset build {etag}
          {generated ? `, made ${timeAgo(generated)}` : ''}
          {source === 'bundled' ? ' and shipped with the app' : ' and fetched since'}.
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
  note: {
    color: colors.textMuted,
    marginTop: space.xs,
  },
  footer: {
    marginTop: space.lg,
    color: colors.textFaint,
    fontSize: 12,
  },
});
