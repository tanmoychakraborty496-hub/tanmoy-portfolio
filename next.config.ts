import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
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
