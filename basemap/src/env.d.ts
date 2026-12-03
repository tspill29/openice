/**
 * Secrets, which wrangler.jsonc cannot declare and `wrangler types` therefore
 * cannot generate. Set with:
 *
 *     npx wrangler secret put INGEST_SECRET
 *
 * It authorises nothing but writing the basemap bucket through /_ingest, and
 * exists only because the archive is too big for `wrangler r2 object put`.
 */
interface Env {
  INGEST_SECRET?: string;
}
