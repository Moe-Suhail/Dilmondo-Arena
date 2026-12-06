import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    // Addresses from the first version of the site.
    return [
      { source: "/standings", destination: "/table", permanent: true },
      { source: "/hall-of-fame", destination: "/honours", permanent: true },
      { source: "/did-you-know", destination: "/table", permanent: true },
      { source: "/members/:id", destination: "/table", permanent: false },
      { source: "/admin/:path*", destination: "/", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
};

export default nextConfig;
