// One level of reply, under a condition report or a review.
//
// One level and no more, which is a decision and not a limitation: a thread
// needs its own moderation thinking — who is being replied to, what hiding the
// middle of a conversation does to the rest — and this does not have it. The
// database enforces it with a CHECK and the API has no route for it, so the
// absence of a Reply button here is the third lock rather than the only one.
//
// No names, because there are none to show. Two replies from the same phone
// look exactly like two replies from two phones, and the app does not pretend
// otherwise.
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Body, Small } from './ui';
import { FlagButton } from './Flag';
import { postReply } from '@/lib/api';
import { timeAgo } from '@/lib/format';
import { colors, radius, space, type } from '@/theme';
import type { Reply } from '@/data/types';

const MAX_REPLY = 500;

export function Replies({
  kind,
  targetId,
  replies,
  onPosted,
}: {
  kind: 'report' | 'review';
  targetId: string;
  replies: Reply[];
  onPosted: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mine = replies.filter((reply) => reply.target_id === targetId);

  async function send() {
    const body = text.trim();
    if (!body) return;
    setSending(true);
    setError(null);

    const result = await postReply(kind, targetId, body);
    setSending(false);

    if (result.ok) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setText('');
      setOpen(false);
      onPosted();
      return;
    }
    setError(
      result.offline
        ? 'No signal here. A reply needs a connection.'
        : // A parent hidden by flags is a 404 by design, and the honest reading
          // of that is not "it vanished" but "it is not open any more".
          result.error.toLowerCase().startsWith('no such')
          ? 'That is not open for replies any more.'
          : result.error,
    );
  }

  return (
    <View style={styles.wrap}>
      {mine.map((reply) => (
        <View key={reply.id} style={styles.reply}>
          <Body style={styles.replyBody}>{reply.body}</Body>
          <View style={styles.replyFoot}>
            <Small style={styles.when}>{timeAgo(reply.created_at)}</Small>
            <FlagButton kind="comment" id={reply.id} onDone={onPosted} />
          </View>
        </View>
      ))}

      {open ? (
        <View style={styles.composer}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Add what you know."
            placeholderTextColor={colors.textFaint}
            style={styles.input}
            multiline
            autoFocus
            maxLength={MAX_REPLY}
          />
          {error ? <Small style={styles.error}>{error}</Small> : null}
          <View style={styles.composerFoot}>
            <Action
              label="Cancel"
              onPress={() => {
                setOpen(false);
                setText('');
                setError(null);
              }}
            />
            <Action
              label={sending ? 'Sending…' : 'Send'}
              strong
              disabled={sending || !text.trim()}
              onPress={() => void send()}
            />
          </View>
        </View>
      ) : (
        <Action label={mine.length ? 'Add a reply' : 'Reply'} onPress={() => setOpen(true)} />
      )}
    </View>
  );
}

function Action({
  label,
  onPress,
  strong,
  disabled,
}: {
  label: string;
  onPress: () => void;
  strong?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => [styles.action, pressed && styles.pressed, disabled && styles.faded]}
    >
      <Text style={[styles.actionText, strong && styles.actionStrong]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: space.sm,
    gap: space.xs,
  },
  // Indented and ruled on the left, so a reply reads as hanging off the thing
  // above it rather than as another report in the list.
  reply: {
    marginLeft: space.sm,
    paddingLeft: space.md,
    borderLeftWidth: 2,
    borderLeftColor: colors.border,
    gap: 2,
  },
  replyBody: {
    ...type.small,
    color: colors.textSecondary,
  },
  replyFoot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  when: {
    ...type.mono,
    color: colors.textFaint,
  },
  composer: {
    gap: space.sm,
    marginTop: space.xs,
  },
  input: {
    ...type.small,
    color: colors.text,
    minHeight: 64,
    textAlignVertical: 'top',
    padding: space.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
  },
  composerFoot: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: space.md,
  },
  action: {
    minHeight: 32,
    justifyContent: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: space.sm,
  },
  pressed: {
    backgroundColor: colors.surfaceSunk,
  },
  faded: {
    opacity: 0.45,
  },
  actionText: {
    ...type.small,
    color: colors.textMuted,
  },
  actionStrong: {
    ...type.smallStrong,
    color: colors.accent,
  },
  error: {
    color: colors.poor,
  },
});
