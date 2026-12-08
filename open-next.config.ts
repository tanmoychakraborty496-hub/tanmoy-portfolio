import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// Every page is prerendered at build time and nothing revalidates, so the
// read-only Workers Static Assets cache is enough (no R2/KV/D1 needed).
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
});
