import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Body, Card, Label, Small } from './ui';
import { VERDICT_LABEL, type Outlook, type Verdict } from '@/lib/outlook';
import { colors, space, type } from '@/theme';

const TONE: Record<Verdict, { bg: string; border: string; text: string }> = {
  likely_good: { bg: '#e8f3ed', border: '#bcdccc', text: colors.good },
  maybe: { bg: '#fbf2dd', border: '#e6d3a6', text: colors.fair },
  probably_not: { bg: '#fbeae6', border: '#eac4b9', text: colors.poor },
  no_ice_yet: { bg: colors.surfaceAlt, border: colors.border, text: colors.textSecondary },
  off_season: { bg: colors.surfaceAlt, border: colors.border, text: colors.textSecondary },
};

type Props = {
  state:
    | { status: 'loading' }
    | { status: 'ready'; outlook: Outlook }
    | { status: 'failed'; reason: string };
  /** True when a human has reported in the last day. Changes what this panel claims to be. */
  hasRecentReport: boolean;
};

export function OutlookPanel({ state, hasRecentReport }: Props) {
  if (state.status === 'loading') {
    return (
      <Card style={styles.card}>
        <Label>Ice outlook</Label>
        <View style={styles.loading}>
          <ActivityIndicator color={colors.textMuted} />
          <Small style={styles.loadingText}>Reading the weather at this rink…</Small>
        </View>
      </Card>
    );
  }

  if (state.status === 'failed') {
    return (
      <Card style={styles.card}>
        <Label>Ice outlook</Label>
        <Body style={styles.body}>
          No outlook right now — {state.reason} Everything else on this page works offline.
        </Body>
      </Card>
    );
  }

  const { outlook } = state;
  const tone = TONE[outlook.verdict];

  return (
    <Card style={styles.card}>
      <Label>Ice outlook</Label>

      <View style={[styles.verdict, { backgroundColor: tone.bg, borderColor: tone.border }]}>
        <Text style={[styles.verdictText, { color: tone.text }]}>{VERDICT_LABEL[outlook.verdict]}</Text>
      </View>

      {outlook.reasons.map((reason) => (
        <Body key={reason} style={styles.reason}>
          {reason}
        </Body>
      ))}

      <View style={styles.stats}>
        <Stat label="Hard freeze" value={`${outlook.freezeHours72} h`} hint="below 25 °F / 3 days" />
        <Stat label="Thaw" value={`${outlook.thawHours48} h`} hint="above 34 °F / 2 days" />
        <Stat
          label="Next 24 h"
          value={
            outlook.lowNext24F !== null && outlook.highNext24F !== null
              ? `${Math.round(outlook.lowNext24F)}–${Math.round(outlook.highNext24F)} °F`
              : '—'
          }
          hint={outlook.snow24in > 0 ? `${outlook.snow24in.toFixed(1)} in snow fell` : 'no new snow'}
        />
      </View>

      <Small style={styles.caveat}>
        {hasRecentReport
          ? 'This is a weather model. The report above it came from somebody who was there — believe them first.'
          : 'This is a weather model, not a measurement. Nobody has reported from this rink recently, so it is the best we have.'}
      </Small>
    </Card>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statHint}>{hint}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: space.md,
  },
  loading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  loadingText: {
    flex: 1,
  },
  body: {
    marginTop: -space.xs,
  },
  verdict: {
    alignSelf: 'flex-start',
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: 8,
    borderWidth: 1,
  },
  verdictText: {
    ...type.heading,
    fontSize: 20,
  },
  reason: {
    marginTop: -space.xs,
  },
  stats: {
    flexDirection: 'row',
    gap: space.sm,
    paddingTop: space.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  stat: {
    flex: 1,
    gap: 1,
  },
  statValue: {
    ...type.bodyStrong,
    fontVariant: ['tabular-nums'],
  },
  statLabel: {
    ...type.label,
    fontSize: 10,
    letterSpacing: 0.6,
  },
  statHint: {
    ...type.small,
    fontSize: 11,
    lineHeight: 15,
    color: colors.textFaint,
  },
  caveat: {
    color: colors.textFaint,
    fontSize: 12,
    lineHeight: 17,
  },
});
