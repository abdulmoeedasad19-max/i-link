// A summary is valid only when the caller supplies the entire filtered set.
// Availability means stock > 0; price range uses only in-stock products
// with finite positive prices. Unknown inventory facts are never inferred.
export type CatalogueRow = {
  status: string;
  stock: number;
  price: number;
  brand: { name: string; slug: string } | null;
  category: { name: string; slug: string } | null;
};

export function summarizeCatalogue(rows: readonly CatalogueRow[]) {
  const brands = new Map<string, string>();
  const categories = new Map<string, string>();
  let activeListings = 0;
  let inStockListings = 0;
  let minPrice: number | null = null;
  let maxPrice: number | null = null;
  for (const row of rows) {
    if (row.status !== "ACTIVE") continue;
    activeListings++;
    if (row.brand?.slug && row.brand.name.trim()) brands.set(row.brand.slug, row.brand.name);
    if (row.category?.slug && row.category.name.trim()) categories.set(row.category.slug, row.category.name);
    if (!Number.isFinite(row.stock) || row.stock <= 0) continue;
    inStockListings++;
    if (!Number.isFinite(row.price) || row.price <= 0) continue;
    minPrice = minPrice === null ? row.price : Math.min(minPrice, row.price);
    maxPrice = maxPrice === null ? row.price : Math.max(maxPrice, row.price);
  }
  const entries = (items: Map<string, string>) => Array.from(items, ([slug, name]) => ({ slug, name }))
    .sort((a, b) => a.name.localeCompare(b.name) || a.slug.localeCompare(b.slug));
  return { activeListings, inStockListings, brands: entries(brands), categories: entries(categories), priceRange: minPrice === null || maxPrice === null ? null : { min: minPrice, max: maxPrice } };
}

export function brandDisplayDescription(brand: { name: string; description?: string | null }) {
  return brand.description?.trim() || `Explore ${brand.name} products at i.Link Systems & Solutions.`;
}

// Preserve explicit SEO and editorial descriptions in the existing order.
export function brandCollectionDescription(brand: { name: string; description?: string | null; seoDescription?: string | null }) {
  return brand.seoDescription || brand.description || brandDisplayDescription(brand);
}

// Listing totals come from the existing complete filtered count, not page rows.
export function activeListingSummary(total: number): string | null {
  if (!Number.isSafeInteger(total) || total < 0) return null;
  return `${total} active listing${total === 1 ? "" : "s"}. Availability varies by product.`;
}
