import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Keep hero and product imagery crisp after Next.js image optimization. */
  images: {
    qualities: [75, 90, 100],
  },
  experimental: {
    agentUpgrade: "security",
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        condition: { not: { path: "*.module.css" } },
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
