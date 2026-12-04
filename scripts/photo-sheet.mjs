// Contact sheets, so every photo gets looked at before it ships.
//
// commit 143ab83 set the standard: "Every one was looked at before it was
// kept", and two candidates were dropped for being the pond in summer and for
// showing nothing recognisable. That judgement cannot be made from a filename,
// a licence or a distance in metres, and at ninety-odd photos it cannot be
// made one browser tab at a time either.
//
// So: numbered thumbnails composited into a few grid images. Each cell is
// labelled with its number, and the numbers match data/_photo-staged.json, so
// a verdict is a list of numbers to drop.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';

const OUT = 'photos/sheets';

const CELL_W = 320;
const CELL_H = 240;
const LABEL_H = 34;
const COLS = 5;
const ROWS = 5;
const PER_SHEET = COLS * ROWS;

const BG = { r: 15, g: 20, b: 25, alpha: 1 };

function escapeXml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** One cell: the photo, with its number and the rink's name under it. */
async function cell(entry, number) {
  const photo = await sharp(entry.path)
    .resize({ width: CELL_W, height: CELL_H, fit: 'cover' })
    .toBuffer();

  const name = entry.rink_name.length > 34 ? `${entry.rink_name.slice(0, 33)}…` : entry.rink_name;
  const label = Buffer.from(
    `<svg width="${CELL_W}" height="${LABEL_H}" xmlns="http://www.w3.org/2000/svg">
       <rect width="${CELL_W}" height="${LABEL_H}" fill="#0f1419"/>
       <text x="6" y="14" font-family="sans-serif" font-size="13" font-weight="bold" fill="#f7fafc">${number}</text>
       <text x="26" y="14" font-family="sans-serif" font-size="12" fill="#dde7ed">${escapeXml(name)}</text>
       <text x="26" y="28" font-family="sans-serif" font-size="11" fill="#8fa1ad">${escapeXml(entry.rink_where)}</text>
     </svg>`,
  );

  return sharp({
    create: { width: CELL_W, height: CELL_H + LABEL_H, channels: 4, background: BG },
  })
    .composite([
      { input: photo, top: 0, left: 0 },
      { input: label, top: CELL_H, left: 0 },
    ])
    .png()
    .toBuffer();
}

async function main() {
  const staged = JSON.parse(readFileSync('data/_photo-staged.json', 'utf8'));
  mkdirSync(OUT, { recursive: true });

  const sheets = [];
  for (let start = 0; start < staged.length; start += PER_SHEET) {
    const batch = staged.slice(start, start + PER_SHEET);
    const cells = await Promise.all(batch.map((entry, i) => cell(entry, start + i + 1)));

    const width = CELL_W * COLS;
    const height = (CELL_H + LABEL_H) * Math.ceil(batch.length / COLS);
    const path = join(OUT, `sheet-${String(sheets.length + 1).padStart(2, '0')}.png`);

    await sharp({ create: { width, height, channels: 4, background: BG } })
      .composite(
        cells.map((input, i) => ({
          input,
          left: (i % COLS) * CELL_W,
          top: Math.floor(i / COLS) * (CELL_H + LABEL_H),
        })),
      )
      .png()
      .toFile(path);

    sheets.push({ path, from: start + 1, to: start + batch.length });
    console.log(`${path}  photos ${start + 1}-${start + batch.length}`);
  }

  writeFileSync('data/_photo-sheets.json', `${JSON.stringify(sheets, null, 2)}\n`);
  console.log(`\n${sheets.length} sheet${sheets.length === 1 ? '' : 's'} for ${staged.length} photos`);
}

// process.argv[1] is undefined when this module is imported by `node -e`,
// and pathToFileURL throws on undefined rather than returning nothing.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
