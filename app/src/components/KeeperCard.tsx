// The person who looks after the rink: what they have said, and -- if this
// phone is that person -- how they say it.
//
// Two audiences, one card, on purpose. A skater reads "the keeper says it is
// being flooded tonight" and that is the whole value of the feature; the keeper
// reads the same line and taps a different state when the water has set. Two
// cards would mean the keeper could not see what everybody else can, which is
// the one reader who most needs to.
//
// What this card will not do is imply authority nobody granted. A claim lands
// pending and a person decides (see api/migrations/0010_stewardship.sql), so a
// pending claim gets a sentence saying exactly that and no controls at all.
import { useCallback, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Body, Button, Card, Chip, Label, Small } from '@/components/ui';
import { fetchMyClaim, postKeeperState } from '@/lib/api';
import { KEEPER_LABEL, KEEPER_LINE, KEEPER_TONE, keeperIsCurrent, timeAgo } from '@/lib/format';
import { colors, space, type } from '@/theme';
import type { ClaimStatus, Keeper, KeeperState } from '@/data/types';

/**
 * The order the buttons sit in, which is the order a season happens in rather
 * than the order the states are declared: not ready, then flooding, then open,
 * and the two ways of being shut at the end.
 */
const STATES: KeeperState[] = ['open', 'flooding', 'not_ready', 'closed', 'season_over'];

export function KeeperCard({
  rinkId,
  keeper,
  onPosted,
}: {
  rinkId: string;
  keeper: Keeper;
  onPosted: () => void;
}) {
  const router = useRouter();
  const [claim, setClaim] = useState<ClaimStatus | null>(null);
  const [busy, setBusy] = useState<KeeperState | null>(null);

  /*
   * On focus and not on mount, because the claim form is a modal pushed from
   * this very card: filing a claim and coming back to a card still offering
   * "do you look after this rink?" would read as the claim having been lost.
   *
   * A failure is left silent. It means no signal, and the rest of this card is
   * drawn from the rink payload, which arrived or did not on its own.
   */
  useFocusEffect(
    useCallback(() => {
      let live = true;
      void fetchMyClaim(rinkId).then((result) => {
        if (live && result.ok) setClaim(result.data.status);
      });
      return () => {
        live = false;
      };
    }, [rinkId]),
  );

  async function say(state: KeeperState) {
    setBusy(state);
    const result = await postKeeperState(rinkId, state);
    setBusy(null);

    if (result.ok) {
      onPosted();
      return;
    }
    Alert.alert(
      'Could not post that',
      result.offline ? "Posting the rink's status needs a connection." : result.error,
    );
  }

  const current = keeperIsCurrent(keeper.state_at);
  const mine = claim === 'approved';

  // Nothing to say and nobody to say it to: no keeper, no claim from this
  // phone, and a rink page that is already long. The invitation still goes out,
  // because the keeper of a rink with no keeper is exactly who should see it --
  // but as one quiet line, not a card.
  if (!keeper.kept && !mine && claim !== 'pending') {
    return (
      <Button
        title="Do you look after this rink?"
        variant="ghost"
        size="sm"
        onPress={() => router.push({ pathname: '/claim', params: { rink: rinkId } })}
      />
    );
  }

  return (
    <Card style={styles.card}>
      <Label>{mine ? 'You look after this rink' : 'From the keeper'}</Label>

      {keeper.state ? (
        <>
          <View style={styles.head}>
            <Chip label={KEEPER_LABEL[keeper.state]} tone={KEEPER_TONE[keeper.state]} />
            <Text style={styles.when}>{keeper.state_at ? timeAgo(keeper.state_at) : ''}</Text>
          </View>
          {/*
            Past two days the sentence changes rather than disappearing. "Open"
            from last week, with a thaw in between, is a claim this app would be
            making on the keeper's behalf -- but hiding it would throw away the
            one thing it does tell you, which is that somebody is here at all.
          */}
          <Body>
            {current
              ? KEEPER_LINE[keeper.state]
              : `Last word from the keeper was "${KEEPER_LABEL[keeper.state].toLowerCase()}", which is old enough now that the reports below are the better guide.`}
          </Body>
        </>
      ) : (
        <Body>
          Somebody looks after this rink and a person has checked that they do. They have not posted
          its status yet — the reports below are from whoever turned up.
        </Body>
      )}

      {mine ? (
        <View style={styles.keeperTools}>
          <Small style={styles.toolsLabel}>
            Say what it is right now. Everybody looking at this rink sees it, straight away.
          </Small>
          <View style={styles.states}>
            {STATES.map((state) => (
              <Button
                key={state}
                title={KEEPER_LABEL[state]}
                size="sm"
                variant="quiet"
                selected={keeper.state === state && current}
                busy={busy === state}
                disabled={busy !== null && busy !== state}
                onPress={() => void say(state)}
              />
            ))}
          </View>
          {/*
            A keeper's corrections go through the same queue as everybody's. It
            is the one thing a keeper might reasonably expect to do directly and
            cannot: the dataset is the published, citable thing, and a row in it
            that changed because somebody tapped a button in an app would be
            worth less than one a person checked.
          */}
          <Button
            title="Something about the rink is wrong"
            variant="ghost"
            size="sm"
            onPress={() => router.push({ pathname: '/submit', params: { rink: rinkId } })}
          />
        </View>
      ) : null}

      {claim === 'pending' ? (
        <Small style={styles.pending}>
          Your claim on this rink is filed. A person reads every one, and nothing here changes until
          they have.
        </Small>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: space.sm,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  when: {
    ...type.small,
    color: colors.textFaint,
  },
  keeperTools: {
    marginTop: space.xs,
    paddingTop: space.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: space.sm,
  },
  toolsLabel: {
    color: colors.textMuted,
  },
  states: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.sm,
  },
  pending: {
    color: colors.textMuted,
  },
});
