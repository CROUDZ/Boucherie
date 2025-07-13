import type { NextConfig } from "next";

const adminMode = process.env.ADMIN_MODE === "true";

const nextConfig: NextConfig = {
  ...(
    !adminMode && {
      output: "export",
      trailingSlash: true,
      distDir: "out",
      images: {
        unoptimized: true,
      },
    }),

  // Configuration générale
  trailingSlash: true,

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

  // Configuration pour mode admin
  ...(adminMode && {
    // Désactiver l'export statique en mode admin
    output: undefined,
    // Activer les API routes en mode admin
    experimental: {
      serverActions: {
        allowedOrigins: ["localhost:3000", "127.0.0.1:3000"],
      },
    },
  }),
};

export default nextConfig;
