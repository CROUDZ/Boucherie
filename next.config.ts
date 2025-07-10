import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  distDir: 'out',
  skipTrailingSlashRedirect: true,
  images: {
    unoptimized: true,
    formats: ['image/webp', 'image/avif'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
  experimental: {
    optimizePackageImports: ['react-icons', 'framer-motion'],
  },
  compress: true,
  poweredByHeader: false,
  eslint: {
    ignoreDuringBuilds: false,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  modularizeImports: {
    'react-icons': {
      transform: 'react-icons/{{matches.[1]}}/{{member}}',
    },
    'framer-motion': {
      transform: 'framer-motion/dist/{{member}}',
    },
  },
  // Configuration spécifique pour l'export statique
  async generateBuildId() {
    return 'static-export';
  },
};

export default nextConfig;
