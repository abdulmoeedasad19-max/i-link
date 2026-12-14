import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";
import { isStaging } from "@/lib/site-environment";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Cart, search and quotation remain crawlable so crawlers can see
      // their noindex metadata. Wishlist retains its existing restriction.
      disallow: ["/wishlist"],
    },
    ...(isStaging ? {} : { sitemap: `${siteConfig.url}/sitemap.xml` }),
  };
}

export const dynamic = 'force-static';
