// Leaving the app: directions, and sharing a rink.
//
// The URL building is separated from the opening so it can be tested. Both of
// these are the kind of thing that works on the simulator and silently does
// nothing on a phone, and a wrong scheme is indistinguishable from a tap that
// did not register.
import { Platform, Share } from 'react-native';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { config } from './config';

/**
 * `id` is here for sharing, which needs the rink's page rather than its
 * coordinates. Directions do not use it, but every caller has it -- both share
 * buttons pass a whole `Rink` -- and the alternative is a second type that
 * differs from this one by one field.
 */
export type Place = { id: string; name: string; lat: number; lon: number; city?: string; region?: string };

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
 * What gets shared: the rink's own page.
 *
 * This used to be an Apple Maps pin, because the rink had nowhere on the web to
 * point at. Phase 5 gave it one — api/src/share.ts — and this is that URL. The
 * text above the link has not changed, because it was already the right text.
 *
 * The page is worth more than the pin for three reasons: it previews in
 * Messages with the rink's name and a photo rather than as a bare coordinate,
 * it carries an App Store link for whoever does not have the app, and on an
 * iPhone that does it is a universal link, so the tap opens the rink in the app
 * rather than a browser. A map pin could do none of the three, and the page
 * still shows the address and a map link to a recipient who is not a skater.
 */
export function shareMessage(place: Place): string {
  const where = [place.city, place.region].filter(Boolean).join(', ');
  return `${place.name}${where ? ` — ${where}` : ''}\n${config.shareBase}/r/${place.id}`;
}

export function shareRink(place: Place): void {
  // A dismissed share sheet rejects on some platforms and resolves on others,
  // and neither is a problem worth telling anybody about.
  void Share.share({ message: shareMessage(place) }).catch(() => undefined);
}
