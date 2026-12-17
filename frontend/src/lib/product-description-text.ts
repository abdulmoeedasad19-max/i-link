import DOMPurify from "isomorphic-dompurify";

// Parse as sanitized DOM, then separate block elements without breaking inline text.
export function productDescriptionContent(input: string): { html: string; text: string } {
  const root = DOMPurify.sanitize(input, { RETURN_DOM: true });
  const blocks = new Set(["P", "DIV", "LI", "UL", "OL", "BR", "HR", "H1", "H2", "H3", "H4", "H5", "H6", "TABLE", "TR", "TD", "TH", "SECTION", "ARTICLE", "BLOCKQUOTE"]);
  function collect(node: Node): string {
    if (node.nodeType === 3) return node.textContent || "";
    const name = node.nodeName.toUpperCase();
    if (["STYLE", "SCRIPT", "TEMPLATE", "NOSCRIPT"].includes(name)) return "";
    const text = Array.from(node.childNodes, collect).join("");
    return blocks.has(name) ? ` ${text} ` : text;
  }
  return { html: (root as HTMLElement).innerHTML, text: collect(root).replace(/\s+/g, " ").trim() };
}

export function productDescriptionText(input: string): string {
  return productDescriptionContent(input).text;
}

// Preserve the six owner-review listings exactly until their identities and
// existing SEO fields are verified; do not infer differences from their names.
const ownerReviewSlugs = new Set([
  "hp-elitebook-840g6-ci7-8th-gen-8gb-ram-256gb-ssd-14-led",
  "hp-elitebook-840g6-ci7-8th-gen-8gb-ram-256gb-ssd-14-led-2",
  "hp-elitebook-840g7-ci5-10th-gen-16gb-ram-256gb-ssd-14-led",
  "hp-elitebook-840-g7-ci5-10th-gen-16gb-ram-256gb-ssd-14-led",
  "hp-probook-650g8-ci5-11th-gen-16gb-ram-512gb-ssd-15-6-led-fhd",
  "hp-probook-650g8-ci5-11th-gen-16gb-ram-512gb-ssd-15-6-led-fhd-2",
]);
export function isOwnerReviewProduct(slug: string): boolean {
  return ownerReviewSlugs.has(slug);
}
export function productMetadataDescription(slug: string, input: string): string {
  return isOwnerReviewProduct(slug) ? input : productDescriptionText(input);
}
