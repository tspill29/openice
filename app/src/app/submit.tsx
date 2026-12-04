// Add a rink, or correct one. Nothing here goes live: it lands in the
// submissions table and a person promotes it into the dataset by pull request.
// The form says so, because a contributor deserves to know what happens to
// their work.
//
// Both jobs are this one screen, reached with or without a `rink` parameter.
// They share everything that is hard to get right -- the licence grant and its
// checkbox, the sent state, what a failure says -- and differ only in which
// fields they ask for. What they do NOT share is the field list: making
// somebody retype a rink's name, town and province to tell us its lights have
// gone is the quickest way to be told nothing at all.
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import * as WebBrowser from 'expo-web-browser';
import { Body, Button, Card, Label, Small } from '@/components/ui';
import { postSubmission } from '@/lib/api';
import { config } from '@/lib/config';
import { currentLocation } from '@/lib/geo';
import { useDataset } from '@/data/dataset';
import { colors, radius, space, type } from '@/theme';

type Field = { key: string; label: string; hint?: string; required?: boolean; lines?: number };

const NEW_FIELDS: Field[] = [
  { key: 'name', label: 'Rink name', hint: 'As it is signed at the rink.', required: true },
  { key: 'city', label: 'Town', required: true },
  { key: 'region', label: 'State or province', hint: 'Two letters, like CO or ON.', required: true },
  { key: 'address', label: 'Address', hint: 'Street address if it has one — this is what lets us place it.' },
  { key: 'kind', label: 'Kind of ice', hint: 'Refrigerated, flooded, natural, pond or lake.' },
  { key: 'hockey', label: 'Can you bring a stick?', hint: 'Pickup, stick and puck, or public skating only.' },
  { key: 'source', label: 'Where can we check it?', hint: 'A city parks page, a rink page, a news story. This is the one thing we cannot do without.', required: true },
  { key: 'notes', label: 'Anything else', lines: 4 },
];

/**
 * A correction asks two things, and the second one is the whole point.
 *
 * We already hold the rink; what we do not hold is what changed and how anybody
 * could check it. A correction with no source is one person's word against a
 * parks department's, and the reviewer needs to know which they have.
 */
const FIX_FIELDS: Field[] = [
  {
    key: 'correction',
    label: "What's wrong?",
    hint: 'What the app says, and what it should say.',
    required: true,
    lines: 5,
  },
  {
    key: 'source',
    label: 'Where can we check it?',
    hint: 'A page, a notice, a news story. If there is nothing to link, say how you know.',
  },
];

