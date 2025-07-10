import type { NextConfig } from "next";

const isAdminMode = process.env.NEXT_PUBLIC_ADMIN_MODE === 'true';
const isNetlify = process.env.NETLIFY === 'true';

const nextConfig: NextConfig = {
  // Only use static export for local production builds, not on Netlify
  ...(isAdminMode || isNetlify ? {} : { output: 'export' }),
  trailingSlash: true,
};

export default nextConfig;
