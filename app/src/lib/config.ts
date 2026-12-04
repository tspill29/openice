// Build-time configuration. Everything here is public — nothing secret ships in
// an app bundle, so there are no keys in this file and there never will be.

export const config = {
  /**
   * The Worker, live on its custom domain since 2026-11-20. The workers.dev URL
   * (https://openice-api.tspill29.workers.dev) still answers and is the fallback
   * worth pointing a build at if the DNS record ever goes away.
   */
  apiBase: process.env.EXPO_PUBLIC_API_BASE ?? 'https://rinks.fjallout.com',

  /**
   * Where a shared rink link points: the share pages the API Worker serves at
   * /r/<id>, and the universal link that opens the app on that rink.
   *
   * Deliberately NOT `apiBase`, which an EXPO_PUBLIC_API_BASE can repoint at a
   * laptop or at workers.dev. This host is also the one compiled into
   * ios.associatedDomains in app.json, and an entitlement cannot be overridden
   * at runtime -- so a build whose apiBase was redirected would hand out links
   * that open nothing. Change this and that entitlement together, or sharing
   * silently stops opening the app.
   */
  shareBase: 'https://rinks.fjallout.com',

  /**
   * Pages we link out to: the dataset and the contribution guide.
   *
   * These point at a real repository as of 2026-12-01. They used to point at
   * github.com/fjallout/openice, which never existed -- there was no such org
   * and this repo had no remote at all. Three 404s compiled into the binary,
   * one of them the contributor terms below, which a skater is shown as the
   * terms they are granting CC BY under.
   *
   * So: these are load-bearing, not decoration. A CC BY dataset nobody can
   * reach is not open data whatever its LICENSE says. Check them against a
   * real request before a submission, not just against a regex.
   */
  datasetUrl: 'https://github.com/tspill29/openice/tree/main/data',
  contributeUrl: 'https://github.com/tspill29/openice/blob/main/data/CONTRIBUTING.md',

  /**
   * Published contact for content complaints. App Review guideline 1.2 requires a
   * working address for any app carrying user content, and Review does check it.
   *
   * Live since 2026-11-20: a Zoho alias on the trey@fjallout.com mailbox, so mail
   * to it lands in an inbox somebody reads. Do not change this to an address that
   * only forwards somewhere unattended — a bounce here is a rejection.
   */
  contactEmail: 'openice@fjallout.com',

  /**
   * The contributor terms a submission is made under. The Worker refuses any
   * submission that does not carry a version, because an unlicensed
   * contribution is one we could never publish. Bump only together with
   * data/CONTRIBUTOR-TERMS.md and TERMS_VERSION in the Worker.
   */
  contributorTermsVersion: '1',
  contributorTermsUrl: 'https://github.com/tspill29/openice/blob/main/data/CONTRIBUTOR-TERMS.md',

  /** Open-Meteo needs no key and asks for no identity. */
  weatherBase: 'https://api.open-meteo.com/v1/forecast',

  /**
   * The basemap style, served by our own tile Worker — see basemap/README.md.
   *
   * Live on its custom domain since 2026-12-03. This is a MapLibre style
   * document that points back at the same host for tiles, glyphs and sprites,
   * so this one URL is the whole map: there is no key and no third-party
   * request. The tileset is OpenStreetMap under ODbL and the map carries the
   * attribution for it.
   *
   * Changing this to anything that is not serving our own archive will also
   * break the offline downloader, which walks the tile URLs this style names.
   */
  basemapStyle: 'https://tiles.fjallout.com/style.json',

  /** How long a cached API response stays good before we ask again. */
  staleAfterMs: 5 * 60 * 1000,

  /** Network calls give up rather than hang on a bad connection at a cold rink. */
  timeoutMs: 8000,

  /**
   * The dataset download gets its own, longer budget. 8 seconds is right for a
   * handful of condition reports and wrong for a whole directory.
   *
   * Measured off production: 80 KB gzipped today against 552 KB plain, so the
   * wire cost is much smaller than the file suggests. It is the size the
   * builder is heading for that this budget is really for — about 2.9 MB
   * gzipped at 20,000 rinks, on whatever signal a cold rink has.
   */
  snapshotTimeoutMs: 30 * 1000,

  /**
   * How often the phone asks whether the directory has moved on.
   *
   * The dataset changes a few times a day at most, and production only moves
   * when somebody runs `npm run release`, so this is about battery rather than
   * freshness. The check itself is a conditional request the Worker answers 304
   * without touching R2, so the usual cost is a few hundred bytes.
   */
  datasetMaxAgeMs: 6 * 60 * 60 * 1000,
} as const;

export type AppConfig = typeof config;
