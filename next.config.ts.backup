import type { NextConfig } from "next";

const forceStaticExport = process.env.FORCE_STATIC_EXPORT === "true";

const nextConfig: NextConfig = {
  ...(forceStaticExport && {
    output: "export",
    trailingSlash: true,
    images: {
      unoptimized: true,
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
