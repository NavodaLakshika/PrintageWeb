import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Standalone output makes Docker images tiny and works cleanly with server.js
  output: process.env.DOCKER_BUILD === "true" ? "standalone" : undefined,
  images: {
    unoptimized: true, // Ensures smooth image serving on shared cPanel without native sharp issues
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
};

export default nextConfig;

