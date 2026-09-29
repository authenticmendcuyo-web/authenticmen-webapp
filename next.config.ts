import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The nugget card route reads its fonts and images from disk at runtime.
  outputFileTracingIncludes: {
    '/api/nuggets/[id]/card': ['./lib/nuggets/assets/**'],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "6mb",
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "gsiemesqcwrwjrprczlz.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;
