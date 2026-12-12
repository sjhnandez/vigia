import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // `next dev` would otherwise write AGENTS.md files; CLAUDE.md already covers agents.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
    // app/global-not-found.tsx renders paths that don't start with a locale. The root layout
    // lives under [locale], so a plain app/not-found.tsx would have no root layout of its own.
    globalNotFound: true,
  },
};

export default withNextIntl(nextConfig);
