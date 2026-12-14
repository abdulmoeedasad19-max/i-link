import type { ReactNode } from "react";
import { requirePublicCategory } from "@/lib/category-route";

export default async function CategoryLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  await requirePublicCategory(category);
  return children;
}
