// Record a review verdict: these staged photos are not photographs of the rink.
//
// Takes the numbers from the contact sheets, writes them to
// data/_photo-rejected.json, and then photo-prepare.mjs will pick each rink's
// next-best candidate instead of staging the same wrong one again.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const REJECTED = 'data/_photo-rejected.json';
const CANDIDATES = 'data/_photo-candidates.json';

/** Every file the search ever found for one rink. */
function candidateTitles(rinkId) {
  if (!existsSync(CANDIDATES)) return [];
  return JSON.parse(readFileSync(CANDIDATES, 'utf8'))
    .filter((c) => c.rink_id === rinkId)
    .map((c) => c.title);
}

async function main() {
  const args = process.argv.slice(2);
  const numbers = (args[0] ?? '').split(',').filter(Boolean).map(Number);

  /**
   * Reject every remaining candidate for that rink, not just the staged one.
   *
   * Seattle's Occidental Square has seven candidates and all seven are the
   * same ice-block sculpture photographed from different sides. Rejecting them
   * one contact sheet at a time is seven rounds to reach the same answer:
   * Commons has no photograph of that rink.
   */
  const all = args.includes('--all');
  const why = args.find((a, i) => i > 0 && !a.startsWith('--')) ?? 'not a photograph of this rink';
  if (numbers.length === 0) {
    console.error('usage: node scripts/photo-reject.mjs 1,4,11 ["reason"]');
    process.exit(1);
  }

  const staged = JSON.parse(readFileSync('data/_photo-staged.json', 'utf8'));
  const existing = existsSync(REJECTED) ? JSON.parse(readFileSync(REJECTED, 'utf8')) : [];
  const seen = new Set(existing.map((r) => `${r.rink_id}|${r.title}`));

  let added = 0;
  for (const n of numbers) {
    const entry = staged[n - 1];
    if (!entry) {
      console.error(`no staged photo numbered ${n}`);
      continue;
    }
    const titles = all ? candidateTitles(entry.rink_id) : [entry.title];
    for (const title of titles) {
      const key = `${entry.rink_id}|${title}`;
      if (seen.has(key)) continue;
      existing.push({ rink_id: entry.rink_id, title, why, at: new Date().toISOString().slice(0, 10) });
      seen.add(key);
      added += 1;
      console.log(`rejected ${entry.rink_id} — ${title.replace('File:', '')}`);
    }
  }

  writeFileSync(REJECTED, `${JSON.stringify(existing, null, 2)}` + String.fromCharCode(10));
  console.log(`\n${added} added; ${existing.length} rejected in all`);
  console.log('next: npm run photos:prepare — it will take each rink’s next candidate');
}

// process.argv[1] is undefined when this module is imported by `node -e`,
// and pathToFileURL throws on undefined rather than returning nothing.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
