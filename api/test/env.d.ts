import type { D1Migration } from '@cloudflare/vitest-plugin';

// `env` in a test is typed `Cloudflare.Env`, so this is where a test-only
// binding has to be declared -- augmenting the plugin's `ProvidedEnv` does
// nothing in this version, which is a quiet way to spend an afternoon.
//
// Optional on purpose: the migrations are injected by vitest.config.ts and are
// genuinely absent in production, so the type should say so rather than claim
// the deployed Worker has a binding it does not.
declare global {
  namespace Cloudflare {
    interface Env {
      TEST_MIGRATIONS?: D1Migration[];
    }
  }
}
