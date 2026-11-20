// Add a rink. Nothing here goes live: it lands in the submissions table and a
// person promotes it into the dataset by pull request. The form says so, because
// a contributor deserves to know what happens to their work.
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Body, Button, Card, Label, Small } from '@/components/ui';
import { postSubmission } from '@/lib/api';
import { currentLocation } from '@/lib/geo';
import { colors, radius, space, type } from '@/theme';

type Field = { key: string; label: string; hint?: string; required?: boolean; lines?: number };

const FIELDS: Field[] = [
  { key: 'name', label: 'Rink name', hint: 'As it is signed at the rink.', required: true },
  { key: 'city', label: 'Town', required: true },
  { key: 'region', label: 'State or province', hint: 'Two letters, like CO.', required: true },
  { key: 'address', label: 'Address', hint: 'Street address if it has one — this is what lets us place it.' },
  { key: 'kind', label: 'Kind of ice', hint: 'Refrigerated, flooded, natural, pond or lake.' },
  { key: 'hockey', label: 'Can you bring a stick?', hint: 'Pickup, stick and puck, or public skating only.' },
  { key: 'source', label: 'Where can we check it?', hint: 'A city parks page, a rink page, a news story. This is the one thing we cannot do without.', required: true },
  { key: 'notes', label: 'Anything else', lines: 4 },
];

export default function SubmitScreen() {
  const router = useRouter();
  const [values, setValues] = useState<Record<string, string>>({});
  const [coords, setCoords] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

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
    if (missing.length) return;
    setSending(true);
    setError(null);

    const payload: Record<string, unknown> = {};
    for (const field of FIELDS) {
      const value = values[field.key]?.trim();
      if (value) payload[field.key] = value;
    }
    if (coords) payload.coords_from_phone = coords;

    const result = await postSubmission(payload, values.notes?.trim() || undefined);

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
            If it checks out it joins the open dataset, where anyone can see it and correct it.
          </Body>
          <Button title="Done" onPress={() => router.back()} />
        </Card>
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.body} keyboardDismissMode="on-drag">
      <Card style={styles.card}>
        <Label>Before you start</Label>
        <Body>
          Outdoor ice only — indoor rinks aren't what this app is for. And we need somewhere to check
          it: a page, a listing, a news story. A rink nobody can verify doesn't go in.
        </Body>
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

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {missing.length ? (
        <Small style={styles.missing}>Still needed: {missing.join(', ')}.</Small>
      ) : null}

      <Button
        title={sending ? 'Sending…' : 'Send it in'}
        disabled={missing.length > 0 || sending}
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
