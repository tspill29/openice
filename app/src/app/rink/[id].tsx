// One rink. Everything here but the reports and the outlook comes from the
// bundled dataset, so this page renders in full with no signal.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useNavigation } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { Body, Button, Card, Chip, Empty, Label, ScreenScroll, Small } from '@/components/ui';
import { OutlookPanel } from '@/components/OutlookPanel';
import { ReportSheet } from '@/components/ReportSheet';
import { useDataset } from '@/data/dataset';
import { fetchRinkLive, flagCondition, photoUrl } from '@/lib/api';
import { fetchOutlook, type Outlook } from '@/lib/outlook';
import { openDirections, shareRink } from '@/lib/links';
import { useSaved } from '@/lib/saved';
import {
  BOARDS_LABEL,
  COST_LABEL,
  CROWD_LABEL,
  elevation,
  hoursCaveat,
  hoursLines,
  ICE_LABEL,
  KIND_BLURB,
  KIND_LABEL,
  MAINTAINER_LABEL,
  playable,
  priceCurrency,
  priceRow,
  seasonRange,
  STATUS_LABEL,
  timeAgo,
} from '@/lib/format';
import { colors, radius, space, type } from '@/theme';
import type { ConditionReport, Ice, RatingSummary } from '@/data/types';

type OutlookState =
  | { status: 'loading' }
  | { status: 'ready'; outlook: Outlook }
  | { status: 'failed'; reason: string };

const ICE_TONE: Record<Ice, 'good' | 'fair' | 'poor'> = {
  great: 'good',
  good: 'good',
  fair: 'fair',
  rough: 'fair',
  unskateable: 'poor',
  no_ice: 'poor',
};

