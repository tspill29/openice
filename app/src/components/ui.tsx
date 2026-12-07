// Small shared pieces. Anything used by more than one screen lives here so the
// screens stay about their own job.
import { forwardRef, useRef } from 'react';
import {
  ActivityIndicator,
  Animated,
  Pressable,
  type PressableProps,
  ScrollView,
  StyleSheet,
  Text,
  type TextProps,
  type TextStyle,
  View,
  type ViewProps,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { card, colors, control, HIT, lift, press, radius, space, type } from '@/theme';

export function Screen({ children, style, ...rest }: ViewProps) {
  return (
    <SafeAreaView edges={['top']} style={[styles.screen, style]} {...rest}>
      {children}
    </SafeAreaView>
  );
}

export function ScreenScroll({ children, ...rest }: ViewProps) {
  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.scrollBody}
      contentInsetAdjustmentBehavior="automatic"
      {...rest}
    >
      {children}
    </ScrollView>
  );
}

export function Title(props: TextProps) {
  return <Text {...props} style={[type.title, props.style]} />;
}

export function Heading(props: TextProps) {
  return <Text {...props} style={[type.heading, props.style]} />;
}

export function Body(props: TextProps) {
  return <Text {...props} style={[type.body, props.style]} />;
}

export function Small(props: TextProps) {
  return <Text {...props} style={[type.small, props.style]} />;
}

export function Label(props: TextProps) {
  return <Text {...props} style={[type.label, props.style]} />;
}

export function Card({ children, style, ...rest }: ViewProps) {
  return (
    <View style={[card, styles.card, style]} {...rest}>
      {children}
    </View>
  );
}

export function Divider() {
  return <View style={styles.divider} />;
}

