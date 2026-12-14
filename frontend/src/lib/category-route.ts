import "server-only";
import { cache } from "react";
import { notFound, permanentRedirect } from "next/navigation";
import { getCategoryBySlug } from "@/lib/categories-repository";
import { shopMegaMenu, footerLinks } from "@/lib/site-config";

// Database categories and the existing menu placeholders are both valid,
// even when they contain no products.
export const requirePublicCategory = cache(async (slug: string) => {
  if (slug === "laptops") permanentRedirect("/laptops");

  const dbCategory = await getCategoryBySlug(slug);
  if (dbCategory) {
    return {
      name: dbCategory.name,
      description: dbCategory.description || `Browse our ${dbCategory.name.toLowerCase()} range.`,
      seoTitle: dbCategory.seoTitle,
      seoDescription: dbCategory.seoDescription,
    };
  }

  const href = `/shop/${slug}`;
  for (const group of shopMegaMenu) {
    if (group.href === href) {
      return { name: group.name, description: `Browse our ${group.name.toLowerCase()} range.`, seoTitle: null, seoDescription: null };
    }
    const item = group.items.find((entry) => entry.href === href);
    if (item) {
      return { name: item.name, description: `Browse our ${item.name.toLowerCase()} range.`, seoTitle: null, seoDescription: null };
    }
  }

  const footerItem = footerLinks.products.find((item) => item.href === href);
  if (footerItem) {
    return { name: footerItem.name, description: `Browse our ${footerItem.name.toLowerCase()} range.`, seoTitle: null, seoDescription: null };
  }

  notFound();
});
