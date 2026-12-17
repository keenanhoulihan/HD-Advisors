import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // The old "coming soon" page, now that the Spanish site exists.
  redirects: async () => [{ source: "/espanol", destination: "/es", permanent: true }],
  partialPrefetching: true,
  // Images Kate uploads in Tina are served from Tina's CDN while she previews.
  images: {
    remotePatterns: [{ protocol: "https", hostname: "assets.tina.io" }],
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