/** A small factual tag. `tone` only ever marks ice quality, never chrome. */
export function Chip({
  label,
  tone = 'neutral',
}: {
  label: string;
  tone?: 'neutral' | 'good' | 'fair' | 'poor' | 'accent';
}) {
  return (
    <View style={[styles.chip, chipTone[tone].box]}>
      <Text style={[styles.chipText, chipTone[tone].text]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const chipTone = {
  neutral: {
    box: { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
    text: { color: colors.textSecondary },
  },
  good: {
    box: { backgroundColor: colors.tintGood, borderColor: colors.tintGoodEdge },
    text: { color: colors.good },
  },
  fair: {
    box: { backgroundColor: colors.tintFair, borderColor: colors.tintFairEdge },
    text: { color: colors.fair },
  },
  poor: {
    box: { backgroundColor: colors.tintPoor, borderColor: colors.tintPoorEdge },
    text: { color: colors.poor },
  },
  accent: {
    box: { backgroundColor: colors.tintAccent, borderColor: colors.tintAccentEdge },
    text: { color: colors.accent },
  },
} as const;

/**
 * Glyphs, kept in one place and kept short.
 *
 * Only characters already proven on a real phone by the shipped app are in
 * here. Anything fancier risks rendering as a coloured emoji on one iOS version
 * and a hollow box on another, and a button whose icon is a box is worse than a
 * button with no icon.
 */
export const glyph = {
  directions: '➤',
  share: '↗',
  save: '☆',
  saved: '★',
  here: '✓',
  write: '✎',
} as const;

export type ButtonVariant = 'primary' | 'secondary' | 'quiet' | 'ghost';
export type ButtonSize = 'lg' | 'md' | 'sm';

type Look = {
  box: ViewStyle;
  pressed: ViewStyle;
  text: TextStyle;
  /** Raised off the page. Only the one button a screen is asking for. */
  raised?: boolean;
  spinner: string;
};

/**
 * Four weights and one state, which is as many as a screen can carry before
 * nothing on it looks more important than anything else.
 *
 *   primary    the thing this screen is for. One per screen, raised.
 *   secondary  tinted: strong, clearly not the primary. The pair of actions in
 *              a card where both are real work.
 *   quiet      bordered white. An action you take when you want it.
 *   ghost      no box at all. Sits in a row of text without making a claim.
 *
 * `selected` is not a fifth weight -- it is what any of them looks like while
 * it is on, and it has to be visibly different from `primary` or a saved rink
 * reads as the button you are being asked to press.
 */
const LOOK: Record<ButtonVariant | 'selected', Look> = {
  primary: {
    box: { backgroundColor: colors.accent, borderColor: colors.accent },
    pressed: { backgroundColor: colors.accentPressed, borderColor: colors.accentPressed },
    text: { color: colors.onAccent },
    raised: true,
    spinner: colors.onAccent,
  },
  secondary: {
    box: { backgroundColor: colors.tintAccent, borderColor: colors.tintAccentEdge },
    pressed: { backgroundColor: colors.tintAccentEdge, borderColor: colors.tintAccentEdge },
    text: { color: colors.accent },
    spinner: colors.accent,
  },
  quiet: {
    box: { backgroundColor: colors.surface, borderColor: colors.borderStrong },
    pressed: { backgroundColor: colors.surfaceAlt, borderColor: colors.borderStrong },
    text: { color: colors.text },
    spinner: colors.accent,
  },
  ghost: {
    box: { backgroundColor: colors.transparent, borderColor: colors.transparent },
    pressed: { backgroundColor: colors.pressed, borderColor: colors.transparent },
    text: { color: colors.accent },
    spinner: colors.accent,
  },
  selected: {
    box: { backgroundColor: colors.ink, borderColor: colors.ink },
    pressed: { backgroundColor: colors.slate, borderColor: colors.slate },
    text: { color: colors.onBand },
    spinner: colors.onBand,
  },
};

type ButtonOwnProps = {
  title: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** A leading glyph from `glyph` above. */
  icon?: string;
  /**
   * Pass this and the button becomes a switch: Save/Saved, here/checked in.
   * Leaving it undefined is what makes a button an ordinary one, which is also
   * how the haptic knows which tap deserves a knock.
   */
  selected?: boolean;
  /** A spinner in place of the title. Refuses presses while it spins. */
  busy?: boolean;
  /** Take the width of the row. */
  grow?: boolean;
};

/**
 * A button.
 *
 * Three things here are not decoration:
 *
 *   The press scales it. A flat rectangle that only changes colour reads as a
 *   label that happened to be tappable; 3% of scale, sprung back, is what makes
 *   it an object. It is the native driver, so it keeps up with a finger even
 *   while the map behind it is still drawing tiles.
 *
 *   `busy` and `disabled` are the component's job, not the screen's. Every
 *   caller used to dim its own button with an opacity style and swap the title
 *   to "Sending...", and the two were set from different conditions in at least
 *   one screen -- a button that was dimmed and still pressable.
 *
 *   The haptic is graded. Turning a switch ON is the only tap here that gets a
 *   medium knock, because it is the only one that changed something you can see
 *   from across the screen.
 */
export const Button = forwardRef<View, PressableProps & ButtonOwnProps>(function Button(
  {
    title,
    variant = 'primary',
    size = 'md',
    icon,
    selected,
    busy = false,
    grow = false,
    disabled,
    style,
    onPress,
    ...rest
  },
  ref,
) {
  const scale = useRef(new Animated.Value(1)).current;
  const settle = (to: number) =>
    Animated.spring(scale, { toValue: to, useNativeDriver: true, ...press.spring }).start();

  const isSwitch = selected !== undefined;
  const off = Boolean(disabled) || busy;
  const look = selected ? LOOK.selected : LOOK[variant];
  const dims = control[size];

  return (
    <Animated.View style={[grow ? styles.grow : null, { transform: [{ scale }] }]}>
      <Pressable
        ref={ref}
        accessibilityRole="button"
        accessibilityState={{ disabled: off, busy, ...(isSwitch ? { selected } : null) }}
        disabled={off}
        onPressIn={() => settle(press.scale)}
        onPressOut={() => settle(1)}
        onPress={(event) => {
          if (isSwitch) {
            void Haptics.impactAsync(
              selected ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Medium,
            );
          } else if (variant === 'primary') {
            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          } else {
            void Haptics.selectionAsync();
          }
          onPress?.(event);
        }}
        style={(state) => [
          styles.button,
          { minHeight: dims.height, paddingHorizontal: dims.padding, gap: dims.gap },
          look.box,
          look.raised && !off ? lift : null,
          state.pressed && look.pressed,
          // The shadow goes with the press, not just the colour: a raised thing
          // that stays raised while it is pushed in is the uncanny one.
          state.pressed && look.raised ? styles.pushedIn : null,
          off && styles.buttonOff,
          typeof style === 'function' ? style(state) : style,
        ]}
        {...rest}
      >
        {busy ? (
          <ActivityIndicator size="small" color={look.spinner} />
        ) : (
          <>
            {icon ? (
              <Text style={[styles.buttonIcon, look.text, size === 'sm' && styles.buttonIconSm]}>
                {icon}
              </Text>
            ) : null}
            <Text
              numberOfLines={1}
              style={[size === 'sm' ? styles.buttonTextSm : styles.buttonText, look.text]}
            >
              {title}
            </Text>
          </>
        )}
      </Pressable>
    </Animated.View>
  );
});

/**
 * Buttons sharing a line.
 *
 * Every screen had its own copy of this three-line style, and they had drifted:
 * two different gaps and one that stretched its children while the others did
 * not. Pass `grow` on the buttons that should share the width.
 */
export function ButtonRow({ children, style, ...rest }: ViewProps) {
  return (
    <View style={[styles.buttonRow, style]} {...rest}>
      {children}
    </View>
  );
}

/** Shown instead of a list when there is genuinely nothing to show. */
export function Empty({ title, body }: { title: string; body?: string }) {
  return (
    <View style={styles.empty}>
      <Heading style={styles.emptyTitle}>{title}</Heading>
      {body ? <Body style={styles.emptyBody}>{body}</Body> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  scrollBody: {
    paddingBottom: space.xxxl,
  },
  card: {
    padding: space.lg,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  chip: {
    paddingHorizontal: space.sm + 2,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  chipText: {
    ...type.smallStrong,
    fontSize: 12,
  },
  grow: {
    flex: 1,
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: space.sm,
  },
  button: {
    flexDirection: 'row',
    minHeight: HIT,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  pushedIn: {
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  buttonOff: {
    opacity: 0.42,
  },
  buttonText: {
    ...type.bodyStrong,
  },
  buttonTextSm: {
    ...type.smallStrong,
  },
  buttonIcon: {
    ...type.bodyStrong,
    fontSize: 17,
    lineHeight: 20,
  },
  buttonIconSm: {
    fontSize: 14,
    lineHeight: 17,
  },
  empty: {
    paddingVertical: space.xxxl,
    paddingHorizontal: space.xl,
    alignItems: 'center',
  },
  emptyTitle: {
    textAlign: 'center',
  },
  emptyBody: {
    marginTop: space.sm,
    textAlign: 'center',
  },
});
