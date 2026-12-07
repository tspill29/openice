// One rink. Everything here but the reports and the outlook comes from the
// bundled dataset, so this page renders in full with no signal.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { Image } from 'expo-image';
import {
  Body,
  Button,
  ButtonRow,
  Card,
  Chip,
  Empty,
  glyph,
  Label,
  ScreenScroll,
  Small,
} from '@/components/ui';
import { KeeperCard } from '@/components/KeeperCard';
import { OutlookPanel } from '@/components/OutlookPanel';
import { ReportSheet } from '@/components/ReportSheet';
import { ReviewSheet } from '@/components/ReviewSheet';
import { Replies } from '@/components/Replies';
import { FlagButton } from '@/components/Flag';
import { useDataset } from '@/data/dataset';
import { fetchRinkLive, photoUrl, postCheckin } from '@/lib/api';
import { fetchOutlook, type Outlook } from '@/lib/outlook';
import { openDirections, shareRink } from '@/lib/links';
import { useSaved } from '@/lib/saved';
import { useMyReview } from '@/lib/myreviews';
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
import type {
  CheckinTally,
  ConditionReport,
  Ice,
  Keeper,
  RatingSummary,
  Reply,
  Review,
} from '@/data/types';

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
  const router = useRouter();
  const { byId } = useDataset();
  const rink = id ? byId.get(id) : undefined;

  const { saved, toggle } = useSaved();
  // What this phone said last time, so "Edit your review" opens on it. Local,
  // because the API will not tell a client which review is its own — see
  // lib/myreviews.ts.
  const mine = useMyReview(id);
  const isSaved = useMemo(() => saved.includes(id ?? ''), [saved, id]);

  const [reports, setReports] = useState<ConditionReport[]>([]);
  const [rating, setRating] = useState<RatingSummary>({ count: 0, average: null });
  const [reviews, setReviews] = useState<Review[]>([]);
  const [replies, setReplies] = useState<Reply[]>([]);
  const [checkins, setCheckins] = useState<CheckinTally>({ week: 0, skated: 0 });
  // No keeper until the API says so. The default has to be the one that claims
  // nothing: a rink drawn from the bundle with no connection must not look like
  // a rink nobody looks after, and it must not look like one that is open.
  const [keeper, setKeeper] = useState<Keeper>({ kept: false, state: null, state_at: null });
  const [liveFailed, setLiveFailed] = useState(false);
  const [outlook, setOutlook] = useState<OutlookState>({ status: 'loading' });
  const [reporting, setReporting] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  // Set the moment the tap lands, because the count it changes comes back from
  // the server and a button that does nothing for a second reads as broken.
  const [checkedIn, setCheckedIn] = useState(false);

  useEffect(() => {
    navigation.setOptions({ title: rink?.name ?? 'Rink' });
  }, [navigation, rink?.name]);

  const loadLive = useCallback(async () => {
    if (!rink) return;
    const result = await fetchRinkLive(rink.id);
    if (result.ok) {
      setReports(result.data.conditions ?? []);
      setRating(result.data.rating ?? { count: 0, average: null });
      setReviews(result.data.reviews ?? []);
      setReplies(result.data.replies ?? []);
      setCheckins(result.data.checkins ?? { week: 0, skated: 0 });
      setKeeper(result.data.keeper ?? { kept: false, state: null, state_at: null });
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

  /**
   * Tapping it again the same day is not a second skater -- the API keys a
   * check-in on the day, so the repeat is an upsert. So the button says
   * "Checked in" and stays tappable rather than going dead: somebody who
   * arrived, left and came back can say they skated after all.
   */
  // `rinkId` rather than `rink.id`: the guard above narrowed `rink`, and a
  // hoisted function declaration does not inherit that narrowing.
  const rinkId = rink.id;

  // Split once rather than filtering inside every reply list: the API sends
  // every reply on the rink in one array, and each `Replies` picks its own out
  // by target, so handing each of them only its own kind keeps that O(replies)
  // instead of O(replies x reports).
  const reportReplies = replies.filter((reply) => reply.target_kind === 'report');
  const reviewReplies = replies.filter((reply) => reply.target_kind === 'review');

  async function checkIn() {
    setCheckedIn(true);
    const result = await postCheckin(rinkId, true);
    if (result.ok) {
      void loadLive();
      return;
    }
    // Put the button back, because nothing was recorded.
    setCheckedIn(false);
    Alert.alert(
      'Could not check in',
      result.offline ? 'A check-in needs a connection.' : result.error,
    );
  }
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
        <ButtonRow>
          <Button
            title="Directions"
            icon={glyph.directions}
            grow
            accessibilityLabel={`Directions to ${rink.name}`}
            onPress={() => openDirections(rink)}
          />
          <Button
            title="Share"
            icon={glyph.share}
            variant="quiet"
            grow
            accessibilityLabel={`Share ${rink.name}`}
            onPress={() => shareRink(rink)}
          />
        </ButtonRow>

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

        {/* The keeper outranks the skater, who outranks the model. So this sits
            above the reports, which sit above the outlook. */}
        <KeeperCard rinkId={rinkId} keeper={keeper} onPosted={() => void loadLive()} />

        {/* A person who was there outranks the model, and sits above it. */}
        <Card style={styles.card}>
          <Label>Last report</Label>
          {latest ? (
            <>
              <View style={styles.reportHead}>
                <View style={styles.reportTags}>
                  <Chip label={ICE_LABEL[latest.ice]} tone={ICE_TONE[latest.ice]} />
                  {/* Whoever looks after the rink, writing about the rink. The
                      API works this out from the report's device id and sends a
                      boolean, so no phone ever learns another's id. */}
                  {latest.from_keeper ? <Chip label="The keeper" tone="accent" /> : null}
                </View>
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
                {latest.id ? <FlagButton kind="report" id={latest.id} onDone={loadLive} /> : null}
              </View>
              {latest.id ? (
                <Replies kind="report" targetId={latest.id} replies={reportReplies} onPosted={loadLive} />
              ) : null}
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

        <ButtonRow>
          <Button
            title="Report the ice"
            icon={glyph.write}
            variant="secondary"
            grow
            onPress={() => setReporting(true)}
          />
          {/* `selected` is what makes this a switch rather than two buttons
              wearing each other's labels: it carries the look and the heavier
              haptic, so the screen no longer fires one of its own. */}
          <Button
            title={isSaved ? 'Saved' : 'Save'}
            icon={isSaved ? glyph.saved : glyph.save}
            variant="quiet"
            selected={isSaved}
            grow
            accessibilityLabel={isSaved ? `Remove ${rink.name} from saved` : `Save ${rink.name}`}
            onPress={() => toggle(rink.id)}
          />
        </ButtonRow>

        {/* A check-in is one tap and says nothing about the ice -- that is what
            the report above is for. It exists so a quiet rink and a busy one
            look different before you drive out. */}
        <Button
          title={checkedIn ? 'Checked in' : 'I was here'}
          icon={checkedIn ? glyph.here : undefined}
          variant="quiet"
          selected={checkedIn}
          onPress={() => void checkIn()}
        />
        {checkins.week > 0 || checkedIn ? (
          <Small style={styles.tally}>{tallyLine(checkins, checkedIn)}</Small>
        ) : null}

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

        {/* Reviews are about the rink; the reports above are about today. They
            are two cards and not one section for that reason -- the thing you
            want before driving out is not last season's star rating. */}
        <Card style={styles.card}>
          <Label>Skater reviews</Label>
          {rating.count > 0 ? (
            <Body>
              {rating.average?.toFixed(1)} out of 5, from{' '}
              {rating.count === 1 ? '1 skater' : `${rating.count} skaters`}.
            </Body>
          ) : (
            <Body>Nobody has reviewed this rink yet.</Body>
          )}

          {reviews.map((review) => (
            <View key={review.id} style={styles.oldReport}>
              <View style={styles.reportHead}>
                <Text style={styles.stars}>{'★'.repeat(review.stars)}{'☆'.repeat(5 - review.stars)}</Text>
                <Text style={styles.reportWhen}>{timeAgo(review.created_at)}</Text>
              </View>
              {review.review ? <Small style={styles.oldNote}>“{review.review}”</Small> : null}
              {photoUrl(review.photo_url) ? (
                <Image
                  source={{ uri: photoUrl(review.photo_url)! }}
                  style={styles.oldPhoto}
                  contentFit="cover"
                  transition={150}
                  accessibilityLabel="Photo attached to this review"
                />
              ) : null}
              <View style={styles.reportFoot}>
                <View />
                <FlagButton kind="review" id={review.id} onDone={loadLive} />
              </View>
              <Replies kind="review" targetId={review.id} replies={reviewReplies} onPosted={loadLive} />
            </View>
          ))}

          <Button
            title={mine ? 'Edit your review' : 'Write a review'}
            icon={glyph.write}
            variant="secondary"
            onPress={() => setReviewing(true)}
          />
        </Card>

        {reports.length > 1 ? (
          <Card style={styles.card}>
            <Label>Earlier reports</Label>
            {reports.slice(1).map((report, index) => (
              <View key={`${report.created_at}-${index}`} style={styles.oldReport}>
                <View style={styles.reportHead}>
                  <View style={styles.reportTags}>
                    <Chip label={ICE_LABEL[report.ice]} tone={ICE_TONE[report.ice]} />
                    {report.from_keeper ? <Chip label="The keeper" tone="accent" /> : null}
                  </View>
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
                  <>
                    <View style={styles.reportFoot}>
                      <View />
                      <FlagButton kind="report" id={report.id} onDone={loadLive} />
                    </View>
                    <Replies kind="report" targetId={report.id} replies={reportReplies} onPosted={loadLive} />
                  </>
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
          {/* Under the sources on purpose: somebody who has just looked at
              where this came from is exactly the person who can tell us it is
              wrong. A correction goes in the same queue a new rink does and a
              person reads both. */}
          <Row
            label="Something wrong? Tell us"
            onPress={() => router.push({ pathname: '/submit', params: { rink: rink.id } })}
          />
        </Card>
      </View>

      <ReportSheet
        visible={reporting}
        rinkId={rink.id}
        rinkName={rink.name}
        onClose={() => setReporting(false)}
        onPosted={() => void loadLive()}
      />

      <ReviewSheet
        visible={reviewing}
        rinkId={rink.id}
        rinkName={rink.name}
        mine={mine}
        onClose={() => setReviewing(false)}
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
 * How busy it has been, from the check-ins. Not a verdict and not a sort key
 * here -- a sentence, because the useful version of this number is comparative
 * and the comparison happens on the map.
 */
function tallyLine(tally: CheckinTally, justNow: boolean): string {
  // Our own tap is in `justNow` until the server's count catches up, so it is
  // added here rather than left to make the line read "0 skaters" for a second.
  const week = tally.week + (justNow && tally.week === 0 ? 1 : 0);
  if (week === 1) return 'One skater checked in here this week.';
  const skated = tally.skated;
  const got = skated > 0 && skated < week ? `, ${skated} of them on the ice` : '';
  return `${week} skaters checked in here this week${got}.`;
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
  reportTags: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    flexShrink: 1,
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
  stars: {
    ...type.bodyStrong,
    color: colors.accent,
    letterSpacing: 1,
  },
  // The check-in line sits under its button, quiet, because the number only
  // means something next to other rinks' numbers.
  tally: {
    color: colors.textMuted,
    marginTop: -space.xs,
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
