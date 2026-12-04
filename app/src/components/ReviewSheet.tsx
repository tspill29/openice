// "What do you make of this rink?" — the slow write, as against ReportSheet's
// fast one.
//
// A condition report is about today and is filled in standing on the ice. A
// review is about the place and gets written at home, so this one asks for
// stars, prose and a photo, and none of it has to be done in four taps.
//
// One per phone per rink. Sending again replaces what you said rather than
// adding a second opinion from the same person, which is why the sheet opens
// with whatever you wrote last time already in it.
import { useEffect, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { Body, Button, Label, Small, Title } from './ui';
import { postRating, uploadReviewPhoto } from '@/lib/api';
import { rememberReview } from '@/lib/myreviews';
import { colors, HIT, radius, space, type } from '@/theme';

/** Same as a report photo, and for the same two reasons. See ReportSheet. */
const PHOTO_WIDTH = 1600;
const PHOTO_QUALITY = 0.7;

const MAX_REVIEW = 500;

const STARS = [1, 2, 3, 4, 5] as const;

type Props = {
  visible: boolean;
  rinkId: string;
  rinkName: string;
  /** What this phone said last time, so an edit starts from it rather than blank. */
  mine?: { stars: number; review?: string | null } | null;
  onClose: () => void;
  onPosted: () => void;
};

export function ReviewSheet({ visible, rinkId, rinkName, mine, onClose, onPosted }: Props) {
  const [stars, setStars] = useState<number | null>(null);
  const [text, setText] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [photoFailed, setPhotoFailed] = useState(false);

  // Fill from the existing review each time the sheet opens, not once on mount:
  // the page loads its live data after this component exists, so `mine` arrives
  // late, and a sheet opened twice must not show the first attempt's leftovers.
  useEffect(() => {
    if (!visible) return;
    setStars(mine?.stars ?? null);
    setText(mine?.review ?? '');
    setPhoto(null);
    setError(null);
    setPhotoFailed(false);
    setSending(false);
  }, [visible, mine?.stars, mine?.review]);

  function finish() {
    onPosted();
    onClose();
  }

  async function choosePhoto(from: 'camera' | 'library') {
    const permission =
      from === 'camera'
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        from === 'camera' ? 'No camera access' : 'No photo access',
        'You can turn this on in Settings. A review works fine without a photo.',
      );
      return;
    }

    const picked =
      from === 'camera'
        ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 1 })
        : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });

    const asset = picked.canceled ? null : picked.assets[0];
    if (!asset) return;

    const rendered = await ImageManipulator.manipulate(asset.uri)
      .resize({ width: PHOTO_WIDTH })
      .renderAsync();
    const shrunk = await rendered.saveAsync({ format: SaveFormat.JPEG, compress: PHOTO_QUALITY });
    setPhoto(shrunk.uri);
  }

  async function submit() {
    if (!stars) return;
    setSending(true);
    setError(null);

    const words = text.trim();
    const result = await postRating(rinkId, stars, words || undefined);

    if (result.ok) {
      // Remembered before the photo, because the stars and the words are
      // already saved server-side at this point and the photo is a separate
      // call that can still fail.
      void rememberReview(rinkId, { stars, review: words || null });
      if (photo) {
        const blob = await fetch(photo).then((r) => r.blob());
        const upload = await uploadReviewPhoto(result.data.id, blob);
        if (!upload.ok) {
          // The stars and the words are saved. Say what actually happened
          // instead of implying the whole thing failed.
          void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          setSending(false);
          setPhotoFailed(true);
          setError(
            upload.error.includes('already has a photo')
              ? 'Your review is saved. It already has a photo on it, and a review keeps the first one.'
              : 'Your review is saved, but the photo would not upload.',
          );
          return;
        }
      }

      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      finish();
      return;
    }

    setSending(false);
    setError(
      result.offline
        ? 'No signal here. A review needs a connection — try again when you have one.'
        : result.error,
    );
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={styles.sheet} edges={['top', 'bottom']}>
        <View style={styles.header}>
          <Title>{mine ? 'Your review' : 'Review this rink'}</Title>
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

        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <View style={styles.group}>
            <Label>Out of five</Label>
            <View style={styles.options}>
              {STARS.map((value) => (
                <Pressable
                  key={value}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: stars === value }}
                  accessibilityLabel={`${value} ${value === 1 ? 'star' : 'stars'}`}
                  onPress={() => {
                    void Haptics.selectionAsync();
                    setStars(value);
                  }}
                  style={({ pressed }) => [
                    styles.star,
                    stars !== null && value <= stars && styles.starOn,
                    pressed && styles.optionPressed,
                  ]}
                >
                  <Text
                    style={[styles.starText, stars !== null && value <= stars && styles.starTextOn]}
                  >
                    ★
                  </Text>
                </Pressable>
              ))}
            </View>
            {/* Stars are about the rink. The ice on a given day is a condition
                report, and saying so here is what keeps the two apart. */}
            <Small style={styles.hint}>
              How good a rink is it, in general? Today's ice goes in a condition report instead.
            </Small>
          </View>

          <View style={styles.group}>
            <Label>In your words (optional)</Label>
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder="Boards all the way round, lights until ten, and the warming hut is actually warm."
              placeholderTextColor={colors.textFaint}
              style={styles.input}
              multiline
              maxLength={MAX_REVIEW}
              scrollEnabled={false}
            />
            <Small style={styles.hint}>
              {`${MAX_REVIEW - text.length} characters left`}
            </Small>
          </View>

          <View style={styles.group}>
            <Label>A photo (optional)</Label>
            {photo ? (
              <View style={styles.photoRow}>
                <Image source={{ uri: photo }} style={styles.thumb} contentFit="cover" />
                <View style={styles.photoSide}>
                  <Small style={styles.photoNote}>
                    Shrunk on this phone, and the location the camera recorded is stripped before it
                    is sent.
                  </Small>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Remove the photo"
                    hitSlop={8}
                    onPress={() => setPhoto(null)}
                  >
                    <Text style={styles.remove}>Remove</Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <View style={styles.options}>
                <Option label="Take a photo" onPress={() => void choosePhoto('camera')} />
                <Option label="Choose one" onPress={() => void choosePhoto('library')} />
              </View>
            )}
          </View>

          {error ? <Body style={styles.error}>{error}</Body> : null}
        </ScrollView>

        <View style={styles.footer}>
          {photoFailed ? (
            <Button title="Done" onPress={finish} />
          ) : (
            <Button
              title={sending ? 'Sending…' : mine ? 'Save changes' : 'Post review'}
              disabled={!stars || sending}
              style={!stars || sending ? styles.disabled : undefined}
              onPress={() => void submit()}
            />
          )}
          <Small style={styles.privacy}>
            Posted anonymously, and it replaces anything you said about this rink before. We send
            the rink, your stars, your words, any photo you attach and a random id for this phone —
            no name, no account. Anyone can report a review as wrong or offensive, and two reports
            hide it until a person has looked.
          </Small>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