export default function RinkScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const navigation = useNavigation();
  const { byId } = useDataset();
  const rink = id ? byId.get(id) : undefined;

  const { saved, toggle } = useSaved();
  const isSaved = useMemo(() => saved.includes(id ?? ''), [saved, id]);

  const [reports, setReports] = useState<ConditionReport[]>([]);
  const [rating, setRating] = useState<RatingSummary>({ count: 0, average: null });
  const [liveFailed, setLiveFailed] = useState(false);
  const [outlook, setOutlook] = useState<OutlookState>({ status: 'loading' });
  const [reporting, setReporting] = useState(false);

  useEffect(() => {
    navigation.setOptions({ title: rink?.name ?? 'Rink' });
  }, [navigation, rink?.name]);

  const loadLive = useCallback(async () => {
    if (!rink) return;
    const result = await fetchRinkLive(rink.id);
    if (result.ok) {
      setReports(result.data.conditions ?? []);
      setRating(result.data.rating ?? { count: 0, average: null });
      setLiveFailed(false);
    } else {
      setLiveFailed(true);
    }
  }, [rink]);

  useEffect(() => {
    void loadLive();
  }, [loadLive]);

  useEffect(() => {
    if (!rink) return;
    const controller = new AbortController();
    setOutlook({ status: 'loading' });
    fetchOutlook(rink, controller.signal)
      .then((value) => setOutlook({ status: 'ready', outlook: value }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setOutlook({
          status: 'failed',
          reason: err instanceof Error && err.message.includes('no hours')
            ? 'the weather service had nothing for this spot.'
            : 'there is no connection.',
        });
      });
    return () => controller.abort();
  }, [rink]);

  if (!rink) {
    return (
      <ScreenScroll>
        <Empty title="No such rink" body="This rink is not in the dataset that shipped with the app." />
      </ScreenScroll>
    );
  }

  // The one curated photo, where a rink has one. Most do not, and the card art
  // draws a scene instead -- see components/RinkPhoto.
  const photo = rink.photos?.[0];
  // photoUrl refuses a path it does not recognise, so a bad entry draws the
  // card art rather than an empty frame.
  const photoUri = photo ? photoUrl(photo.url) : null;
  const latest = reports[0];
  const latestIsFresh = latest ? Date.now() - parseStamp(latest.created_at) < 24 * 3600 * 1000 : false;
  const season = seasonRange(rink);
  const elev = elevation(rink.elevation_ft);
  // `unposted` on its own is a source saying it publishes no hours, so there
  // are no rows to draw and only the caveat has anything to say.
  const hourRows = rink.hours ? hoursLines(rink.hours) : [];
  const hours = hourRows.length ? hourRows : null;
  const caveat = rink.hours ? hoursCaveat(rink.hours) : null;

  return (
    <ScreenScroll>
      {/* A photo of the actual rink, above its name, where one is licensed.
          The credit is not decoration: these are other peoples photographs,
          used under licences that require the photographer to be named and the
          licence to be reachable. Both are tappable for that reason. */}
      {photo && photoUri ? (
        <View>
          <Image
            source={{ uri: photoUri }}
            style={styles.heroPhoto}
            contentFit="cover"
            transition={150}
            accessibilityLabel={photo.caption ?? `Photo of ${rink.name}`}
          />
          <View style={styles.heroCredit}>
            {photo.caption ? <Text style={styles.heroCaption}>{photo.caption}</Text> : null}
            <Text style={styles.heroAttribution}>
              Photo:{' '}
              <Text
                style={styles.heroLink}
                onPress={() => void WebBrowser.openBrowserAsync(photo.source_url)}
              >
                {photo.credit}
              </Text>
              {' · '}
              <Text
                style={styles.heroLink}
                onPress={() => void WebBrowser.openBrowserAsync(photo.license_url)}
              >
                {photo.license}
              </Text>
              {photo.modified ? ` · ${photo.modified}` : ''}
            </Text>
          </View>
        </View>
      ) : null}

      {/* Dark band: the one place the app goes dark, so the rink's identity reads first. */}
      <View style={styles.band}>
        <Text style={styles.bandKicker}>
          {rink.city}, {rink.region} · {KIND_LABEL[rink.kind]}
        </Text>
        <Text style={styles.bandName}>{rink.name}</Text>
        <Text style={styles.bandBlurb}>{KIND_BLURB[rink.kind]}</Text>

        <View style={styles.bandChips}>
          {rink.cost !== 'unknown' ? <Chip label={COST_LABEL[rink.cost]} /> : null}
          {rink.sheets > 1 ? <Chip label={`${rink.sheets} sheets`} /> : null}
          {playable(rink) ? <Chip label="Hockey" tone="accent" /> : null}
          {rink.provenance === 'contributed' ? <Chip label="From a skater" tone="fair" /> : null}
          {rink.status !== 'active' && rink.status !== 'seasonal' ? (
            <Chip label={STATUS_LABEL[rink.status]} tone={rink.status === 'closed' ? 'poor' : 'fair'} />
          ) : null}
        </View>
      </View>

      <View style={styles.body}>
        {/*
          The two things somebody does with a rink they have decided on. They
          were a row buried in "Getting there" and a thing the app could not do
          at all; map-first put a Directions button on the peek card, and it
          would be odd for the rink's own page to make you hunt for it.
        */}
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

        {rink.status === 'unverified' ? (
          <Card style={[styles.card, styles.warnCard]}>
            <Label>Unconfirmed</Label>
            <Body>
              We have this rink from a published list but nobody has confirmed its exact spot or what
              is there. Treat the details as a lead, not a fact — and send a correction if you know
              better.
            </Body>
          </Card>
        ) : null}

        {/* A person who was there outranks the model, and sits above it. */}
        <Card style={styles.card}>
          <Label>Last report</Label>
          {latest ? (
            <>
              <View style={styles.reportHead}>
                <Chip label={ICE_LABEL[latest.ice]} tone={ICE_TONE[latest.ice]} />
                <Text style={styles.reportWhen}>{timeAgo(latest.created_at)}</Text>
              </View>
              <Body>
                {[
                  latest.crowd ? CROWD_LABEL[latest.crowd] : null,
                  latest.cleared === null || latest.cleared === undefined
                    ? null
                    : latest.cleared
                      ? 'Snow cleared'
                      : 'Snow not cleared',
                ]
                  .filter(Boolean)
                  .join(' · ') || 'No other detail given.'}
              </Body>
              {latest.note ? <Body style={styles.reportNote}>“{latest.note}”</Body> : null}
              {photoUrl(latest.photo_url) ? (
                <Image
                  source={{ uri: photoUrl(latest.photo_url)! }}
                  style={styles.reportPhoto}
                  contentFit="cover"
                  transition={150}
                  accessibilityLabel="Photo attached to the latest report"
                />
              ) : null}
              <View style={styles.reportFoot}>
                {reports.length > 1 ? (
                  <Small style={styles.reportCount}>{reports.length} reports on file.</Small>
                ) : (
                  <View />
                )}
                {latest.id ? <FlagButton reportId={latest.id} onDone={loadLive} /> : null}
              </View>
            </>
          ) : liveFailed ? (
            <Body>
              Can't reach the reports without a connection. The outlook below is from cached weather
              if it loaded, and the rink's details are in the app either way.
            </Body>
          ) : (
            <Body>
              Nobody has reported from this rink yet. If you're standing on it, you're the first.
            </Body>
          )}
        </Card>

        <OutlookPanel state={outlook} hasRecentReport={latestIsFresh} />

        <View style={styles.actions}>
          <Button title="Report the ice" onPress={() => setReporting(true)} />
          <Button
            title={isSaved ? 'Saved ★' : 'Save ☆'}
            variant="quiet"
            onPress={() => {
              void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              toggle(rink.id);
            }}
          />
        </View>

        <Card style={styles.card}>
          <Label>The rink</Label>
          <Fact label="Ice" value={KIND_LABEL[rink.kind]} />
          <Fact label="Sheets" value={String(rink.sheets)} />
          <Fact label="Boards" value={BOARDS_LABEL[rink.boards]} />
          {rink.size_ft ? <Fact label="Size" value={`${rink.size_ft.length} × ${rink.size_ft.width} ft`} /> : null}
          <Fact
            label="Cost"
            value={rink.cost_note ?? (rink.cost === 'unknown' ? 'Nobody has said' : COST_LABEL[rink.cost])}
          />
          {season ? <Fact label="Usual season" value={season} /> : null}
          {elev ? <Fact label="Elevation" value={elev} /> : null}
          <Fact label="Upkeep" value={MAINTAINER_LABEL[rink.maintainer]} />
          <Fact label="Sticks" value={stickLine(rink.pickup, rink.stick_and_puck)} />
          <Fact label="Lights" value={yesNoUnknown(rink.lights)} />
          <Fact label="Warming house" value={yesNoUnknown(rink.warming_house)} />
          <Fact label="Skate rental" value={yesNoUnknown(rink.skate_rental)} />
          <Fact label="Restrooms" value={yesNoUnknown(rink.restrooms)} />
        </Card>

        {rink.prices?.length ? (
          <Card style={styles.card}>
            <Label>What it costs</Label>
            {rink.prices.map((price, i) => {
              const row = priceRow(price);
              // The label and the age band do not make a key on their own: a
              // rink can post the same tier at two units.
              return <Fact key={`${row.label}-${row.amount}-${i}`} label={row.label} value={row.amount} />;
            })}
            <Small style={styles.priceFoot}>
              {priceCurrency(rink.prices) === 'CAD' ? 'Canadian dollars' : 'US dollars'}. Rinks change
              their rates; the official page is the last word.
            </Small>
          </Card>
        ) : null}

        {rink.hours_note || rink.hours ? (
          <Card style={styles.card}>
            <Label>Hours</Label>
            {/* The prose first, because it is what the source actually wrote.
                The rows below are a reading of it, and a reading can be wrong. */}
            {rink.hours_note ? <Body>{rink.hours_note}</Body> : null}
            {hours ? (
              <View style={styles.hoursRows}>
                {hours.map((line, i) => (
                  <Fact key={`${line.days}-${line.when}-${i}`} label={line.days} value={line.when} />
                ))}
              </View>
            ) : null}
            {caveat ? <Small style={styles.priceFoot}>{caveat}</Small> : null}
          </Card>
        ) : null}

        {rink.notes ? (
          <Card style={styles.card}>
            <Label>Notes</Label>
            <Body>{rink.notes}</Body>
          </Card>
        ) : null}

        <Card style={styles.card}>
          <Label>Getting there</Label>
          {rink.address ? <Body>{rink.address}</Body> : <Body>{rink.city}, {rink.region}</Body>}
          <Small style={styles.coords}>
            {rink.lat.toFixed(5)}, {rink.lon.toFixed(5)}
          </Small>
          {rink.phone ? <Row label={`Call ${rink.phone}`} onPress={() => void Linking.openURL(`tel:${rink.phone}`)} /> : null}
          {rink.url ? <Row label="Official page" onPress={() => void WebBrowser.openBrowserAsync(rink.url!)} /> : null}
        </Card>

        {rating.count > 0 ? (
          <Card style={styles.card}>
            <Label>Skater rating</Label>
            <Body>
              {rating.average?.toFixed(1)} out of 5, from {rating.count === 1 ? '1 skater' : `${rating.count} skaters`}.
            </Body>
          </Card>
        ) : null}

        {reports.length > 1 ? (
          <Card style={styles.card}>
            <Label>Earlier reports</Label>
            {reports.slice(1).map((report, index) => (
              <View key={`${report.created_at}-${index}`} style={styles.oldReport}>
                <View style={styles.reportHead}>
                  <Chip label={ICE_LABEL[report.ice]} tone={ICE_TONE[report.ice]} />
                  <Text style={styles.reportWhen}>{timeAgo(report.created_at)}</Text>
                </View>
                {report.note ? <Small style={styles.oldNote}>“{report.note}”</Small> : null}
                {photoUrl(report.photo_url) ? (
                  <Image
                    source={{ uri: photoUrl(report.photo_url)! }}
                    style={styles.oldPhoto}
                    contentFit="cover"
                    transition={150}
                    accessibilityLabel="Photo attached to this report"
                  />
                ) : null}
                {report.id ? (
                  <View style={styles.reportFoot}>
                    <View />
                    <FlagButton reportId={report.id} onDone={loadLive} />
                  </View>
                ) : null}
              </View>
            ))}
          </Card>
        ) : null}

        {/* The dataset's promise: you can always see where a rink came from. */}
        <Card style={styles.card}>
          <Label>Where this came from</Label>
          {rink.provenance === 'contributed' ? (
            <Body>
              {`A skater added this one through the app${rink.contributed_at ? ` on ${rink.contributed_at}` : ''}. `}
              {rink.verified_at
                ? `Somebody checked it against a published page on ${rink.verified_at}.`
                : 'Nobody has checked it against a published page yet, so treat it as one person’s word.'}
            </Body>
          ) : (
            <Body>
              {rink.verified_at
                ? `Last checked by a person on ${rink.verified_at}.`
                : 'Not yet checked by a person.'}
            </Body>
          )}
          {rink.sources.map((source) => (
            <Row
              key={source.url + source.name}
              label={`${source.name} (${source.retrieved})`}
              onPress={() => void WebBrowser.openBrowserAsync(source.url)}
            />
          ))}
        </Card>
      </View>

      <ReportSheet
        visible={reporting}
        rinkId={rink.id}
        rinkName={rink.name}
        onClose={() => setReporting(false)}
        onPosted={() => void loadLive()}
      />
    </ScreenScroll>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.fact}>
      <Text style={styles.factLabel}>{label}</Text>
      <Text style={styles.factValue}>{value}</Text>
    </View>
  );
}

