import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // cacheComponents / partialPrefetching are off: OpenNext on Cloudflare
  // Workers doesn't support Cache Components yet (pages hang → HTTP 500; see
  // opennextjs/opennextjs-cloudflare#1318). The site uses no "use cache" and
  // every page is statically prerendered, so nothing visible changes. Turn
  // both back on once the adapter supports them.
  cacheComponents: false,
  partialPrefetching: false,
  // Images live in Cloudflare R2 (see lib/media.ts) and are resized by
  // Cloudflare at the media domain, not by the Worker (lib/image-loader.ts).
  images: {
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
  },
  // Projects merged into "DadsInTown — Creative & Digital Projects".
  async redirects() {
    return ["dadsintown-properties", "multi-client-agency-work", "motion-video"].map((slug) => ({
      source: `/work/${slug}`,
      destination: "/work/dadsintown",
      permanent: true,
    }));
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
