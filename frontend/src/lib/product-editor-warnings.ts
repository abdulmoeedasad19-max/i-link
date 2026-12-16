// Advisory checks only: never change submitted data or infer product facts.
export function productContentWarnings(input: string): string[] {
  if (!input.trim()) return [];

  const withoutHidden = input.replace(/<(script|style|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, " ");
  const emptyMarkup = (value: string) =>
    !/<(?:img|svg|video|audio|iframe)\b/i.test(value) &&
    !value.replace(/<[^>]*>/g, " ").replace(/&nbsp;|&#160;|&#x0*a0;/gi, " ").trim();
  const lists = [...withoutHidden.matchAll(/<(ul|ol)\b[^>]*>([\s\S]*?)<\/\1\s*>/gi)];
  const hasEmptyList = lists.some((match) =>
    emptyMarkup(match[2]) || [...match[2].matchAll(/<li\b[^>]*>([\s\S]*?)<\/li\s*>/gi)]
      .some((item) => emptyMarkup(item[1]))
  );
  const text = withoutHidden
    .replace(/\r\n?/g, "\n")
    .replace(/<\/?(?:p|div|li|br|h[1-6]|tr)\b[^>]*>/gi, "\n")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;|&#160;|&#x0*a0;/gi, " ");
  const incomplete = /,\s*,|\b(?:with|by)\s*,|\b(?:with|by)\s+and\s*,|,\s*(?:and\s*)?[.!?](?:\s|$)|,\s*$|\b(?:with|and|supported\s+by)\s*[.!?]?\s*$/i.test(text.trim());
  const emptySpec = /(?:^|\n)[ \t]*(?:[-\u2022][ \t]*)?(?:cpu|processor|ram|memory|storage|display|graphics|gpu)[ \t]*:[ \t]*(?=\n|$)/i.test(text);
  const warnings: string[] = [];
  if (hasEmptyList || emptySpec) warnings.push("A specifications list or field appears empty. Check it before publishing.");
  if (incomplete) warnings.push("Some wording may be incomplete. Check missing details and punctuation.");
  return warnings;
}
