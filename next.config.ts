import type { NextConfig } from "next";

const isAdminMode = process.env.NEXT_PUBLIC_ADMIN_MODE === 'true';

const nextConfig: NextConfig = {
  // Only use static export for production builds
  ...(isAdminMode ? {} : { output: 'export' }),
  trailingSlash: true,
};

export default nextConfig;
