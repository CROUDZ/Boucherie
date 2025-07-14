import type { NextConfig } from "next";

const adminMode = process.env.NEXT_PUBLIC_ADMIN_MODE === "true";

const nextConfig: NextConfig = {

      output: !adminMode ? "export" : undefined,
      distDir: 'out',


    trailingSlash: true,
    images: {
      unoptimized: true,
    },

  // Build configuration
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },

  // Optimisation du cache et du build
  cleanDistDir: true,
  cacheHandler: undefined,
  cacheMaxMemorySize: 0,

};

export default nextConfig;
