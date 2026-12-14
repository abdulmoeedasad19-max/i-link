import type { Metadata } from "next";

// Match the existing listing parser: duplicate parameters and values without
// a leading integer show page one; parseInt-compatible values show that page.
export function listingPage(value: string | string[] | undefined): number {
  const page = typeof value === "string" ? parseInt(value, 10) : 1;
  // The listing queries use 24-item pages and a signed 32-bit offset.
  // Treat values that cannot be queried safely like other invalid inputs.
  const maxPage = Math.floor(2_147_483_647 / 24) + 1;
  return Number.isSafeInteger(page) && page > 0 && page <= maxPage ? page : 1;
}

export function listingCanonicalPath(path: string, page: number): string {
  return page > 1 ? `${path}?page=${page}` : path;
}

export function listingMetadata(path: string, page: number, total: number, pageSize: number): Metadata {
  if (page > 1 && page > Math.ceil(total / pageSize)) {
    // Clear the layout's canonical instead of assigning an empty page a URL.
    return { alternates: null, robots: { index: false, follow: true } };
  }
  return { alternates: { canonical: listingCanonicalPath(path, page) } };
}
