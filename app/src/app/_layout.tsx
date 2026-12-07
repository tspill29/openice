import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import * as SystemUI from 'expo-system-ui';
import { useFonts } from 'expo-font';
import { Oswald_400Regular, Oswald_600SemiBold } from '@expo-google-fonts/oswald';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { startDataset } from '@/data/dataset';
import { colors, fonts } from '@/theme';

void SplashScreen.preventAutoHideAsync();
void SystemUI.setBackgroundColorAsync(colors.bg);

export default function RootLayout() {
  const [fontsReady, fontError] = useFonts({
    Oswald_400Regular,
    Oswald_600SemiBold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  useEffect(() => {
    // A font that fails to load is not worth holding the app hostage for — RN
    // falls back to the system face and everything still reads.
    if (fontsReady || fontError) void SplashScreen.hideAsync();
  }, [fontsReady, fontError]);

  // Pick up a newer directory if there is one. Nothing waits on this: the
  // bundled dataset is already unpacked and on screen, so this runs behind a
  // working app and says nothing when it fails.
  useEffect(() => {
    void startDataset();
  }, []);

  if (!fontsReady && !fontError) return null;

  // The bottom sheet on the map screen is a gesture handler, and on iOS it
  // needs this at the root or the drag does nothing at all.
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.bg },
            headerShadowVisible: false,
            headerTintColor: colors.accent,
            headerTitleStyle: { fontFamily: fonts.display, fontSize: 18, color: colors.text },
            contentStyle: { backgroundColor: colors.bg },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="rink/[id]" options={{ title: '', headerBackTitle: 'Map' }} />
          {/* A shared link, forwarded to the rink screen. Headerless because it
              renders nothing: a header here would flash on every opened link. */}
          <Stack.Screen name="r/[id]" options={{ headerShown: false }} />
          {/* Also the correction form, when opened with a `rink` parameter; the
              screen sets its own title for that. See submit.tsx. */}
          <Stack.Screen name="submit" options={{ title: 'Add a rink', presentation: 'modal' }} />
          {/* A claim on a rink: a request a person reads, never a grant. The
              keeper's own controls are on the rink page, not here. */}
          <Stack.Screen name="claim" options={{ title: 'Claim this rink', presentation: 'modal' }} />
          <Stack.Screen name="downloads" options={{ title: 'Downloads', headerBackTitle: 'More' }} />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
