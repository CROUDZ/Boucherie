import type { NextConfig } from "next";

const forceStaticExport = process.env.FORCE_STATIC_EXPORT === "true";
const isAdminMode = process.env.NEXT_PUBLIC_ADMIN_MODE === "true";

const nextConfig: NextConfig = {
  // N'activer l'export statique que si ce n'est pas en mode admin
  ...(forceStaticExport && !isAdminMode && {
    output: "export",
    trailingSlash: true,
    images: {
      unoptimized: true,
    },
    // Exclure les routes API lors de l'export statique
    exportPathMap: async function () {
      const paths = {
        '/': { page: '/' },
      };
      
      return paths;
    },
  }),

  trailingSlash: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  cleanDistDir: true,
};

export default nextConfig;
