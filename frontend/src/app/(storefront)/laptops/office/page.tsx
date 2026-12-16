import type { Metadata } from "next";
import { socialMetadata } from "@/lib/social-metadata";
import { cache } from "react";
import { listingPage, listingCanonicalPath, listingMetadata } from "@/lib/listing-seo";
import { activeListingSummary } from "@/lib/catalogue-summary";
import Link from "next/link";
import { PackageSearch } from "lucide-react";
import Container from "@/components/ui/container";
import SectionHeading from "@/components/ui/section-heading";
import ProductCard from "@/components/sections/product-card";
import Pagination from "@/components/ui/pagination";
import { getProductsByCollectionSlug } from "@/lib/products-repository";
import { siteConfig } from "@/lib/site-config";
import { safeJsonLd } from "@/lib/utils";

const PAGE_SIZE = 24;

const baseMetadata = {
  title: "Office & Work Laptops in Pakistan",
  description: "Browse office laptop listings in Pakistan. Compare individual configurations for documents, meetings and your everyday work.",
};

const loadListing = cache((page: number) => getProductsByCollectionSlug("office", page, PAGE_SIZE));

export async function generateMetadata({ searchParams }: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}): Promise<Metadata> {
  const page = listingPage((await searchParams).page);
  const { total } = await loadListing(page);
  return { ...baseMetadata, ...socialMetadata({ ...baseMetadata, url: listingCanonicalPath("/laptops/office", page) }), ...listingMetadata("/laptops/office", page, total, PAGE_SIZE) };
}

export default async function OfficeLaptopsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const resolvedSearchParams = await searchParams;
  const page = listingPage(resolvedSearchParams.page);

  const { products, total } = await loadListing(page);
  const totalPages = Math.ceil(total / PAGE_SIZE);

  const canonicalPath = listingCanonicalPath("/laptops/office", page);
  const canonicalUrl = `${siteConfig.url}${canonicalPath}`;

  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Office Laptops in Pakistan",
    description: "Browse office laptop listings in Pakistan. Compare individual configurations for documents, meetings and your everyday work.",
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
            offers: {
              "@type": "Offer",
              priceCurrency: "PKR",
              price: String(product.price),
              availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
            }
          }
        }))
      }
    })
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${siteConfig.url}/` },
      { "@type": "ListItem", position: 2, name: "Laptops", item: `${siteConfig.url}/laptops` },
      { "@type": "ListItem", position: 3, name: "Office Laptops", item: canonicalUrl },
    ],
  };

  return (
    <div className="pb-16 pt-8 sm:pb-24 sm:pt-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(collectionJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }} />
      
      <Container>
        <nav aria-label="Breadcrumb" className="mb-8 text-sm text-slate">
          <Link href="/" className="hover:text-royal">Home</Link>
          <span className="mx-2" aria-hidden="true">/</span>
          <Link href="/laptops" className="hover:text-royal">Laptops</Link>
          <span className="mx-2" aria-hidden="true">/</span>
          <span className="font-medium text-navy">Office</span>
        </nav>

        <div className="mb-12">
          <SectionHeading 
            as="h1" 
            title="Office Laptops in Pakistan" 
            description="Explore office laptops for documents, email and meetings. Check each configuration against the applications and peripherals you use."
          />
          <p className="mt-4 text-sm text-slate">{activeListingSummary(total)}</p>
        </div>

        <h2 className="sr-only">Laptop listings</h2>
        {products.length > 0 ? (
          <>
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
              {products.map((product, index) => (
                <ProductCard key={product.id} product={product} priority={index < 4} />
              ))}
            </div>
            
            <div className="mt-12">
              <Pagination 
                currentPage={page} 
                totalPages={totalPages} 
                baseHref={`/laptops/office`} 
              />
            </div>
          </>
        ) : (
          <div className="mx-auto mt-12 flex max-w-md flex-col items-center rounded-2xl border border-light-gray bg-soft-gray px-6 py-16 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-royal/10 text-royal">
              <PackageSearch className="h-7 w-7" aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-lg font-bold text-navy">
              More laptops coming soon
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate">
              Contact our sales team for current availability.
            </p>
          </div>
        )}
        
        {/* SEO Content Section */}
        <div className="mt-24 space-y-12 border-t border-light-gray pt-16">
          <section>
            <h2 className="text-2xl font-bold text-navy mb-4">Choosing a Reliable Office Laptop</h2>
            <div className="prose prose-slate max-w-none text-slate">
              <p>
                Consider the applications you use and compare their requirements with the details of each office laptop.
              </p>
              <p className="mt-4">
                Explore these brands and check the configuration and availability of the individual model. Explore: <Link href="/brands/hp" className="text-royal hover:underline">HP</Link>, <Link href="/brands/dell" className="text-royal hover:underline">Dell</Link>, <Link href="/brands/lenovo" className="text-royal hover:underline">Lenovo</Link>.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-navy mb-4">What to Consider for Everyday Work</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-xl bg-soft-gray p-6">
                <h3 className="font-bold text-navy mb-2">Multitasking Capability</h3>
                <p className="text-sm text-slate leading-relaxed">
                Compare the memory listed for each model with your browser, spreadsheet and application requirements.
              </p>
              </div>
              <div className="rounded-xl bg-soft-gray p-6">
                <h3 className="font-bold text-navy mb-2">Storage & Speed</h3>
                <p className="text-sm text-slate leading-relaxed">
                Check the storage type and capacity stated on the listing against your file and application needs.
              </p>
              </div>
              <div className="rounded-xl bg-soft-gray p-6">
                <h3 className="font-bold text-navy mb-2">Display & Comfort</h3>
                <p className="text-sm text-slate leading-relaxed">
                Choose the screen size and keyboard that suit your work, and confirm display details on the individual model.
              </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-navy mb-4">Need Higher Performance?</h2>
            <div className="prose prose-slate max-w-none text-slate mb-6">
              <p>
                For other workloads, compare the requirements of your software with the individual product details. Explore: <Link href="/laptops/business" className="text-royal hover:underline">business laptops</Link>, <Link href="/laptops/programming" className="text-royal hover:underline">programming laptops</Link>.
              </p>
            </div>
          </section>
        </div>
      </Container>
    </div>
  );
}

