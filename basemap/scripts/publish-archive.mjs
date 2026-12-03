/**
 * Uploads the PMTiles archive to R2 in parts.
 *
 * `wrangler r2 object put` refuses anything over 300 MiB because it buffers the
 * file in memory, and the archive is 1.6 GB. R2's own multipart API is
 * S3-only, which would mean minting an R2 access key and finding somewhere to
 * keep the secret. The Worker already holds an R2 binding that does multipart
 * natively, so the parts go through /_ingest and the only new credential is one
 * Worker secret that can write this one bucket and nothing else.
 *
 *   node scripts/publish-archive.mjs --file ../tiles/openice.pmtiles --key openice-20261203.pmtiles
 *
 * Needs BASEMAP_HOST and BASEMAP_INGEST_SECRET in the environment. The key must
 * match `ARCHIVE` in wrangler.jsonc, which is dated so a re-cut can be uploaded
 * whole before anything starts reading it.
 */
import { open, stat } from 'node:fs/promises';
import { resolve } from 'node:path';

// R2 wants every part but the last to be the same size, and at least 5 MiB.
// 25 MiB keeps each request well under the Workers request-body limit on either
// plan and makes a retry cheap: 65 parts for a 1.6 GB archive.
const PART = 25 * 1024 * 1024;

// Parts are independent, so they can overlap. Four is enough to saturate a
// home upstream without making the failure mode "which four parts died".
const CONCURRENCY = 4;

const ATTEMPTS = 4;

function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  return i === -1 ? fallback : process.argv[i + 1];
}

const host = (process.env.BASEMAP_HOST ?? '').replace(/\/$/, '');
const secret = process.env.BASEMAP_INGEST_SECRET;
const file = arg('file');
const key = arg('key');

if (!host || !secret) {
  console.error('set BASEMAP_HOST (e.g. https://tiles.fjallout.com) and BASEMAP_INGEST_SECRET');
  process.exit(1);
}
if (!file || !key) {
  console.error('--file <archive> and --key <name.pmtiles> are both required');
  process.exit(1);
}

const path = resolve(file);
const size = (await stat(path)).size;
const parts = Math.ceil(size / PART);
console.log(`${path}\n  ${(size / 1e9).toFixed(3)} GB in ${parts} parts of ${PART / 1048576} MiB -> ${host}/${key}`);

async function ingest(route, { method = 'POST', search = '', body, headers = {} } = {}) {
  const url = `${host}/_ingest/${route}?key=${encodeURIComponent(key)}${search}`;
  const response = await fetch(url, { method, headers: { Authorization: `Bearer ${secret}`, ...headers }, body });
  const text = await response.text();
  if (!response.ok) throw new Error(`${route}: ${response.status} ${text.slice(0, 300)}`);
  return JSON.parse(text);
}

const { uploadId } = await ingest('start');
console.log(`  uploadId ${uploadId}`);

const handle = await open(path, 'r');
const uploaded = new Array(parts);
let completed = 0;

/**
 * Reads the part off disk fresh on every attempt rather than holding 4 × 25 MiB
 * of buffers alive for the duration — and a retry after a half-sent body needs
 * the bytes from the start anyway.
 */
async function sendPart(n) {
  const offset = (n - 1) * PART;
  const length = Math.min(PART, size - offset);
  for (let attempt = 1; ; attempt++) {
    try {
      const buffer = Buffer.allocUnsafe(length);
      const { bytesRead } = await handle.read(buffer, 0, length, offset);
      if (bytesRead !== length) throw new Error(`short read at part ${n}: ${bytesRead} of ${length}`);
      const result = await ingest('part', {
        method: 'PUT',
        search: `&uploadId=${encodeURIComponent(uploadId)}&n=${n}`,
        body: buffer,
        headers: { 'Content-Length': String(length) },
      });
      uploaded[n - 1] = { partNumber: result.partNumber, etag: result.etag };
      console.log(`  part ${String(n).padStart(3)}/${parts}  ${++completed} done`);
      return;
    } catch (error) {
      if (attempt >= ATTEMPTS) throw error;
      const wait = 2 ** attempt * 1000;
      console.log(`  part ${n} failed (${error.message}); retrying in ${wait / 1000}s`);
      await new Promise((r) => setTimeout(r, wait));
    }
  }
}

try {
  let next = 1;
  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, parts) }, async () => {
      for (let n = next++; n <= parts; n = next++) await sendPart(n);
    }),
  );

  // R2 rejects a completion with a gap in it, but checking here means the error
  // names the missing part instead of being an opaque 400 from the API.
  const missing = uploaded.findIndex((p) => !p);
  if (missing !== -1) throw new Error(`part ${missing + 1} never uploaded`);

  const result = await ingest('complete', {
    search: `&uploadId=${encodeURIComponent(uploadId)}`,
    body: JSON.stringify(uploaded),
    headers: { 'Content-Type': 'application/json' },
  });
  if (result.size !== size) throw new Error(`R2 assembled ${result.size} bytes from a ${size} byte file`);
  console.log(`published ${key}: ${result.size} bytes, etag ${result.etag}`);
} catch (error) {
  // An abandoned multipart upload is billed storage that no listing shows, so
  // it gets cleaned up even on the way out of a failure.
  console.error(`\nfailed: ${error.message}\naborting upload ${uploadId}`);
  await ingest('abort', { search: `&uploadId=${encodeURIComponent(uploadId)}` }).catch((e) =>
    console.error(`abort also failed: ${e.message} — abort it by hand or it bills as storage`),
  );
  process.exitCode = 1;
} finally {
  await handle.close();
}
