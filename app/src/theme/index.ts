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

  /**
   * Tinted fills: a chip or a button that carries a colour without shouting it.
   *
   * These lived as raw hex inside components/ui.tsx, which the first line of
   * this file says they may not. They are here because a tinted button variant
   * needs the same four pairs the chips already used, and two copies of a
   * colour are how a palette stops being one.
   */
  tintAccent: '#e6f1f8',
  tintAccentEdge: '#bcd8e9',
  tintGood: '#e8f3ed',
  tintGoodEdge: '#bcdccc',
  tintFair: '#fbf2dd',
  tintFairEdge: '#e6d3a6',
  tintPoor: '#fbeae6',
  tintPoorEdge: '#eac4b9',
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
  /** A readable plate over map tiles. */
  scrimLight: 'rgba(255,255,255,0.92)',
  pressed: 'rgba(15,20,25,0.05)',
  transparent: 'transparent',
} as const;

export type ColorName = keyof typeof colors;

/**
 * Palettes for the drawn card artwork. Rinks have no photographs yet, so each
 * card draws a scene instead — and a drawn scene that is the same on every card
 * reads as a loading state rather than a design. One of these is picked from
 * the rink's id, so a rink always looks like itself.
 *
 * They live here because of the no-raw-hex rule: the artwork is chrome, not
 * content, and its colours belong with the rest of the palette.
 */
export const scenes = [
  // Spread wider than looks sensible in a swatch: in a scrolling list, two
  // neighbouring cards drawn in near-identical blues read as one repeated image
  // rather than as two places.
  { sky: '#cfe0ea', far: '#8fabbd', near: '#63849a', ice: '#eaf2f7' },
  { sky: '#e6ebe8', far: '#aab9b4', near: '#7f938d', ice: '#f3f7f5' },
  { sky: '#b4c9db', far: '#7e9ab2', near: '#55758f', ice: '#e1ecf4' },
  { sky: '#efe8e2', far: '#c0ac9c', near: '#8f7f73', ice: '#f8f4f0' },
  { sky: '#c7d3e2', far: '#93a3bd', near: '#6a7a96', ice: '#e7ecf5' },
  { sky: '#dce7ea', far: '#9ab4ba', near: '#6e8e95', ice: '#eff6f7' },
] as const;

export type Scene = (typeof scenes)[number];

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

/**
 * Anything floating over the map: the search plate, the peek card, the sheet.
 *
 * Map-first put chrome on top of moving tiles for the first time, and a card
 * with only a border on it reads as part of the map underneath. The shadow is
 * what separates the two, so it is a token rather than three near-copies.
 */
export const lift = {
  shadowColor: colors.black,
  shadowOpacity: 0.18,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 },
  elevation: 6,
} satisfies ViewStyle;

/** Minimum tappable height. Gloves on, standing on ice — do not go below this. */
export const HIT = 48;

/**
 * A button's three heights.
 *
 * `lg` is the one a screen is asking you to press. `md` is the pair of actions
 * inside a card. `sm` is for a control that sits in a row of text and would
 * look like a mistake at any other size — and it is still 40, because HIT is
 * about gloves and the smallest button in the app is the one most likely to be
 * pressed on ice.
 */
export const control = {
  lg: { height: 52, padding: space.xl, gap: space.sm },
  md: { height: HIT, padding: space.lg, gap: space.sm },
  sm: { height: 40, padding: space.md, gap: space.xs },
} as const;

/**
 * Pressed feedback, in one place because it is the thing that makes a button
 * feel like an object rather than a coloured rectangle.
 *
 * The scale is deliberately small. At 0.9 a button looks like it is being
 * dragged away from the finger; at 0.97 it reads as taking the weight, which is
 * what a physical key does.
 */
export const press = {
  scale: 0.97,
  /** Matches the spring an iOS control settles with: quick, barely any bounce. */
  spring: { damping: 18, stiffness: 320, mass: 0.6 },
} as const;
