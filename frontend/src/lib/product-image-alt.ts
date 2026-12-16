// The name is the only product fact available for a generated alternative.
export function generatedProductImageAlt(productName: string): string {
  const name = productName.replace(/\s+/g, " ").trim();
  if (!name || /,\s*,|,\s*$|\b(?:with|and|supported\s+by)\s*[.!?]?$/i.test(name)) {
    return "Product image";
  }
  return name;
}
