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
  title: "Programming & Coding Laptops in Pakistan",
  description: "Explore programming laptops in Pakistan. Compare each model's processor, memory and storage with your development tools and workloads.",
};

const loadListing = cache((page: number) => getProductsByCollectionSlug("programming", page, PAGE_SIZE));

export async function generateMetadata({ searchParams }: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}): Promise<Metadata> {
  const page = listingPage((await searchParams).page);
  const { total } = await loadListing(page);
  return { ...baseMetadata, ...socialMetadata({ ...baseMetadata, url: listingCanonicalPath("/laptops/programming", page) }), ...listingMetadata("/laptops/programming", page, total, PAGE_SIZE) };
}

export default async function ProgrammingLaptopsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const resolvedSearchParams = await searchParams;
  const page = listingPage(resolvedSearchParams.page);

  const { products, total } = await loadListing(page);
  const totalPages = Math.ceil(total / PAGE_SIZE);

  const canonicalPath = listingCanonicalPath("/laptops/programming", page);
  const canonicalUrl = `${siteConfig.url}${canonicalPath}`;

  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Programming & Coding Laptops in Pakistan",
    description: "Explore programming laptops in Pakistan. Compare each model's processor, memory and storage with your development tools and workloads.",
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
      { "@type": "ListItem", position: 3, name: "Programming & Coding Laptops", item: canonicalUrl },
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
          <span className="font-medium text-navy">Programming & Coding</span>
        </nav>

        <div className="mb-12">
          <SectionHeading 
            as="h1" 
            title="Programming & Coding Laptops in Pakistan" 
            description="Browse laptops for programming and compare individual configurations with the requirements of your development tools and projects."
          />
          <p className="mt-4 text-sm text-slate">{activeListingSummary(total)}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/laptops" className="rounded-full border border-light-gray bg-white px-4 py-2 text-sm font-medium text-navy transition-colors hover:border-royal hover:text-royal">
              All Laptops
            </Link>
            <Link href="/laptops/business" className="rounded-full border border-light-gray bg-white px-4 py-2 text-sm font-medium text-navy transition-colors hover:border-royal hover:text-royal">
              Business Laptops
            </Link>
          </div>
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
                baseHref={`/laptops/programming`} 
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
            <h2 className="text-2xl font-bold text-navy mb-4">Choosing a Laptop for Programming</h2>
            <div className="prose prose-slate max-w-none text-slate">
              <p>
                Web development, virtual machines and large builds have different requirements. Compare the software documentation with each laptop configuration, and check that your required operating system and development tools are compatible before purchasing.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-navy mb-4">Crucial Specifications for Developers</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-xl bg-soft-gray p-6">
                <h3 className="font-bold text-navy mb-2">CPU & Memory (RAM)</h3>
                <p className="text-sm text-slate leading-relaxed">
                Check processor and memory requirements for your tools and workloads against the individual listing.
              </p>
              </div>
              <div className="rounded-xl bg-soft-gray p-6">
                <h3 className="font-bold text-navy mb-2">Storage (SSD)</h3>
                <p className="text-sm text-slate leading-relaxed">
                Consider storage capacity for projects, dependencies and virtual environments; verify the storage details on the product page.
              </p>
              </div>
              <div className="rounded-xl bg-soft-gray p-6">
                <h3 className="font-bold text-navy mb-2">Display & Keyboard</h3>
                <p className="text-sm text-slate leading-relaxed">
                Choose a screen and keyboard that suit your work; check the individual model and its connectivity. Explore: <Link href="/laptops/business" className="text-royal hover:underline">business laptops</Link>.
              </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-navy mb-4">When Do You Need a Dedicated GPU?</h2>
            <div className="prose prose-slate max-w-none text-slate mb-6">
              <p>
                Graphics requirements depend on the tools and workload. Consult the software documentation and confirm the graphics hardware on each listing. Explore: <Link href="/laptops/gaming" className="text-royal hover:underline">gaming laptops</Link>.
              </p>
            </div>
          </section>
        </div>
      </Container>
    </div>
  );
}