function Option({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}
      style={({ pressed }) => [styles.option, pressed && styles.optionPressed]}
    >
      <Text style={styles.optionText}>{label}</Text>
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
  // Scrolls, where ReportSheet does not: this one has a keyboard up over a
  // multiline field for as long as somebody is writing.
  body: {
    paddingBottom: space.lg,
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
  star: {
    width: HIT,
    height: HIT,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  starOn: {
    borderColor: colors.accent,
    backgroundColor: colors.surfaceAlt,
  },
  starText: {
    fontSize: 22,
    color: colors.textFaint,
  },
  starTextOn: {
    color: colors.accent,
  },
  hint: {
    color: colors.textFaint,
  },
  input: {
    ...type.body,
    color: colors.text,
    minHeight: 120,
    textAlignVertical: 'top',
    padding: space.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
  },
  photoRow: {
    flexDirection: 'row',
    gap: space.md,
    alignItems: 'flex-start',
  },
  thumb: {
    width: 96,
    height: 96,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSunk,
  },
  photoSide: {
    flex: 1,
    gap: space.sm,
  },
  photoNote: {
    color: colors.textFaint,
    fontSize: 12,
    lineHeight: 17,
  },
  remove: {
    ...type.bodyStrong,
    color: colors.poor,
  },
  error: {
    marginTop: space.lg,
    color: colors.poor,
  },
  footer: {
    paddingBottom: space.lg,
    paddingTop: space.md,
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
