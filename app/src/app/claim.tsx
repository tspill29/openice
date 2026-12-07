// "I look after this rink." The form that files a claim, and nothing else.
//
// What this screen is careful about is not the form. It is that a claim grants
// nothing: it lands pending, a person reads it, and until they have decided the
// app must not call anybody a keeper. Every line of copy here says so, because
// a screen that implies otherwise would be the one place in this app where
// somebody could award themselves authority over a public rink.
//
// The keeper's controls are NOT here. They live on the rink's own page, where
// the decision is actually made -- you look at the ice, you say what it is.
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Body, Button, Card, Label, Small } from '@/components/ui';
import { fetchMyClaim, postClaim } from '@/lib/api';
import { ROLE_HINT, ROLE_LABEL } from '@/lib/format';
import { useDataset } from '@/data/dataset';
import { colors, radius, space, type } from '@/theme';
import type { ClaimRole, ClaimStatus } from '@/data/types';

const ROLES: ClaimRole[] = ['keeper', 'builder', 'volunteer', 'staff'];

/**
 * What the screen says once there is nothing left to fill in. Kept apart from
 * the form so the two cannot drift: a declined claim that still showed a Send
 * button would be an invitation to keep trying.
 */
const SETTLED: Partial<Record<ClaimStatus, { label: string; body: string }>> = {
  pending: {
    label: 'Claim filed',
    body: 'A person reads every claim. Nothing about this rink changes until one has, and you will see it on the rink page when it does.',
  },
  approved: {
    label: "You're the keeper here",
    body: "Post the rink's status from its own page — open, being flooded, shut. Your condition reports are marked as the keeper's too.",
  },
  declined: {
    label: 'Already looked at',
    body: 'A person has read a claim from this phone for this rink and did not approve it. If that was wrong, the support page has a way to reach us.',
  },
};

export default function ClaimScreen() {
  const router = useRouter();
  const { rink: rinkId } = useLocalSearchParams<{ rink?: string }>();
  const { byId } = useDataset();
  const rink = rinkId ? byId.get(rinkId) : undefined;

  const [role, setRole] = useState<ClaimRole | null>(null);
  const [claim, setClaim] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<ClaimStatus | null>(null);

  const navigation = useNavigation();
  useEffect(() => {
    navigation.setOptions({ title: 'Claim this rink' });
  }, [navigation]);

  // A claim this phone already filed is the first thing worth knowing, and the
  // only way to know it is to ask: a claim is per phone, so it cannot be cached
  // with the rink. A failure here is left silent on purpose -- it means no
  // signal, and the form below still works.
  useEffect(() => {
    if (!rinkId) return;
    let live = true;
    void fetchMyClaim(rinkId).then((result) => {
      if (live && result.ok && result.data.status !== 'none') setStatus(result.data.status);
    });
    return () => {
      live = false;
    };
  }, [rinkId]);

  const ready = Boolean(role) && claim.trim().length > 0;

  async function send() {
    if (!rinkId || !role || !ready) return;
    setSending(true);
    setError(null);

    const result = await postClaim(rinkId, { role, claim: claim.trim() });
    setSending(false);

    if (result.ok) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setStatus(result.data.status);
      return;
    }
    setError(
      result.offline
        ? 'No connection. Filing a claim needs one — what you typed is still here.'
        : result.error,
    );
  }

  if (!rinkId) {
    return (
      <View style={styles.doneWrap}>
        <Card style={styles.card}>
          <Label>No rink</Label>
          <Body>Open this from a rink's own page, so we know which one you mean.</Body>
          <Button title="Back" variant="quiet" onPress={() => router.back()} />
        </Card>
      </View>
    );
  }

  const settled = status ? SETTLED[status] : undefined;
  if (settled) {
    return (
      <View style={styles.doneWrap}>
        <Card style={styles.card}>
          <Label>{settled.label}</Label>
          <Body>{settled.body}</Body>
          <Button title="Done" onPress={() => router.back()} />
        </Card>
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.body} keyboardDismissMode="on-drag">
      <Card style={styles.card}>
        <Label>Claiming</Label>
        <Body>{rink ? `${rink.name} — ${rink.city}, ${rink.region}` : rinkId}</Body>
        <Body>
          A claim is a request, not a switch. A person reads it, and only then can this phone post
          the rink's status. No account, no email needed, no name — the same random id for this
          phone that everything else here uses.
        </Body>
      </Card>

      <View style={styles.field}>
        <Label>How are you involved?</Label>
        {ROLES.map((option) => (
          <Choice
            key={option}
            label={ROLE_LABEL[option]}
            hint={ROLE_HINT[option]}
            on={role === option}
            onPress={() => {
              void Haptics.selectionAsync();
              setRole(option);
            }}
          />
        ))}
      </View>

      <View style={styles.field}>
        <Label>Tell us, in your words *</Label>
        <Small style={styles.hint}>
          Whatever makes it checkable: how long you have looked after it, who else is involved, a
          page or a group that mentions you. One honest sentence beats three vague ones.
        </Small>
        <TextInput
          value={claim}
          onChangeText={setClaim}
          style={[styles.input, styles.tall]}
          multiline
          maxLength={600}
          accessibilityLabel="How you are involved with this rink"
          placeholderTextColor={colors.textFaint}
        />
      </View>

      {/*
        There is no field here for an email, and that is deliberate rather than
        forgotten. The privacy page says no name, no account, no email, and one
        optional address would make that sentence false and change what this app
        declares it collects. So a claim has to stand on what it says -- which
        means nobody can come back and ask you a question about it.
      */}
      <Card style={styles.card}>
        <Label>We cannot write back</Label>
        <Body>
          There is nowhere here to leave an email, because this app does not collect one from
          anybody. So a person either believes what you wrote or they don't, and if they don't, the
          support page is the way round it.
        </Body>
      </Card>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Button
        title="File the claim"
        size="lg"
        busy={sending}
        disabled={!ready}
        onPress={() => void send()}
      />

      <Small style={styles.privacy}>
        What a keeper can do: post this rink's status, and have their condition reports marked as
        the keeper's. What a keeper cannot do: edit the dataset directly, or delete what other
        skaters have written. Corrections still go through the same queue everyone else's do.
      </Small>
    </ScrollView>
  );
}

