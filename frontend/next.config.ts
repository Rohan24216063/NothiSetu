import path from "node:path";

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cache Components / PPR always streams a 200 shell, which hides real 404s on
  // dynamic routes. Plain SSR/SSG keeps HTTP status honest for the demo.
  cacheComponents: false,
  turbopack: {
    // Pin the workspace root so Turbopack never walks up into the home directory.
    root: path.resolve(import.meta.dirname),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
