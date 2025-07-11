import type { NextConfig } from "next";
import path from "path";

const isAdminMode = process.env.NEXT_PUBLIC_ADMIN_MODE === "true";
const isNetlify = process.env.NETLIFY === "true";
const forceStaticExport = process.env.FORCE_STATIC_EXPORT === "true";

const nextConfig: NextConfig = {
  // Only use static export when explicitly requested
  ...(forceStaticExport
    ? {
        output: "export",
        trailingSlash: true,
        images: {
          unoptimized: true,
        },
      }
    : {}),
  trailingSlash: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  // Ensure clean build
  cleanDistDir: true,
  webpack: (config, { isServer }) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      "@": path.resolve(__dirname, "src"),
    };

    // Ensure proper module resolution
    config.resolve.modules = [path.resolve(__dirname, "src"), "node_modules"];

    // Optimize chunks to avoid module resolution issues
    if (!isServer) {
      config.optimization = {
        ...config.optimization,
        splitChunks: {
          ...config.optimization.splitChunks,
          cacheGroups: {
            ...config.optimization.splitChunks?.cacheGroups,
            vendor: {
              test: /[\\/]node_modules[\\/]/,
              name: "vendors",
              priority: 10,
              chunks: "all",
            },
          },
        },
      };
    }

    return config;
  },
};

export default nextConfig;
