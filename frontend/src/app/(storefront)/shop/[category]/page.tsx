import type { Metadata } from "next";
import { socialMetadata } from "@/lib/social-metadata";
import { cache } from "react";
import { listingPage, listingCanonicalPath, listingMetadata } from "@/lib/listing-seo";
import { categoryMetadataCopy } from "@/lib/metadata-copy";
import { PackageSearch } from "lucide-react";
import Container from "@/components/ui/container";
import SectionHeading from "@/components/ui/section-heading";
import ProductCard from "@/components/sections/product-card";
import Pagination from "@/components/ui/pagination";
import { getProductsByCategory } from "@/lib/products-repository";
import { getAllCategories } from "@/lib/categories-repository";
import { requirePublicCategory } from "@/lib/category-route";
import { shopMegaMenu, footerLinks, siteConfig } from "@/lib/site-config";
import { safeJsonLd } from "@/lib/utils";

const CATEGORY_PAGE_SIZE = 24;
const loadListing = cache((slug: string, page: number) => getProductsByCategory(slug, page, CATEGORY_PAGE_SIZE));

async function allKnownCategorySlugs(): Promise<string[]> {
  const slugs = new Set<string>();
  const add = (href: string) => {
    if (href.startsWith("/shop/")) slugs.add(href.replace(/^\/shop\//, ""));
  };

  const dbCategories = await getAllCategories();
  dbCategories.forEach((c) => slugs.add(c.slug));

  shopMegaMenu.forEach((group) => {
    add(group.href);
    group.items.forEach((item) => add(item.href));
  });
  footerLinks.products.forEach((item) => add(item.href));

  return Array.from(slugs);
}

export async function generateStaticParams() {
  const slugs = await allKnownCategorySlugs();
  return slugs.map((category) => ({ category }));
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}): Promise<Metadata> {
  const { category: slug } = await params;
  const category = await requirePublicCategory(slug);

  const resolvedSearchParams = await searchParams;
  const page = listingPage(resolvedSearchParams.page);

  const copy = categoryMetadataCopy(category);
  return {
    ...copy,
    ...socialMetadata({ ...copy, url: listingCanonicalPath(`/shop/${slug}`, page) }),
    ...listingMetadata(`/shop/${slug}`, page, (await loadListing(slug, page)).total, CATEGORY_PAGE_SIZE),
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { category: slug } = await params;

  const category = await requirePublicCategory(slug);

  const resolvedSearchParams = await searchParams;
  const page = listingPage(resolvedSearchParams.page);

  const { products, total } = await loadListing(slug, page);
  
  // Safe bounds handling: If page is beyond available products, cap it at totalPages
  // Wait, if we cap it and query again, that's a second query. Or we just show empty results, 
  // but standard SEO practice for beyond-range is to 404 or just show empty. Let's just show empty 
  // or clamp during UI generation. We queried with `page`. If it returns 0 products but page > 1, 
  // it shows the empty state.
  const totalPages = Math.ceil(total / CATEGORY_PAGE_SIZE);

  const canonicalPath = page > 1 ? `/shop/${slug}?page=${page}` : `/shop/${slug}`;
  const canonicalUrl = `${siteConfig.url}${canonicalPath}`;
  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: category.seoTitle || category.name,
    description: category.seoDescription || category.description,
    url: canonicalUrl,
    ...(products.length > 0 && {
      mainEntity: {
        "@type": "ItemList",
        itemListElement: products.map((product, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "Product",
            name: product.name,
            url: `${siteConfig.url}/product/${product.slug}`,
            image: `${siteConfig.url}${product.image}`,
            ...(product.sku ? { sku: product.sku } : {}),
            ...(product.brand ? { brand: { "@type": "Brand", name: product.brand } } : {}),
            offers: {
              "@type": "Offer",
              url: `${siteConfig.url}/product/${product.slug}`,
              priceCurrency: "PKR",
              price: String(product.price),
              availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
              ...(product.tags.some(t => t.toLowerCase().includes("used") || t.toLowerCase().includes("refurbished"))
                ? { itemCondition: "https://schema.org/UsedCondition" }
                : product.tags.some(t => t.toLowerCase().includes("new"))
                ? { itemCondition: "https://schema.org/NewCondition" }
                : {}),
            }
          }
        }))
      }
    })
  };

  return (
    <div className="py-20 sm:py-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(collectionJsonLd) }}
      />
      <Container>
        <SectionHeading as="h1" eyebrow="Shop" title={category.name} description={category.description?.trim() || `Explore ${category.name} at i.Link Systems & Solutions.`} />

        <h2 className="sr-only">Product listings</h2>
        {products.length > 0 ? (
          <>
            <div className="mt-12 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
              {products.map((product, index) => (
                <ProductCard key={product.id} product={product} priority={index < 4} />
              ))}
            </div>
            
            <Pagination 
              currentPage={page} 
              totalPages={totalPages} 
              baseHref={`/shop/${slug}`} 
            />
          </>
        ) : (
          <div className="mx-auto mt-12 flex max-w-md flex-col items-center rounded-2xl border border-light-gray bg-soft-gray px-6 py-16 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-royal/10 text-royal">
              <PackageSearch className="h-7 w-7" aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-lg font-bold text-navy">
              More {category.name.toLowerCase()} coming soon
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate">
              We&apos;re adding new products to this category. In the meantime, contact our
              sales team for current availability and pricing.
            </p>
          </div>
        )}
      </Container>
    </div>
  );
}
