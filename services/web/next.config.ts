import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@embedpdf/engine", "@embedpdf/engine-runtime"],
  allowedDevOrigins: ["[::1]"],
  // Poll for edits because Docker bind mounts can miss filesystem events.
  watchOptions: {
    pollIntervalMs: 500,
  },
  output: "standalone",

  // Prevent generation of AGENTS.md file
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
};

export default nextConfig;
