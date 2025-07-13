import type { NextConfig } from "next";

const forceStaticExport = process.env.FORCE_STATIC_EXPORT === "true";
const isAdminMode = process.env.NEXT_PUBLIC_ADMIN_MODE === "true";

const nextConfig: NextConfig = {
  // Configuration d'export statique pour Next.js 15
  ...(forceStaticExport &&
    !isAdminMode && {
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
  ...(isAdminMode && {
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
