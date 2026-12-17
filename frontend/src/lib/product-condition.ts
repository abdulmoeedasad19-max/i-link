// Only explicit condition labels are suitable for structured data. Tags are
// editorial input, so this does not verify the physical condition of an item.
export function productConditionFromTags(tags: readonly string[]): string | undefined {
  const conditions = new Set<string>();
  for (const tag of tags) {
    const normalized = tag.trim().toLowerCase();
    switch (normalized) {
      case "new":
        conditions.add("https://schema.org/NewCondition");
        break;
      case "used":
        conditions.add("https://schema.org/UsedCondition");
        break;
      case "refurbished":
        conditions.add("https://schema.org/RefurbishedCondition");
        break;
      default:
        // A second condition-like phrase makes even an exact label uncertain.
        if (/\b(?:new|used|unused|refurbished|renewed|pre[- ]owned|open[- ]box|second[- ]hand)\b/.test(normalized)) return undefined;
    }
  }
  return conditions.size === 1 ? conditions.values().next().value : undefined;
}
