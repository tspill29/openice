import { Tabs } from 'expo-router';
import { Text, type ColorValue } from 'react-native';
import { colors, fonts } from '@/theme';

/**
 * Three tabs. Conditions are not one of them — ice conditions belong to a rink,
 * so they live on the rink's page. Neither is the map: it is a way of looking at
 * the same search as the list, so it lives behind a toggle on Rinks rather than
 * as a separate place with its own, separate state.
 *
 * Icons are glyphs rather than an icon font — nothing to load, nothing to license,
 * and they stay legible at the small size a tab bar gives them.
 */
export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.bg },
        headerShadowVisible: false,
        headerTitleStyle: { fontFamily: fonts.display, fontSize: 20, color: colors.text },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 11 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Rinks',
          headerShown: false,
          tabBarIcon: ({ color }) => <TabGlyph glyph="◻" color={color} />,
        }}
      />
      <Tabs.Screen
        name="saved"
        options={{
          title: 'Saved',
          headerShown: false,
          tabBarIcon: ({ color }) => <TabGlyph glyph="★" color={color} />,
        }}
      />
      <Tabs.Screen
        name="more"
        options={{
          title: 'More',
          headerShown: false,
          tabBarIcon: ({ color }) => <TabGlyph glyph="≡" color={color} />,
        }}
      />
    </Tabs>
  );
}

function TabGlyph({ glyph, color }: { glyph: string; color: ColorValue }) {
  return <Text style={{ color, fontSize: 20, lineHeight: 24 }}>{glyph}</Text>;
}
