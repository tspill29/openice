// "What's the ice like?" — the one write in v1 that skaters do standing on the ice.
// Big targets, four taps at most, no keyboard required.
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Body, Button, Label, Small, Title } from './ui';
import { CROWD_LABEL, ICE_LABEL } from '@/lib/format';
import { postCondition } from '@/lib/api';
import { colors, HIT, radius, space, type } from '@/theme';
import type { Crowd, Ice } from '@/data/types';

const ICE_ORDER: Ice[] = ['great', 'good', 'fair', 'rough', 'unskateable', 'no_ice'];
const CROWD_ORDER: Crowd[] = ['empty', 'light', 'busy', 'packed'];

const ICE_TONE: Record<Ice, string> = {
  great: colors.good,
  good: colors.good,
  fair: colors.fair,
  rough: colors.fair,
  unskateable: colors.poor,
  no_ice: colors.poor,
};

type Props = {
  visible: boolean;
  rinkId: string;
  rinkName: string;
  onClose: () => void;
  onPosted: () => void;
};

export function ReportSheet({ visible, rinkId, rinkName, onClose, onPosted }: Props) {
  const [ice, setIce] = useState<Ice | null>(null);
  const [crowd, setCrowd] = useState<Crowd | null>(null);
  const [cleared, setCleared] = useState<boolean | null>(null);
  const [note, setNote] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function reset() {
    setIce(null);
    setCrowd(null);
    setCleared(null);
    setNote('');
    setError(null);
    setSending(false);
  }

  async function submit() {
    if (!ice) return;
    setSending(true);
    setError(null);

    const result = await postCondition(rinkId, {
      ice,
      crowd: crowd ?? undefined,
      cleared: cleared ?? undefined,
      note: note.trim() || undefined,
    });

    if (result.ok) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      reset();
      onPosted();
      onClose();
      return;
    }

    setSending(false);
    setError(
      result.offline
        ? 'No signal here. Your report needs a connection — try again when you have one.'
        : result.error,
    );
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={styles.sheet} edges={['top', 'bottom']}>
        <View style={styles.header}>
          <Title>How's the ice?</Title>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close"
            hitSlop={12}
            onPress={onClose}
            style={styles.close}
          >
            <Text style={styles.closeText}>Cancel</Text>
          </Pressable>
        </View>
        <Small style={styles.at}>{rinkName}</Small>

        <View style={styles.group}>
          <Label>The ice</Label>
          <View style={styles.options}>
            {ICE_ORDER.map((value) => (
              <Option
                key={value}
                label={ICE_LABEL[value]}
                selected={ice === value}
                accent={ICE_TONE[value]}
                onPress={() => setIce(value)}
              />
            ))}
          </View>
        </View>

        <View style={styles.group}>
          <Label>How busy (optional)</Label>
          <View style={styles.options}>
            {CROWD_ORDER.map((value) => (
              <Option
                key={value}
                label={CROWD_LABEL[value]}
                selected={crowd === value}
                onPress={() => setCrowd(crowd === value ? null : value)}
              />
            ))}
          </View>
        </View>

        <View style={styles.group}>
          <Label>Snow cleared (optional)</Label>
          <View style={styles.options}>
            <Option label="Cleared" selected={cleared === true} onPress={() => setCleared(cleared === true ? null : true)} />
            <Option label="Not cleared" selected={cleared === false} onPress={() => setCleared(cleared === false ? null : false)} />
          </View>
        </View>

        <View style={styles.group}>
          <Label>Anything else (optional)</Label>
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="North end is glass, south end is chewed up."
            placeholderTextColor={colors.textFaint}
            style={styles.input}
            multiline
            maxLength={500}
            returnKeyType="done"
          />
        </View>

        {error ? <Body style={styles.error}>{error}</Body> : null}

        <View style={styles.footer}>
          <Button
            title={sending ? 'Sending…' : 'Post report'}
            disabled={!ice || sending}
            style={!ice || sending ? styles.disabled : undefined}
            onPress={() => void submit()}
          />
          <Small style={styles.privacy}>
            Posted anonymously. We send the rink, your answers and a random id for this phone — no
            name, no location, nothing else.
          </Small>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

function Option({
  label,
  selected,
  accent,
  onPress,
}: {
  label: string;
  selected: boolean;
  accent?: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}
      style={({ pressed }) => [
        styles.option,
        selected && { borderColor: accent ?? colors.accent, backgroundColor: colors.surfaceAlt },
        pressed && styles.optionPressed,
      ]}
    >
      <Text style={[styles.optionText, selected && { color: accent ?? colors.accent }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  sheet: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingHorizontal: space.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: space.lg,
  },
  close: {
    minHeight: 32,
    justifyContent: 'center',
  },
  closeText: {
    ...type.bodyStrong,
    color: colors.accent,
  },
  at: {
    marginTop: 2,
  },
  group: {
    marginTop: space.xl,
    gap: space.sm,
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.sm,
  },
  option: {
    minHeight: HIT - 8,
    justifyContent: 'center',
    paddingHorizontal: space.md,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  optionPressed: {
    backgroundColor: colors.surfaceSunk,
  },
  optionText: {
    ...type.bodyStrong,
    color: colors.textSecondary,
  },
  input: {
    ...type.body,
    color: colors.text,
    minHeight: 84,
    textAlignVertical: 'top',
    padding: space.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
  },
  error: {
    marginTop: space.lg,
    color: colors.poor,
  },
  footer: {
    marginTop: 'auto',
    paddingBottom: space.lg,
    paddingTop: space.xl,
    gap: space.md,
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
