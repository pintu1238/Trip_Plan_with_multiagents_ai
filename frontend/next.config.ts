import type { NextConfig } from "next";

const apiUrl = process.env.API_URL ?? "http://127.0.0.1:8000";

const nextConfig: NextConfig = {
  output: "standalone",
  experimental: {
    optimizePackageImports: ["react-markdown"],
  },
  async rewrites() {
    return [
      {
        source: "/api/travel",
        destination: `${apiUrl}/api/travel`,
      },
      {
        source: "/api/health/live",
        destination: `${apiUrl}/health/live`,
      },
      {
        source: "/api/health",
        destination: `${apiUrl}/health`,
      },
      {
        source: "/api/auth/:path*",
        destination: `${apiUrl}/api/auth/:path*`,
      },
      {
        source: "/api/trips",
        destination: `${apiUrl}/api/trips`,
      },
      {
        source: "/api/trips/:path*",
        destination: `${apiUrl}/api/trips/:path*`,
      },
      {
        source: "/api/usage",
        destination: `${apiUrl}/api/usage`,
      },
      {
        source: "/api/about",
        destination: `${apiUrl}/api/about`,
      },
      {
        source: "/api/contact",
        destination: `${apiUrl}/api/contact`,
      },
    ];
  },
};

export default nextConfig;