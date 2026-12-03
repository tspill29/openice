// Writes the GeoJSON region that the basemap extract is cut to: one box around
// every rink, not a box around North America.
//
// The difference is not small. A continental box from -152,37 to -52,65 is
// 12.8 million tiles at z0-14. Boxes around the 1,901 rinks are 309,537 — forty
// times less, because almost all of that rectangle is ocean, tundra and places
// nobody is going skating. Snapping the boxes to a grid first makes the file
// tidier and the extract bigger, so it does not: polygons are free, tiles are
// not.
//
//   node scripts/tile-region.mjs            print the numbers
//   node scripts/tile-region.mjs --write    write tiles/region.geojson
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dir = resolve(root, 'data/rinks');

// Degrees either side of a rink. At 45 degrees north this is about 28 km north
// to south and 20 km east to west: enough that the roads you drive in on are
// on the map, not just the car park.
const R = 0.25;
const MAX_ZOOM = 14;

const rinks = readdirSync(dir)
  .filter((f) => f.endsWith('.json') && !f.startsWith('_'))
  .flatMap((f) => JSON.parse(readFileSync(resolve(dir, f), 'utf8')).rinks);

const box = (lon, lat) => [
  [
    [lon - R, lat - R],
    [lon + R, lat - R],
    [lon + R, lat + R],
    [lon - R, lat + R],
    [lon - R, lat - R],
  ],
];

const region = {
  type: 'Feature',
  properties: {
    name: 'Open Ice basemap extract',
    rinks: rinks.length,
    radius_deg: R,
    max_zoom: MAX_ZOOM,
    generated: new Date().toISOString(),
  },
  geometry: {
    type: 'MultiPolygon',
    coordinates: rinks.map((r) => box(r.lon, r.lat)),
  },
};

// Web-mercator tile maths, so the count here is the count the extract produces.
const lon2x = (lon, z) => Math.floor(((lon + 180) / 360) * 2 ** z);
const lat2y = (lat, z) => {
  const r = (lat * Math.PI) / 180;
  return Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * 2 ** z);
};

let total = 0;
const perZoom = [];
for (let z = 0; z <= MAX_ZOOM; z += 1) {
  const seen = new Set();
  for (const r of rinks) {
    const x0 = lon2x(r.lon - R, z);
    const x1 = lon2x(r.lon + R, z);
    const y0 = lat2y(r.lat + R, z);
    const y1 = lat2y(r.lat - R, z);
    for (let x = x0; x <= x1; x += 1) for (let y = y0; y <= y1; y += 1) seen.add(`${x}/${y}`);
  }
  perZoom.push([z, seen.size]);
  total += seen.size;
}

const lats = rinks.map((r) => r.lat);
const lons = rinks.map((r) => r.lon);
console.log(`rinks        ${rinks.length}`);
console.log(
  `extent       ${Math.min(...lons).toFixed(3)}, ${Math.min(...lats).toFixed(3)} to ` +
    `${Math.max(...lons).toFixed(3)}, ${Math.max(...lats).toFixed(3)}`,
);
console.log(`radius       +-${R} deg`);
console.log(`tiles z0-${MAX_ZOOM}  ${total.toLocaleString()}`);
console.log('');
for (const [z, n] of perZoom) if (n > 1) console.log(`  z${String(z).padStart(2)}  ${n.toLocaleString()}`);
console.log('');
// Vector tiles in populated areas run a few kilobytes; ocean and farmland are
// nearly empty. A range beats a single number nobody should trust.
console.log(`rough size   ${((total * 4) / 1e3).toFixed(0)}-${((total * 12) / 1e3).toFixed(0)} MB at 4-12 KB a tile`);

if (process.argv.includes('--write')) {
  mkdirSync(resolve(root, 'tiles'), { recursive: true });
  const path = resolve(root, 'tiles/region.geojson');
  writeFileSync(path, JSON.stringify(region) + '\n');
  console.log(`\nwrote ${path}`);
} else {
  console.log('Dry run. Pass --write to produce tiles/region.geojson.');
}