/**
 * One of the four roles. A radio and not a set of buttons: the four are
 * mutually exclusive, each needs a line of explanation under it, and a row of
 * buttons that carried this much text would wrap into something unreadable.
 */
function Choice({
  label,
  hint,
  on,
  onPress,
}: {
  label: string;
  hint: string;
  on: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: on }}
      accessibilityLabel={`${label}. ${hint}`}
      onPress={onPress}
      style={({ pressed }) => [styles.choice, on && styles.choiceOn, pressed && styles.choicePressed]}
    >
      <View style={[styles.dot, on && styles.dotOn]}>{on ? <View style={styles.pip} /> : null}</View>
      <View style={styles.choiceText}>
        <Text style={[styles.choiceLabel, on && styles.choiceLabelOn]}>{label}</Text>
        <Text style={styles.choiceHint}>{hint}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  body: {
    padding: space.lg,
    paddingBottom: space.xxxl,
    gap: space.lg,
  },
  doneWrap: {
    flex: 1,
    backgroundColor: colors.bg,
    padding: space.lg,
    justifyContent: 'center',
  },
  card: {
    gap: space.sm,
  },
  field: {
    gap: space.xs,
  },
  hint: {
    color: colors.textFaint,
    fontSize: 12,
    lineHeight: 17,
  },
  input: {
    ...type.body,
    color: colors.text,
    minHeight: 46,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    textAlignVertical: 'top',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
  },
  tall: {
    minHeight: 110,
  },
  choice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space.md,
    padding: space.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  choiceOn: {
    borderColor: colors.accent,
    backgroundColor: colors.tintAccent,
  },
  choicePressed: {
    backgroundColor: colors.surfaceAlt,
  },
  choiceText: {
    flex: 1,
    gap: 2,
  },
  choiceLabel: {
    ...type.bodyStrong,
  },
  choiceLabelOn: {
    color: colors.accent,
  },
  choiceHint: {
    ...type.small,
    color: colors.textMuted,
  },
  dot: {
    width: 22,
    height: 22,
    marginTop: 1,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotOn: {
    borderColor: colors.accent,
  },
  pip: {
    width: 10,
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
  },
  error: {
    ...type.body,
    color: colors.poor,
  },
  privacy: {
    color: colors.textFaint,
    fontSize: 12,
    lineHeight: 17,
  },
});
