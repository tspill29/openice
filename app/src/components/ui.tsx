// Small shared pieces. Anything used by more than one screen lives here so the
// screens stay about their own job.
import { forwardRef } from 'react';
import {
  Pressable,
  type PressableProps,
  ScrollView,
  StyleSheet,
  Text,
  type TextProps,
  View,
  type ViewProps,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { card, colors, HIT, radius, space, type } from '@/theme';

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
    box: { backgroundColor: '#e8f3ed', borderColor: '#bcdccc' },
    text: { color: colors.good },
  },
  fair: {
    box: { backgroundColor: '#fbf2dd', borderColor: '#e6d3a6' },
    text: { color: colors.fair },
  },
  poor: {
    box: { backgroundColor: '#fbeae6', borderColor: '#eac4b9' },
    text: { color: colors.poor },
  },
  accent: {
    box: { backgroundColor: '#e6f1f8', borderColor: '#bcd8e9' },
    text: { color: colors.accent },
  },
} as const;

export const Button = forwardRef<View, PressableProps & { title: string; variant?: 'primary' | 'quiet' }>(
  function Button({ title, variant = 'primary', style, onPress, ...rest }, ref) {
    const primary = variant === 'primary';
    return (
      <Pressable
        ref={ref}
        accessibilityRole="button"
        onPress={(event) => {
          void Haptics.selectionAsync();
          onPress?.(event);
        }}
        style={(state) => [
          styles.button,
          primary ? styles.buttonPrimary : styles.buttonQuiet,
          state.pressed && (primary ? styles.buttonPrimaryPressed : styles.buttonQuietPressed),
          typeof style === 'function' ? style(state) : style,
        ]}
        {...rest}
      >
        <Text style={[styles.buttonText, primary ? styles.buttonTextPrimary : styles.buttonTextQuiet]}>
          {title}
        </Text>
      </Pressable>
    );
  },
);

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
  button: {
    minHeight: HIT,
    paddingHorizontal: space.lg,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  buttonPrimary: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  buttonPrimaryPressed: {
    backgroundColor: colors.accentPressed,
    borderColor: colors.accentPressed,
  },
  buttonQuiet: {
    backgroundColor: colors.surface,
    borderColor: colors.borderStrong,
  },
  buttonQuietPressed: {
    backgroundColor: colors.surfaceAlt,
  },
  buttonText: {
    ...type.bodyStrong,
  },
  buttonTextPrimary: {
    color: colors.onAccent,
  },
  buttonTextQuiet: {
    color: colors.text,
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
