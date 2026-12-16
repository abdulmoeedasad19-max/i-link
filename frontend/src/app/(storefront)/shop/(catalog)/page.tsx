import type { Metadata } from "next";
import { socialMetadata } from "@/lib/social-metadata";
import Container from "@/components/ui/container";
import SectionHeading from "@/components/ui/section-heading";
import ProductCard from "@/components/sections/product-card";
import { getAllProducts } from "@/lib/products-repository";

const pageCopy = {
  title: "Shop All Products",
  description:
    "Browse genuine laptops, gaming PCs, networking gear, CCTV, storage, RAM and peripherals from i.Link Systems & Solutions. Warranty terms vary by product.",
};

export const metadata: Metadata = {
  ...pageCopy,
  ...socialMetadata({ ...pageCopy, url: "/shop" }),
  alternates: { canonical: "/shop" },
};

export default async function ShopPage() {
  const products = await getAllProducts();

  return (
    <div className="py-20 sm:py-24">
      <Container>
        <SectionHeading
          as="h1"
          eyebrow="Full Catalog"
          title="Shop All Products"
          description="Browse genuine technology products across our categories. Warranty coverage varies by product."
        />

        <h2 className="sr-only">Product listings</h2>
        <div className="mt-12 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((product, index) => (
            <ProductCard key={product.id} product={product} priority={index < 4} />
          ))}
        </div>
      </Container>
    </div>
  );
}
