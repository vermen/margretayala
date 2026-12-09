import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  logging: {
    incomingRequests: { ignore: [/^\/c(?:\/|$)/] },
    serverFunctions: false,
  },
  async redirects() {
    return [{ source: "/operacion/clientas/:path*", destination: "/operacion/clientes/:path*", permanent: true }];
  },
  async headers() {
    return [{
      source: "/c/:token",
      headers: [
        { key: "Referrer-Policy", value: "no-referrer" },
        { key: "X-Robots-Tag", value: "noindex, nofollow" },
      ],
    }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
