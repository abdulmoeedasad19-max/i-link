import "server-only";
import { cache } from "react";
import { notFound, permanentRedirect } from "next/navigation";
import { getProductBySlug, getProductRedirect } from "@/lib/products-repository";

// Called by the segment layout before its loading boundary can stream.
// Reuse the same result in metadata and the page during a render.
export const requirePublicProduct = cache(async (slug: string) => {
  const product = await getProductBySlug(slug);
  if (product) return product;

  const redirectSlug = await getProductRedirect(slug);
  if (redirectSlug) permanentRedirect(`/product/${redirectSlug}`);
  notFound();
});
