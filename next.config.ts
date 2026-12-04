import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  
  reactCompiler: true,
  outputFileTracingIncludes: {
    "/*": ["./node_modules/sharp/**/*", "./node_modules/@img/sharp-*/**/*"],
  },
  experimental: {
    serverActions: { bodySizeLimit: "2mb" },
  },
   images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "ik.imagekit.io", 
      },
    ],
    unoptimized: true,
  },
  async redirects() {
    return [
      {
        source: "/managed-services",
        destination: "/services/managed-services",
        permanent: true, 
      },
      {
        source: "/2025/12/22/large-hi-tech-customer",
        destination: "/",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
