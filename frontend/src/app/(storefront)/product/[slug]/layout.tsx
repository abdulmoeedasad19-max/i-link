import type { ReactNode } from "react";
import { requirePublicProduct } from "@/lib/product-route";

export default async function ProductLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  await requirePublicProduct(slug);
  return children;
}
