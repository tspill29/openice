// "Report this" — on every piece of somebody else's writing in the app.
//
// Guideline 1.2 wants this reachable from the content itself rather than buried
// in settings, so it sits on each report, review and reply. One component over
// all three because the Worker is one handler over all three: two flags from
// different phones hide the thing until a person has looked, and we never say
// how many there have been, because a tally is an invitation to brigade.
import { Alert, Pressable, StyleSheet, Text } from 'react-native';
import { flagContent } from '@/lib/api';
import { colors, space, type } from '@/theme';
import type { FlagKind } from '@/data/types';

const NOUN: Record<FlagKind, string> = {
  report: 'report',
  review: 'review',
  comment: 'reply',
};

export function FlagButton({
  kind,
  id,
  onDone,
}: {
  kind: FlagKind;
  id: string;
  onDone: () => void;
}) {
  async function send(reason: 'wrong' | 'spam' | 'offensive') {
    const result = await flagContent(kind, id, reason);
    Alert.alert(
      result.ok ? 'Thanks' : 'Could not send that',
      result.ok ? result.data.message : result.error,
    );
    if (result.ok) onDone();
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Report this ${NOUN[kind]} to us`}
      hitSlop={8}
      onPress={() =>
        Alert.alert(
          `Report this ${NOUN[kind]}?`,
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
      style={({ pressed }) => [styles.flag, pressed && styles.pressed]}
    >
      <Text style={styles.flagText}>Report</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flag: {
    minHeight: 32,
    justifyContent: 'center',
    paddingHorizontal: space.sm,
  },
  pressed: {
    backgroundColor: colors.surfaceSunk,
  },
  flagText: {
    ...type.small,
    color: colors.textMuted,
    textDecorationLine: 'underline',
  },
});
