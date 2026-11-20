// The only identity this app has.
//
// A random UUID in the keychain. It lets the API hold us to one rating per rink
// and throttle writes; it is not an account, it is not tied to anything about the
// person, and it never leaves the device except as that header. Deleting the app
// deletes it, and the next install is a different stranger.
import * as SecureStore from 'expo-secure-store';

const KEY = 'openice.device-id';

let cached: string | null = null;

export async function deviceId(): Promise<string> {
  if (cached) return cached;

  try {
    const stored = await SecureStore.getItemAsync(KEY);
    if (stored) {
      cached = stored;
      return stored;
    }
  } catch {
    // Keychain unavailable (simulator quirk, locked device). Fall through and
    // mint one for this session rather than blocking a condition report.
  }

  const fresh = globalThis.crypto.randomUUID();
  cached = fresh;
  try {
    await SecureStore.setItemAsync(KEY, fresh);
  } catch {
    // Not persisted. Writes still work; the throttle just resets next launch.
  }
  return fresh;
}

/** For the About screen, so people can see exactly what identifies them. */
export function cachedDeviceId(): string | null {
  return cached;
}
