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
  title: "Best Student Laptops in Pakistan",
  description: "Browse student laptop listings in Pakistan. Compare individual configurations with your school, university or online learning requirements.",
};

const loadListing = cache((page: number) => getProductsByCollectionSlug("student", page, PAGE_SIZE));

export async function generateMetadata({ searchParams }: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}): Promise<Metadata> {
  const page = listingPage((await searchParams).page);
  const { total } = await loadListing(page);
  return { ...baseMetadata, ...socialMetadata({ ...baseMetadata, url: listingCanonicalPath("/laptops/student", page) }), ...listingMetadata("/laptops/student", page, total, PAGE_SIZE) };
}

export default async function StudentLaptopsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const resolvedSearchParams = await searchParams;
  const page = listingPage(resolvedSearchParams.page);

  const { products, total } = await loadListing(page);
  const totalPages = Math.ceil(total / PAGE_SIZE);

  const canonicalPath = listingCanonicalPath("/laptops/student", page);
  const canonicalUrl = `${siteConfig.url}${canonicalPath}`;

  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Student Laptops in Pakistan",
    description: "Browse student laptop listings in Pakistan. Compare individual configurations with your school, university or online learning requirements.",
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
      { "@type": "ListItem", position: 3, name: "Student Laptops", item: canonicalUrl },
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
          <span className="font-medium text-navy">Student</span>
        </nav>

        <div className="mb-12">
          <SectionHeading 
            as="h1" 
            title="Student Laptops in Pakistan" 
            description="Browse student laptops for school, university and online learning. Compare each listed configuration with your coursework and confirm its condition and warranty."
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
                baseHref={`/laptops/student`} 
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
            <h2 className="text-2xl font-bold text-navy mb-4">Choosing the Right Student Laptop</h2>
            <div className="prose prose-slate max-w-none text-slate">
              <p>
                Compare course software requirements with each listed laptop, including the operating system required by your institution. Consider your budget, screen size and portability.
              </p>
              <p className="mt-4">For engineering coursework, check the requirements of the specific design, simulation or programming software, including graphics and operating system needs. Ask about the condition and warranty of an individual used or refurbished laptop before buying.</p>
              <p className="mt-4">
                Explore products by brand and check the individual listing for its configuration and availability. Explore: <Link href="/brands/hp" className="text-royal hover:underline">HP</Link>, <Link href="/brands/dell" className="text-royal hover:underline">Dell</Link>, <Link href="/brands/lenovo" className="text-royal hover:underline">Lenovo</Link>.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-navy mb-4">What to Consider for University & School</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-xl bg-soft-gray p-6">
                <h3 className="font-bold text-navy mb-2">General Studies</h3>
                <p className="text-sm text-slate leading-relaxed">
                Check the requirements of your browser, study software and other applications against the processor, memory and storage listed.
              </p>
              </div>
              <div className="rounded-xl bg-soft-gray p-6">
                <h3 className="font-bold text-navy mb-2">Portability & Battery</h3>
                <p className="text-sm text-slate leading-relaxed">
                Consider size and weight for travel. Battery condition and runtime vary by laptop; ask for details before purchase.
              </p>
              </div>
              <div className="rounded-xl bg-soft-gray p-6">
                <h3 className="font-bold text-navy mb-2">Heavier Workloads</h3>
                <p className="text-sm text-slate leading-relaxed">
                Specialist coursework may have additional requirements. Check the software vendor guidance and the individual configuration. Explore: <Link href="/laptops/programming" className="text-royal hover:underline">programming laptops</Link>.
              </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-navy mb-4">Explore Related Laptop Options</h2>
            <div className="flex flex-wrap gap-3">
              <Link href="/laptops" className="rounded-full border border-light-gray bg-white px-4 py-2 text-sm font-medium text-navy transition-colors hover:border-royal hover:text-royal">
                All Laptops
              </Link>
              <Link href="/laptops/under-50000" className="rounded-full border border-light-gray bg-white px-4 py-2 text-sm font-medium text-navy transition-colors hover:border-royal hover:text-royal">
                Laptops under 50,000
              </Link>
              <Link href="/laptops/under-75000" className="rounded-full border border-light-gray bg-white px-4 py-2 text-sm font-medium text-navy transition-colors hover:border-royal hover:text-royal">
                Laptops under 75,000
              </Link>
            </div>
          </section>
        </div>
      </Container>
    </div>
  );
}

