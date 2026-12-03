// Builds the MapLibre style the app renders, from @protomaps/basemaps (BSD-3)
// against our own tiles. Writes tiles/style.json.
//
// The app is light-only in v1 (docs/SPEC.md), and its palette is deliberately
// cold and low-chroma so the one warm thing on screen is the ice verdict. The
// stock light flavor fights that: its water is #80deea, a holiday-brochure
// cyan. So the flavor is the stock one with the keys that show up at the zooms
// a rink app actually uses pulled back towards app/src/theme.
//
//   node scripts/map-style.mjs                     print what it would make
//   node scripts/map-style.mjs --write             write tiles/style.json
//   node scripts/map-style.mjs --host https://...  override the tile host
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { layers, namedFlavor } from '@protomaps/basemaps';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const arg = (name, fallback) => {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
};
const HOST = arg('--host', 'https://tiles.fjallout.com').replace(/\/$/, '');

// From app/src/theme/index.ts. Repeated rather than imported because that file
// is TypeScript inside the Expo app and this is a plain build script; the
// comment is the contract.
const ice = '#f7fafc';
const rime = '#eef4f7';
const frost = '#dde7ed';
const borderStrong = '#c6d4dd';
const mist = '#8fa1ad';
const steel = '#5a6b78';
const slate = '#27343d';
const ink = '#0f1419';
const white = '#ffffff';

// Water is the one value not in the app palette, and it earns the exception:
// on this map a pond or a lake can be the rink, so water has to read as a
// distinct surface rather than as another shade of card. Cold, desaturated,
// and darker than frost so it separates from the land at a glance.
const water = '#cadeea';

const flavor = {
  ...namedFlavor('light'),
  background: frost,
  earth: ice,
  water,
  glacier: rime,
  // Parks and woods matter: a great many of these rinks are in one.
  park_a: '#e8f0ea',
  park_b: '#e8f0ea',
  wood_a: '#e6eee8',
  wood_b: '#e6eee8',
  scrub_a: '#eaf0ea',
  scrub_b: '#eaf0ea',
  pedestrian: rime,
  buildings: frost,
  // Roads on a light ground: white fill, a quiet casing, no colour.
  minor_a: white,
  minor_b: white,
  minor_service: white,
  link: white,
  major: white,
  highway: white,
  minor_casing: borderStrong,
  minor_service_casing: borderStrong,
  link_casing: borderStrong,
  major_casing_early: borderStrong,
  major_casing_late: borderStrong,
  highway_casing_early: mist,
  highway_casing_late: mist,
  railway: borderStrong,
  boundaries: mist,
  // Labels use the app's text ramp, haloed in the surface colour.
  city_label: ink,
  city_label_halo: ice,
  state_label: steel,
  state_label_halo: ice,
  country_label: slate,
  subplace_label: slate,
  subplace_label_halo: ice,
  roads_label_major: steel,
  roads_label_major_halo: white,
  roads_label_minor: mist,
  roads_label_minor_halo: white,
  address_label: mist,
  address_label_halo: ice,
  ocean_label: mist,
  pois: steel,
};

const style = {
  version: 8,
  name: 'Open Ice',
  // ODbL. The app renders this, not just the store page; see docs/V2-PLAN.md.
  sources: {
    protomaps: {
      type: 'vector',
      tiles: [`${HOST}/{z}/{x}/{y}.mvt`],
      // The extract stops at 14 and MapLibre overzooms past it, which is how
      // you get usable street detail without paying for z15 everywhere.
      minzoom: 0,
      maxzoom: 14,
      attribution: '<a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    },
  },
  glyphs: `${HOST}/fonts/{fontstack}/{range}.pbf`,
  sprite: `${HOST}/sprites/v4/light`,
  layers: layers('protomaps', flavor, { lang: 'en' }),
};

// Which fontstacks the style actually asks for, so we know exactly which font
// directories have to exist on the host. A missing one means no labels.
const stacks = new Set();
for (const l of style.layers) {
  const f = l.layout?.['text-font'];
  if (Array.isArray(f)) for (const name of f) if (typeof name === 'string') stacks.add(name);
}

console.log('host        ', HOST);
console.log('layers      ', style.layers.length);
console.log('source      ', style.sources.protomaps.tiles[0], '(maxzoom 14, overzoomed above)');
console.log('glyphs      ', style.glyphs);
console.log('sprite      ', style.sprite);
console.log('');
console.log('fontstacks required (' + stacks.size + '):');
for (const s of [...stacks].sort()) console.log('  ' + s);

if (process.argv.includes('--write')) {
  mkdirSync(resolve(root, 'tiles'), { recursive: true });
  const path = resolve(root, 'tiles/style.json');
  writeFileSync(path, JSON.stringify(style, null, 2) + '\n');
  console.log('\nwrote ' + path);
} else {
  console.log('\nDry run. Pass --write to produce tiles/style.json.');
}
