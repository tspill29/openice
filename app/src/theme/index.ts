// Open Ice design tokens. No raw hex anywhere else in the app.
//
// The palette is deliberately cold and low-chroma so the one warm thing on a
// screen is the ice verdict. v1 is light-only; dark mode is v2 (docs/SPEC.md).
import type { TextStyle, ViewStyle } from 'react-native';

export const palette = {
  ink: '#0f1419',
  slate: '#27343d',
  steel: '#5a6b78',
  mist: '#8fa1ad',
  frost: '#dde7ed',
  rime: '#eef4f7',
  ice: '#f7fafc',
  white: '#ffffff',

  // The one strong colour: links, selected state, the map pin.
  glacier: '#0a6fa8',
  glacierDark: '#075a8a',

  // Ice-condition scale. Used for the verdict chip and the report dots, and
  // nowhere else — if these show up in chrome, the signal is gone.
  good: '#1b7a4f',
  fair: '#9a6b10',
  poor: '#b23a26',

  black: '#000000',
} as const;

export const colors = {
  ...palette,

  bg: palette.ice,
  surface: palette.white,
  surfaceAlt: palette.rime,
  surfaceSunk: palette.frost,

  text: palette.ink,
  textSecondary: palette.slate,
  textMuted: palette.steel,
  textFaint: palette.mist,

  border: palette.frost,
  borderStrong: '#c6d4dd',

  accent: palette.glacier,
  accentPressed: palette.glacierDark,
  onAccent: palette.white,

  // Dark band for the rink-detail header.
  band: palette.ink,
  onBand: palette.ice,
  onBandMuted: 'rgba(247,250,252,0.72)',
  onBandFaint: 'rgba(247,250,252,0.55)',
  onBandDivider: 'rgba(247,250,252,0.14)',

  scrim: 'rgba(15,20,25,0.55)',
  pressed: 'rgba(15,20,25,0.05)',
  transparent: 'transparent',
} as const;

export type ColorName = keyof typeof colors;

/** Families registered by useFonts in src/app/_layout.tsx. Pick weight by family, never fontWeight. */
export const fonts = {
  display: 'Oswald_600SemiBold',
  displayLight: 'Oswald_400Regular',
  body: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  sm: 6,
  md: 10,
  lg: 14,
  pill: 999,
} as const;

/**
 * Oswald is condensed with tall capitals; iOS clips glyphs that overshoot the em
 * box, so display styles carry explicit lineHeight rather than relying on the
 * default. Same reason Elk Glade does it for Anton.
 */
export const type = {
  hero: {
    fontFamily: fonts.display,
    fontSize: 34,
    lineHeight: 42,
    letterSpacing: 0.2,
    color: colors.text,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 24,
    lineHeight: 31,
    letterSpacing: 0.2,
    color: colors.text,
  },
  heading: {
    fontFamily: fonts.display,
    fontSize: 19,
    lineHeight: 25,
    letterSpacing: 0.2,
    color: colors.text,
  },
  body: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 22,
    color: colors.textSecondary,
  },
  bodyStrong: {
    fontFamily: fonts.semibold,
    fontSize: 15,
    lineHeight: 22,
    color: colors.text,
  },
  small: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 19,
    color: colors.textMuted,
  },
  smallStrong: {
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 19,
    color: colors.textSecondary,
  },
  label: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.9,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  mono: {
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 19,
    fontVariant: ['tabular-nums'],
    color: colors.textSecondary,
  },
} satisfies Record<string, TextStyle>;

export const card = {
  backgroundColor: colors.surface,
  borderRadius: radius.lg,
  borderWidth: 1,
  borderColor: colors.border,
} satisfies ViewStyle;

/** Minimum tappable height. Gloves on, standing on ice — do not go below this. */
export const HIT = 48;
