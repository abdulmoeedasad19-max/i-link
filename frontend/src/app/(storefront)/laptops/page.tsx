import type { Metadata } from "next";
import { socialMetadata } from "@/lib/social-metadata";
import { cache } from "react";
import { listingPage, listingCanonicalPath, listingMetadata } from "@/lib/listing-seo";
import { activeListingSummary } from "@/lib/catalogue-summary";
import Link from "next/link";
import { GraduationCap, Briefcase, Building2, PackageSearch, Code, Gamepad2 } from "lucide-react";
import Container from "@/components/ui/container";
import SectionHeading from "@/components/ui/section-heading";
import ProductCard from "@/components/sections/product-card";
import Pagination from "@/components/ui/pagination";
import { getProductsByCategory } from "@/lib/products-repository";
import { siteConfig } from "@/lib/site-config";
import { safeJsonLd } from "@/lib/utils";

const PAGE_SIZE = 24;

const baseMetadata = {
  title: "Laptops in Pakistan | Buy Laptops Online",
  description: "Browse laptop listings in Pakistan by brand, budget and use. Compare individual configurations for work, study or everyday needs.",
};

const loadListing = cache((page: number) => getProductsByCategory("laptops", page, PAGE_SIZE));

export async function generateMetadata({ searchParams }: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}): Promise<Metadata> {
  const page = listingPage((await searchParams).page);
  const { total } = await loadListing(page);
  return { ...baseMetadata, ...socialMetadata({ ...baseMetadata, url: listingCanonicalPath("/laptops", page) }), ...listingMetadata("/laptops", page, total, PAGE_SIZE) };
}

