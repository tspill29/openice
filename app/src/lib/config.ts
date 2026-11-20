// Build-time configuration. Everything here is public — nothing secret ships in
// an app bundle, so there are no keys in this file and there never will be.

export const config = {
  /**
   * The Worker. workers.dev until rinks.fjallout.com has a DNS record, and both
   * keep working after that, so a shipped build never breaks on a DNS change.
   */
  apiBase: process.env.EXPO_PUBLIC_API_BASE ?? 'https://openice-api.tspill29.workers.dev',

  /** Pages we link out to: the dataset, the privacy note, the contribution guide. */
  datasetUrl: 'https://github.com/fjallout/openice/tree/main/data',
  contributeUrl: 'https://github.com/fjallout/openice/blob/main/data/CONTRIBUTING.md',

  /**
   * Published contact for content complaints. App Review guideline 1.2 requires a
   * working address for any app carrying user content, and Review does check it.
   *
   * TODO before the first submission: create this mailbox. Shipping an address
   * that bounces is a rejection.
   */
  contactEmail: 'openice@fjallout.com',

  /** Open-Meteo needs no key and asks for no identity. */
  weatherBase: 'https://api.open-meteo.com/v1/forecast',

  /** How long a cached API response stays good before we ask again. */
  staleAfterMs: 5 * 60 * 1000,

  /** Network calls give up rather than hang on a bad connection at a cold rink. */
  timeoutMs: 8000,
} as const;

export type AppConfig = typeof config;
