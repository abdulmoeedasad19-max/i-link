import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";
import { isStaging } from "@/lib/site-environment";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Cart, search and quotation remain crawlable so crawlers can see
        // their noindex metadata. Wishlist retains its existing restriction.
        disallow: ["/wishlist"],
      },
      // Explicitly preserve the owner's Google-Extended exception and the
      // wildcard path restriction if broader training controls are added later.
      { userAgent: "Google-Extended", allow: "/", disallow: ["/wishlist"] },
      // Independent model-training controls; search and user fetchers keep
      // the existing wildcard policy. These groups disallow every path.
      { userAgent: ["GPTBot", "ClaudeBot"], disallow: "/" },
    ],
    ...(isStaging ? {} : { sitemap: `${siteConfig.url}/sitemap.xml` }),
  };
}

export const dynamic = 'force-static';