export default async function LaptopsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const resolvedSearchParams = await searchParams;
  const page = listingPage(resolvedSearchParams.page);

  const { products, total } = await loadListing(page);
  const totalPages = Math.ceil(total / PAGE_SIZE);

  const canonicalPath = listingCanonicalPath("/laptops", page);
  const canonicalUrl = `${siteConfig.url}${canonicalPath}`;

  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Laptops in Pakistan",
    description: "Browse laptop listings in Pakistan by brand, budget and use. Compare individual configurations for work, study or everyday needs.",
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

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${siteConfig.url}/` },
      { "@type": "ListItem", position: 2, name: "Laptops", item: canonicalUrl },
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
          <span className="font-medium text-navy">Laptops</span>
        </nav>

        <div className="mb-12">
          <SectionHeading 
            as="h1" 
            title="Laptops in Pakistan" 
            description="Browse laptops in Pakistan by use, brand or budget. Compare each listing and contact i.Link to confirm its condition, availability or applicable warranty."
          />
          <p className="mt-4 text-sm text-slate">{activeListingSummary(total)}</p>
        </div>

        {/* Collections Navigation */}
        <div className="mb-12">
          <h2 className="mb-6 text-xl font-bold text-navy">Shop by Use Case</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Link href="/laptops/student" className="flex items-center gap-4 rounded-2xl border border-light-gray bg-white p-4 transition-all hover:border-royal hover:shadow-md">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-royal/10 text-royal">
                <GraduationCap className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-bold text-navy">Student Laptops</h3>
                <p className="text-sm text-slate">Options for study</p>
              </div>
            </Link>
            
            <Link href="/laptops/business" className="flex items-center gap-4 rounded-2xl border border-light-gray bg-white p-4 transition-all hover:border-royal hover:shadow-md">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-royal/10 text-royal">
                <Briefcase className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-bold text-navy">Business Laptops</h3>
                <p className="text-sm text-slate">Compare professional features</p>
              </div>
            </Link>

            <Link href="/laptops/office" className="flex items-center gap-4 rounded-2xl border border-light-gray bg-white p-4 transition-all hover:border-royal hover:shadow-md">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-royal/10 text-royal">
                <Building2 className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-bold text-navy">Office Laptops</h3>
                <p className="text-sm text-slate">Options for daily work</p>
              </div>
            </Link>

            <Link href="/laptops/programming" className="flex items-center gap-4 rounded-2xl border border-light-gray bg-white p-4 transition-all hover:border-royal hover:shadow-md">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-royal/10 text-royal">
                <Code className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-bold text-navy">Programming Laptops</h3>
                <p className="text-sm text-slate">Check developer requirements</p>
              </div>
            </Link>

            <Link href="/laptops/gaming" className="flex items-center gap-4 rounded-2xl border border-light-gray bg-white p-4 transition-all hover:border-royal hover:shadow-md">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-royal/10 text-royal">
                <Gamepad2 className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-bold text-navy">Gaming Laptops</h3>
                <p className="text-sm text-slate">Compare gaming requirements</p>
              </div>
            </Link>
          </div>
        </div>

        {/* Brands Navigation */}
        <div className="mb-12">
          <h2 className="mb-6 text-xl font-bold text-navy">Shop Products by Brand</h2>
          <div className="flex flex-wrap gap-3">
            <Link href="/brands/hp" className="rounded-full border border-light-gray bg-white px-6 py-2.5 text-sm font-medium text-navy transition-colors hover:border-royal hover:text-royal">
              HP Products
            </Link>
            <Link href="/brands/dell" className="rounded-full border border-light-gray bg-white px-6 py-2.5 text-sm font-medium text-navy transition-colors hover:border-royal hover:text-royal">
              Dell Products
            </Link>
            <Link href="/brands/lenovo" className="rounded-full border border-light-gray bg-white px-6 py-2.5 text-sm font-medium text-navy transition-colors hover:border-royal hover:text-royal">
              Lenovo Products
            </Link>
          </div>
        </div>

        {/* Price Navigation */}
        <div className="mb-16">
          <h2 className="mb-6 text-xl font-bold text-navy">Shop Laptops by Price</h2>
          <div className="flex flex-wrap gap-3">
            <Link href="/laptops/under-50000" className="rounded-full border border-light-gray bg-white px-6 py-2.5 text-sm font-medium text-navy transition-colors hover:border-royal hover:text-royal">
              Under 50,000
            </Link>
            <Link href="/laptops/under-75000" className="rounded-full border border-light-gray bg-white px-6 py-2.5 text-sm font-medium text-navy transition-colors hover:border-royal hover:text-royal">
              Under 75,000
            </Link>
            <Link href="/laptops/under-100000" className="rounded-full border border-light-gray bg-white px-6 py-2.5 text-sm font-medium text-navy transition-colors hover:border-royal hover:text-royal">
              Under 100,000
            </Link>
            <Link href="/laptops/under-150000" className="rounded-full border border-light-gray bg-white px-6 py-2.5 text-sm font-medium text-navy transition-colors hover:border-royal hover:text-royal">
              Under 150,000
            </Link>
          </div>
        </div>

        {/* Products Grid */}
        <h2 className="mb-6 text-2xl font-bold text-navy">All Laptops</h2>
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
                baseHref={`/laptops`} 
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
              We&apos;re adding new products. Contact our sales team for current availability.
            </p>
          </div>
        )}

        {/* SEO Content Section */}
        <div className="mt-24 space-y-12 border-t border-light-gray pt-16">
          <section>
            <h2 className="text-2xl font-bold text-navy mb-4">Laptop Price in Pakistan</h2>
            <div className="prose prose-slate max-w-none text-slate">
              <p>
                Laptop prices vary by model, configuration and condition. Review each listing and ask for any details needed before purchasing.
              </p>
              <ul className="mt-4 space-y-2">
                <li><strong>Processor:</strong> Compare the model and requirements of your software.</li>
                <li><strong>Memory and storage:</strong> RAM supports the programs you run at the same time; storage holds your files and applications. Compare both with your software requirements and the capacity listed for each laptop.</li>
                <li><strong>Display and graphics:</strong> Confirm the features required for your work or games.</li>
                <li><strong>Condition and build:</strong> Ask about the individual laptop and its applicable warranty.</li>
              </ul>
              <p className="mt-4">
                Use the budget links above to browse by maximum price. Check the listed configuration and availability for each laptop. For pre-owned options, read our <Link href="/blog/how-to-check-used-laptop" className="text-royal hover:underline">guide to checking a used laptop</Link>.
              </p>
              <p className="mt-4">For a temporary requirement, explore <Link href="/laptop-rental" className="text-royal hover:underline">laptop rental</Link> and request a quotation for your dates and specifications.</p>
              <p className="mt-4">i.Link tests every laptop before sale and delivers laptops across Pakistan. Delivery charges depend on the order and delivery requirements; confirm the details before ordering.</p>
              <p className="mt-4">Need a specific model or several laptops? i.Link accepts custom orders and can discuss sourcing unavailable items, subject to requirements and availability. <Link href="/business/quotation" className="text-royal hover:underline">Request a quotation</Link> with the model, specifications, quantity and delivery location.</p>
              <p className="mt-4">If you need Windows 11, check the individual laptop against <a href="https://support.microsoft.com/en-us/windows/experience/compatibility/windows-11-system-requirements" className="text-royal hover:underline">Microsoft&apos;s Windows 11 requirements</a>, including processor, firmware and TPM. Your applications may have additional requirements.</p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-navy mb-4">New, used or refurbished laptops</h2>
            <p className="mb-4 text-slate">Confirm the condition and specifications of the individual laptop before buying; the terms below describe i.Link&apos;s general laptop warranty.</p>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[32rem] text-left text-sm text-slate">
                <caption className="sr-only">Laptop condition and warranty comparison</caption>
                <thead><tr className="border-b border-light-gray text-navy"><th scope="col" className="p-3">Condition</th><th scope="col" className="p-3">What to check</th><th scope="col" className="p-3">General warranty</th></tr></thead>
                <tbody>
                  <tr className="border-b border-light-gray"><th scope="row" className="p-3 text-navy">New</th><td className="p-3">Confirm configuration and applicable terms.</td><td className="p-3">Applicable manufacturer or company warranty.</td></tr>
                  <tr className="border-b border-light-gray"><th scope="row" className="p-3 text-navy">Used</th><td className="p-3">Ask about the individual item&apos;s condition and battery.</td><td className="p-3">Seven-day checking warranty.</td></tr>
                  <tr><th scope="row" className="p-3 text-navy">Refurbished</th><td className="p-3">Ask what work was performed and confirm its current condition.</td><td className="p-3">Seven-day checking warranty.</td></tr>
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-sm text-slate">Repair, replacement or refund is available as applicable. Contact i.Link to confirm the terms for a specific laptop.</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-navy mb-4">How to Choose the Right Laptop</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-xl bg-soft-gray p-6">
                <h3 className="font-bold text-navy mb-2">For Students</h3>
                <p className="text-sm text-slate leading-relaxed">
                For study, consider course software, screen size, weight and the individual battery condition.
              </p>
              </div>
              <div className="rounded-xl bg-soft-gray p-6">
                <h3 className="font-bold text-navy mb-2">For Office & Business</h3>
                <p className="text-sm text-slate leading-relaxed">
                For office work, compare the software requirements, ports, webcam and security features of each model.
              </p>
              </div>
              <div className="rounded-xl bg-soft-gray p-6">
                <h3 className="font-bold text-navy mb-2">For Developers & Creatives</h3>
                <p className="text-sm text-slate leading-relaxed">
                For development or creative work, check your software requirements and the listed processor, memory, storage and graphics. If you use virtual machines or emulators, include their requirements when comparing memory and storage.
              </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-navy mb-4">Frequently Asked Questions</h2>
            <div className="space-y-4">
              <div className="border border-light-gray rounded-xl p-5">
                <h3 className="font-bold text-navy">Which laptop brand is best for business use in Pakistan?</h3>
                <p className="mt-2 text-sm text-slate">
                Compare individual business laptops for the features your work requires; availability and configurations vary.
              </p>
              </div>
              <div className="border border-light-gray rounded-xl p-5">
                <h3 className="font-bold text-navy">Does i.Link Systems provide a warranty?</h3>
                <p className="mt-2 text-sm text-slate">New laptops carry the applicable manufacturer or company warranty. Used and refurbished laptops have a seven-day checking warranty. Contact i.Link to confirm the terms for a specific laptop; repair, replacement or refund applies as appropriate.</p>
              </div>
              <div className="border border-light-gray rounded-xl p-5">
                <h3 className="font-bold text-navy">Can I get help after buying a laptop?</h3>
                <p className="mt-2 text-sm text-slate">i.Link provides technical support and repair services. Minor after-sales problems are resolved without an additional charge; major repairs may incur charges. Contact the team to discuss the issue.</p>
              </div>
              <div className="border border-light-gray rounded-xl p-5">
                <h3 className="font-bold text-navy">Can I upgrade the RAM or Storage later?</h3>
                <p className="mt-2 text-sm text-slate">Many business and office laptops allow for RAM and storage upgrades. However, some modern thin-and-light models have soldered memory. We recommend checking the individual product specifications or contacting our sales team to confirm upgradability before purchase.</p>
              </div>
            </div>
          </section>
        </div>

      </Container>
    </div>
  );
}