/**
 * Report somebody else's report. Guideline 1.2 wants this reachable from the
 * content itself, not buried in settings, so it sits on every report.
 */
function FlagButton({ reportId, onDone }: { reportId: string; onDone: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Report this to us"
      hitSlop={8}
      onPress={() =>
        Alert.alert(
          'Report this?',
          'Tell us what is wrong with it and we will take a look.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'It is wrong', onPress: () => void send('wrong') },
            { text: 'Spam', onPress: () => void send('spam') },
            { text: 'Offensive', style: 'destructive', onPress: () => void send('offensive') },
          ],
          { cancelable: true },
        )
      }
      style={({ pressed }) => [styles.flag, pressed && styles.rowPressed]}
    >
      <Text style={styles.flagText}>Report</Text>
    </Pressable>
  );

  async function send(reason: 'wrong' | 'spam' | 'offensive') {
    const result = await flagCondition(reportId, reason);
    Alert.alert(
      result.ok ? 'Thanks' : 'Could not send that',
      result.ok ? result.data.message : result.error,
    );
    if (result.ok) onDone();
  }
}

function Row({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
    >
      <Text style={styles.rowText}>{label} ›</Text>
    </Pressable>
  );
}

/** "Unknown" is a real answer here, and saying it is better than implying "no". */
function yesNoUnknown(value?: boolean): string {
  if (value === true) return 'Yes';
  if (value === false) return 'No';
  return 'Nobody has said';
}

