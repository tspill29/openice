// Leaving the app: directions, and sharing a rink.
//
// The URL building is separated from the opening so it can be tested. Both of
// these are the kind of thing that works on the simulator and silently does
// nothing on a phone, and a wrong scheme is indistinguishable from a tap that
// did not register.
import { Platform, Share } from 'react-native';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';

export type Place = { name: string; lat: number; lon: number; city?: string; region?: string };

/**
 * The native directions URL.
 *
 * Apple Maps on iOS, a geo: intent elsewhere. Both carry a label, so the pin is
 * named rather than being a bare coordinate — which matters because an outdoor
 * rink usually has no address to reverse-geocode to.
 */
export function directionsUrl(place: Place, os: string = Platform.OS): string {
  const { lat, lon, name } = place;
  return os === 'ios'
    ? `maps://?daddr=${lat},${lon}&q=${encodeURIComponent(name)}`
    : `geo:${lat},${lon}?q=${lat},${lon}(${encodeURIComponent(name)})`;
}

/** Where a device with no maps app ends up. OpenStreetMap, which needs no app and no key. */
export function fallbackMapUrl(place: Place): string {
  const { lat, lon } = place;
  return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=16/${lat}/${lon}`;
}

export function openDirections(place: Place): void {
  void Linking.openURL(directionsUrl(place)).catch(() => WebBrowser.openBrowserAsync(fallbackMapUrl(place)));
}

/**
 * What gets shared.
 *
 * A link somebody can actually open, which today means a map pin: the rink has
 * no page of its own on the web yet. Phase 5 of docs/V2-PLAN.md adds share
 * pages, and this becomes that URL — the text above it does not change.
 *
 * maps.apple.com rather than the maps:// scheme, because this is going into a
 * message that may be read on anything: the web link opens Apple Maps on an
 * iPhone and a web map everywhere else.
 */
export function shareMessage(place: Place): string {
  const where = [place.city, place.region].filter(Boolean).join(', ');
  const link = `https://maps.apple.com/?ll=${place.lat},${place.lon}&q=${encodeURIComponent(place.name)}`;
  return `${place.name}${where ? ` — ${where}` : ''}\n${link}`;
}

export function shareRink(place: Place): void {
  // A dismissed share sheet rejects on some platforms and resolves on others,
  // and neither is a problem worth telling anybody about.
  void Share.share({ message: shareMessage(place) }).catch(() => undefined);
}
