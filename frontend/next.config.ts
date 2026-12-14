import type { NextConfig } from "next";
import { isStaging } from "./src/lib/site-environment";

const nextConfig: NextConfig = {
  async headers() {
    return isStaging
      ? [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }]
      : [];
  },
  async redirects() {
    return [
      // WordPress paths with an equivalent public route in the current app.
      // Absolute destinations also normalize the host in the same redirect.
      ...[
        ["/product-category/laptops", "/laptops"],
        ["/product-category/mouse", "/shop/mouse"],
        ["/product-category/pc-casing", "/shop/cases"],
        ["/product-category/keyboard", "/shop/keyboards"],
        ["/product-category/headphones", "/shop/headsets"],
        ["/product-tag/pc-casing", "/shop/cases"],
        ["/product-tag/business-laptop", "/laptops/business"],
        ["/brand/dell", "/brands/dell"],
        ["/my-account", "/account"],
        ["/my-account/lost-password", "/forgot-password"],
      ].map(([source, destination]) => ({
        source,
        destination: `https://ilink.com.pk${destination}`,
        permanent: true,
      })),
      {
        source: "/:path*",
        has: [{ type: "host", value: "www\\.ilink\\.com\\.pk" }],
        destination: "https://ilink.com.pk/:path*",
        permanent: true,
      },
    ];
  },
  images: {
    qualities: [75, 90, 100],
    unoptimized: true,
  },
  experimental: {
    cpus: 1,
    workerThreads: false,
    serverActions: {
      bodySizeLimit: "6mb",
    },
  },
};

export default nextConfig;