function stickLine(pickup?: boolean, stickAndPuck?: boolean): string {
  if (pickup) return 'Pickup hockey happens here';
  if (stickAndPuck) return 'Sticks allowed';
  if (stickAndPuck === false) return 'No sticks — public skating only';
  return 'Nobody has said';
}

function parseStamp(iso: string): number {
  const normalised = iso.includes('T') ? iso : `${iso.replace(' ', 'T')}Z`;
  const t = Date.parse(normalised);
  return Number.isNaN(t) ? 0 : t;
}

const styles = StyleSheet.create({
  grow: {
    flex: 1,
  },
  heroPhoto: {
    width: '100%',
    aspectRatio: 3 / 2,
    backgroundColor: colors.band,
  },
  heroCredit: {
    backgroundColor: colors.band,
    paddingHorizontal: space.lg,
    paddingTop: space.sm,
    gap: 2,
  },
  heroCaption: {
    ...type.small,
    color: colors.onBandFaint,
  },
  heroAttribution: {
    ...type.small,
    color: colors.onBandFaint,
  },
  heroLink: {
    color: colors.onBand,
    textDecorationLine: 'underline',
  },
  band: {
    backgroundColor: colors.band,
    paddingHorizontal: space.lg,
    paddingTop: space.lg,
    paddingBottom: space.xl,
    gap: space.xs,
  },
  bandKicker: {
    ...type.label,
    color: colors.onBandFaint,
  },
  bandName: {
    ...type.hero,
    color: colors.onBand,
  },
  bandBlurb: {
    ...type.body,
    color: colors.onBandMuted,
    marginTop: space.xs,
  },
  bandChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.sm,
    marginTop: space.md,
  },
  body: {
    paddingHorizontal: space.lg,
    paddingTop: space.lg,
    gap: space.md,
  },
  card: {
    gap: space.sm,
  },
  warnCard: {
    backgroundColor: '#fbf2dd',
    borderColor: '#e6d3a6',
  },
  reportHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  reportWhen: {
    ...type.mono,
    color: colors.textMuted,
  },
  reportNote: {
    fontStyle: 'italic',
  },
  reportPhoto: {
    width: '100%',
    aspectRatio: 4 / 3,
    borderRadius: radius.md,
    marginTop: space.md,
    backgroundColor: colors.surfaceSunk,
  },
  oldPhoto: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: radius.sm,
    marginTop: space.sm,
    backgroundColor: colors.surfaceSunk,
  },
  reportCount: {
    color: colors.textFaint,
  },
  reportFoot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: space.xs,
  },
  flag: {
    minHeight: 32,
    justifyContent: 'center',
    paddingHorizontal: space.sm,
  },
  flagText: {
    ...type.small,
    color: colors.textMuted,
    textDecorationLine: 'underline',
  },
  actions: {
    flexDirection: 'row',
    gap: space.sm,
  },
  // A footnote under a list, not beside it: the rate list and the hours both
  // end with a line about how far to trust them.
  priceFoot: {
    color: colors.textMuted,
    marginTop: space.xs,
  },
  // The rows are a reading of the prose above them, so they sit apart from it.
  hoursRows: {
    marginTop: space.xs,
  },
  fact: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: space.lg,
    paddingVertical: 3,
  },
  factLabel: {
    ...type.small,
    flexShrink: 0,
  },
  factValue: {
    ...type.smallStrong,
    flex: 1,
    textAlign: 'right',
    color: colors.text,
  },
  coords: {
    ...type.mono,
    color: colors.textFaint,
  },
  row: {
    minHeight: 38,
    justifyContent: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: space.sm,
    marginTop: space.xs,
  },
  rowPressed: {
    opacity: 0.6,
  },
  rowText: {
    ...type.smallStrong,
    color: colors.accent,
  },
  oldReport: {
    gap: space.xs,
    paddingTop: space.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  oldNote: {
    fontStyle: 'italic',
  },
});
