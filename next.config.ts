import type { NextConfig } from "next";

/**
 * Redirects and the proxy to squintreview.app live in vercel.json, not here: Vercel runs them
 * before this app sees a request, and test/routing.test.ts checks them with Vercel's own router.
 */
const config: NextConfig = {
  // Linting runs through the flat config (`pnpm lint`).
  eslint: { ignoreDuringBuilds: true },
  poweredByHeader: false,
};

export default config;