export default function SubmitScreen() {
  const router = useRouter();
  // Present when this screen was opened from a rink. Absent means a new rink,
  // which is how the More tab opens it.
  const { rink: rinkId } = useLocalSearchParams<{ rink?: string }>();
  const { byId } = useDataset();
  const subject = rinkId ? byId.get(rinkId) : undefined;
  const fixing = Boolean(rinkId);
  const FIELDS = fixing ? FIX_FIELDS : NEW_FIELDS;

  const [values, setValues] = useState<Record<string, string>>({});
  const [coords, setCoords] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  // _layout.tsx registers this screen as "Add a rink", which is half of what it
  // does now. The header is set from the parameter rather than from two routes
  // pointing at one component.
  const navigation = useNavigation();
  useEffect(() => {
    navigation.setOptions({ title: fixing ? 'Correct a rink' : 'Add a rink' });
  }, [navigation, fixing]);

  const missing = FIELDS.filter((f) => f.required && !values[f.key]?.trim()).map((f) => f.label);

  async function attachLocation() {
    const result = await currentLocation();
    if (result.ok) {
      setCoords(`${result.coords.lat.toFixed(5)},${result.coords.lon.toFixed(5)}`);
    } else {
      setError('Could not get a location fix. The address matters more anyway.');
    }
  }

  async function submit() {
    if (missing.length || !agreed) return;
    setSending(true);
    setError(null);

    const payload: Record<string, unknown> = {};
    for (const field of FIELDS) {
      const value = values[field.key]?.trim();
      if (value) payload[field.key] = value;
    }
    if (coords) payload.coords_from_phone = coords;

    const result = await postSubmission(
      payload,
      (fixing ? values.correction : values.notes)?.trim() || undefined,
      rinkId,
    );

    if (result.ok) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setDone(result.data.message);
      setSending(false);
      return;
    }

    setSending(false);
    setError(
      result.offline
        ? 'No connection. Sending a rink needs one — the form will still be here.'
        : result.error,
    );
  }

  if (done) {
    return (
      <View style={styles.doneWrap}>
        <Card style={styles.card}>
          <Label>Sent</Label>
          <Body>{done}</Body>
          <Body>
            {fixing
              ? 'If it checks out the dataset is corrected, and the change is public like the rest of it.'
              : 'If it checks out it joins the open dataset, where anyone can see it and correct it.'}
          </Body>
          <Button title="Done" onPress={() => router.back()} />
        </Card>
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.body} keyboardDismissMode="on-drag">
      <Card style={styles.card}>
        <Label>{fixing ? 'Correcting' : 'Before you start'}</Label>
        {fixing ? (
          <>
            <Body>{subject ? `${subject.name} — ${subject.city}, ${subject.region}` : rinkId}</Body>
            <Body>
              Nothing changes straight away. A person reads every correction and edits the dataset
              by hand, so tell us what you know and how you know it.
            </Body>
          </>
        ) : (
          <>
            <Body>
              Outdoor ice only — indoor rinks aren't what this app is for. If there is a page we can
              check — a parks listing, a news story — give us the link, and the rink goes in
              confirmed.
            </Body>
            <Body>
              No page for it? Send it anyway. A rink the parks department has never written down is
              exactly the kind worth having, and it goes in marked as added by a skater until
              somebody checks it.
            </Body>
          </>
        )}
      </Card>

      {FIELDS.map((field) => (
        <View key={field.key} style={styles.field}>
          <Label>
            {field.label}
            {field.required ? ' *' : ''}
          </Label>
          {field.hint ? <Small style={styles.hint}>{field.hint}</Small> : null}
          <TextInput
            value={values[field.key] ?? ''}
            onChangeText={(text) => setValues((prev) => ({ ...prev, [field.key]: text }))}
            style={[styles.input, field.lines ? { minHeight: 22 * field.lines } : null]}
            multiline={Boolean(field.lines)}
            maxLength={field.lines ? 600 : 160}
            autoCapitalize={field.key === 'region' ? 'characters' : 'sentences'}
            autoCorrect={field.key !== 'source'}
            keyboardType={field.key === 'source' ? 'url' : 'default'}
            placeholderTextColor={colors.textFaint}
            accessibilityLabel={field.label}
          />
        </View>
      ))}

      {/* Placing the ice rather than the parking lot is a problem a new rink
          has. A rink we already hold has coordinates, and a correction to them
          belongs in the words above. */}
      {fixing ? null : (
      <Card style={styles.card}>
        <Label>Standing at it?</Label>
        <Body>
          You can attach this phone's coordinates to help us place the ice rather than the parking
          lot. Only the coordinates are sent, and only if you tap this.
        </Body>
        {coords ? <Small style={styles.coords}>Attached: {coords}</Small> : null}
        <Button
          title={coords ? 'Replace coordinates' : 'Attach my coordinates'}
          variant="quiet"
          onPress={() => void attachLocation()}
        />
      </Card>
      )}

      <Card style={styles.card}>
        <Label>Before you send</Label>
        <Body>
          You keep your copyright. You are giving permission to publish what you send under CC BY
          4.0, the same licence as the rest of the rink dataset — so anyone may reuse it with
          credit, including commercially. No name, no account, no email: only a random id for this
          phone.
        </Body>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel="Read the contributor terms in full"
          onPress={() => void WebBrowser.openBrowserAsync(config.contributorTermsUrl)}
        >
          <Text style={styles.termsLink}>Read the terms in full ›</Text>
        </Pressable>
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: agreed }}
          accessibilityLabel="I agree to the contributor terms"
          onPress={() => {
            void Haptics.selectionAsync();
            setAgreed((prev) => !prev);
          }}
          style={styles.agreeRow}
        >
          <View style={[styles.box, agreed && styles.boxOn]}>
            <Text style={styles.boxMark}>{agreed ? '✓' : ''}</Text>
          </View>
          <Text style={styles.agreeText}>
            This is mine to give, and I agree to the contributor terms.
          </Text>
        </Pressable>
      </Card>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {missing.length ? (
        <Small style={styles.missing}>Still needed: {missing.join(', ')}.</Small>
      ) : null}

      <Button
        title={sending ? 'Sending…' : 'Send it in'}
        disabled={missing.length > 0 || sending || !agreed}
        style={missing.length > 0 || sending ? styles.disabled : undefined}
        onPress={() => void submit()}
      />

      <Small style={styles.privacy}>
        Sent anonymously: what you typed, plus a random id for this phone so we can throttle abuse.
        No name, no email.
      </Small>
    </ScrollView>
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
  coords: {
    ...type.mono,
    color: colors.textSecondary,
  },
  termsLink: {
    ...type.smallStrong,
    color: colors.accent,
  },
  agreeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 44,
  },
  box: {
    width: 26,
    height: 26,
    borderRadius: radius.sm,
    borderWidth: 2,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  boxOn: {
    borderColor: colors.accent,
    backgroundColor: colors.accent,
  },
  boxMark: {
    ...type.bodyStrong,
    color: colors.onAccent,
    lineHeight: 20,
  },
  agreeText: {
    ...type.body,
    color: colors.text,
    flex: 1,
  },
  error: {
    ...type.body,
    color: colors.poor,
  },
  missing: {
    color: colors.textFaint,
  },
  disabled: {
    opacity: 0.45,
  },
  privacy: {
    color: colors.textFaint,
    fontSize: 12,
    lineHeight: 17,
  },
});
