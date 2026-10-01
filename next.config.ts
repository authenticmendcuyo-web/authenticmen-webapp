import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The nugget card and birthday flyer routes read their fonts and images from disk at runtime.
  outputFileTracingIncludes: {
    '/api/nuggets/[id]/card': ['./lib/nuggets/assets/**'],
    '/api/members/[id]/birthday-flyer': ['./lib/nuggets/assets/**'],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "6mb",
    },
  },
  images: {
    // Next 16 only optimises local images that match these. The first keeps
    // every existing /public image working; the second is the nugget cards.
    localPatterns: [
      { pathname: '/**', search: '' },
      { pathname: '/api/nuggets/*/card', search: '' },
    ],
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
