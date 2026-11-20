import { Link } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Body, Title } from '@/components/ui';
import { colors, space, type } from '@/theme';

export default function NotFound() {
  return (
    <View style={styles.wrap}>
      <Title>Nothing here</Title>
      <Body style={styles.body}>That link doesn&apos;t point at anything in the app.</Body>
      <Link href="/" style={styles.link}>
        Back to the rinks
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.xl,
  },
  body: {
    textAlign: 'center',
    marginTop: space.sm,
  },
  link: {
    ...type.bodyStrong,
    color: colors.accent,
    marginTop: space.lg,
  },
});
