// Remove only a terminal, delimiter-separated site-brand suffix. A product
// whose name begins with i.Link is an identity, not a redundant suffix.
export function titleForTemplate(value: string): string {
  const title = value.trim();
  let result = title;
  while (true) {
    const stripped = result.replace(/\s+(?:\||[-–—])\s*i\.link(?:\s+systems(?:\s*&\s*solutions)?)?\s*$/i, "").trim();
    if (!stripped || stripped === result) return result;
    result = stripped;
  }
}

function chosen(value: string | null | undefined): string | undefined {
  return value?.trim() || undefined;
}

export function productMetadataCopy(product: { name: string; description?: string | null; seoTitle?: string | null; seoDescription?: string | null }) {
  const name = product.name.trim();
  const source = (chosen(product.description) || name).replace(/\s+/g, " ");
  const fallback = name && !source.toLowerCase().includes(name.toLowerCase()) ? `${name} — ${source}` : source;
  const excerpt = fallback.length <= 160 ? fallback : fallback.slice(0, 160).replace(/\s+\S*$/, "").replace(/[.,;:!?-]+$/, "");
  const description = chosen(product.seoDescription) || excerpt || name;
  return { title: titleForTemplate(chosen(product.seoTitle) || name), description };
}

export function categoryMetadataCopy(category: { name: string; description?: string | null; seoTitle?: string | null; seoDescription?: string | null }) {
  const name = category.name.trim();
  const description = chosen(category.description);
  const generic = description?.toLowerCase() === `browse our ${name.toLowerCase()} range.`;
  return { title: titleForTemplate(chosen(category.seoTitle) || name), description: chosen(category.seoDescription) || (!generic && description) || `Explore ${name} at i.Link Systems & Solutions.` };
}

export function brandMetadataCopy(brand: { name: string; description?: string | null; seoTitle?: string | null; seoDescription?: string | null }) {
  const name = brand.name.trim();
  return { title: titleForTemplate(chosen(brand.seoTitle) || `${name} Products in Pakistan`), description: chosen(brand.seoDescription) || chosen(brand.description) || `Explore ${name} products at i.Link Systems & Solutions.` };
}
