// MapLibre's React Native binding is native-only, and importing it in a web
// build fails at bundle time. The web build exists for quick layout checks in a
// browser, not as a product, so the map says so plainly here rather than
// shipping half a map.
//
// Since 2.0 the map is the whole screen rather than half of a toggle, so on web
// this is what the first screen is: the sheet below it still lists every rink,
// which is what the web build was ever useful for.
//
// The props mirror the native RinkMap so the screen needs no platform check.
// They are declared rather than imported because this file IS `./RinkMap` on
// web — importing the native module for its types would pull MapLibre into the
// bundle.
import { Empty } from './ui';
import type { Filter } from '@/lib/browse';
import type { Bounds } from '@/lib/bounds';
import type { Coords } from '@/lib/geo';
import type { Rink } from '@/data/types';

export function RinkMap(_props: {
  rinks: Rink[];
  matches: Rink[];
  chip: Filter;
  here: Coords | null;
  selectedId: string | null;
  onSelect: (rink: Rink | null) => void;
  onBoundsChange: (bounds: Bounds) => void;
  bottomInset: number;
}) {
  return (
    <Empty
      title="The map is iOS only"
      body="Open Ice is an iOS app; this web build is for checking layout. The list below works the same, and searching and filtering it does not need the map."
    />
  );
}
