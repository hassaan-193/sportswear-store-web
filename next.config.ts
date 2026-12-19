import type { NextConfig } from "next";

// Browser calls to /api/* are proxied to Laravel, so no CORS setup is needed.
const API_ORIGIN = process.env.API_ORIGIN ?? "http://127.0.0.1:8765";

const nextConfig: NextConfig = {
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API_ORIGIN}/api/:path*` }];
  },
};

export default nextConfig;
