// Rasterises app/assets/brand/*.svg into the PNGs app.json points at.
//
//   npm run art
//
// The SVGs are the master art; the PNGs are build output and are overwritten
// every run. See app/assets/brand/README.md for what the mark is and why.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const BRAND = resolve(root, 'app/assets/brand');
const ASSETS = resolve(root, 'app/assets');

/**
 * Every output. `flatten` fills the alpha channel with a colour: the iOS icon
 * must be fully opaque — App Store Connect rejects an icon with transparency —
 * while the launch mark and the Android foreground need their alpha kept.
 */
const OUTPUTS = [
  { from: 'icon.svg', to: 'icon-1024.png', size: 1024, flatten: '#0f1419' },
  { from: 'splash-mark.svg', to: 'splash-mark.png', size: 1024 },
  { from: 'android-foreground.svg', to: 'android-foreground.png', size: 1024 },
  { from: 'favicon.svg', to: 'favicon.png', size: 196 },
];

mkdirSync(ASSETS, { recursive: true });

for (const out of OUTPUTS) {
  const svg = readFileSync(resolve(BRAND, out.from));

  // The SVGs declare width/height in pixels, so resize to the size we want
  // rather than leaning on `density` — density scales the whole raster and
  // silently hands back an image several times larger than asked for.
  let pipe = sharp(svg, { density: 384 }).resize(out.size, out.size, { fit: 'contain' });
  if (out.flatten) pipe = pipe.flatten({ background: out.flatten });

  const buf = await pipe.png({ compressionLevel: 9 }).toBuffer();
  writeFileSync(resolve(ASSETS, out.to), buf);

  const meta = await sharp(buf).metadata();
  const alpha = meta.hasAlpha ? 'alpha' : 'opaque';
  console.log(`${out.to.padEnd(24)} ${meta.width}x${meta.height}  ${alpha}  ${(buf.length / 1024).toFixed(0)} KB`);
}

console.log('\nIcons rebuilt from app/assets/brand/*.svg.');
