import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Development origins for hot reload
  ...(process.env.NODE_ENV === 'development' && {
    allowedDevOrigins: ["localhost:3000", "192.168.0.132:3000"],
  }),
};

export default nextConfig;
