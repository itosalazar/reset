import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  experimental: {
    // The project lives on a FAT32 drive where macOS adds "._" metadata files,
    // which break Turbopack's on-disk dev cache. Keep the dev cache in memory.
    turbopackFileSystemCacheForDev: false,
    turbopackFileSystemCacheForBuild: false,
  },
};

export default nextConfig;
