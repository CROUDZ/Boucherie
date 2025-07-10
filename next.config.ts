import type { NextConfig } from "next";
import path from "path";

const isAdminMode = process.env.NEXT_PUBLIC_ADMIN_MODE === 'true';

const nextConfig: NextConfig = {
  // Only use static export for production builds
  ...(isAdminMode ? {} : { output: 'export' }),
  trailingSlash: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  webpack: (config, { isServer }) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      '@': path.resolve(__dirname, 'src'),
    };
    
    // Ensure proper module resolution
    config.resolve.modules = [
      path.resolve(__dirname, 'src'),
      'node_modules'
    ];
    
    return config;
  },
};

export default nextConfig;
