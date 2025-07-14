import type { NextConfig } from "next";

const adminMode = process.env.NEXT_PUBLIC_ADMIN_MODE === "true";

const nextConfig: NextConfig = {
  output: !adminMode ? "export" : undefined,
  distDir: "out",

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

  swcMinify: true,

  // Limiter le nombre de threads
  experimental: {
    workerThreads: false,
    cpus: 1,
  },

  // Désactiver la génération de source maps en production
  productionBrowserSourceMaps: false,

  // Optimisation du cache et du build
  cleanDistDir: true,
  cacheHandler: undefined,
  cacheMaxMemorySize: 0,

    optimizeFonts: false,
    
    // Configuration Webpack supplémentaire
    webpack: (config) => {
      config.plugins = config.plugins.filter(
        (plugin:any) => plugin.constructor.name !== 'ForkTsCheckerWebpackPlugin'
      );
      return config;
    }
};

export default nextConfig;
