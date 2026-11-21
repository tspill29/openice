// react-native-maps has no web implementation, and importing it in a web build
// fails at bundle time. The web build exists for quick layout checks in a
// browser, not as a product, so the map view says so plainly here rather than
// shipping half a map.
//
// Same props as the native RinkMap so the browse screen needs no platform check.
import { Empty } from './ui';
import type { Coords } from '@/lib/geo';
import type { Rink } from '@/data/types';

export function RinkMap({ rinks }: { rinks: Rink[]; here: Coords | null }) {
  return (
    <Empty
      title="The map is iOS only"
      body={`Open Ice is an iOS app; this web build is for checking layout. Switch back to List to browse the same ${rinks.length} rinks here.`}
    />
  );
}
