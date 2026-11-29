import type { NextConfig } from "next";

/** Blog images live in the admin's R2 bucket; next/image only optimises hosts listed here. */
const mediaHost = (() => {
  try {
    return process.env.BLOG_MEDIA_URL ? new URL(process.env.BLOG_MEDIA_URL).hostname : null;
  } catch {
    return null;
  }
})();

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // The chat route reads this at runtime (not via import), so make sure deploys bundle it.
  outputFileTracingIncludes: {
    "/api/chat": ["./content/about-me.txt"],
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.r2.dev" },
      ...(mediaHost ? [{ protocol: "https" as const, hostname: mediaHost }] : []),
    ],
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
