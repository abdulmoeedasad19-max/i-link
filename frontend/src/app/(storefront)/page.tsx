import type { Metadata } from "next";
import Hero from "@/components/sections/hero";
import TrustBanner from "@/components/sections/trust-banner";
import BrandMarquee from "@/components/sections/brand-marquee";
import ShopByCategory from "@/components/sections/shop-by-category";
import SocialMedia from "@/components/sections/social-media";
import WhyILink from "@/components/sections/why-ilink";
import B2BSolutions from "@/components/sections/b2b-solutions";
import Link from "next/link";
import Container from "@/components/ui/container";
import Newsletter from "@/components/sections/newsletter";
import FAQ from "@/components/sections/faq";
import { getActiveBanners } from "@/lib/banners-repository";

export const metadata: Metadata = {
  title: "Buy Genuine Laptops, PCs & IT Solutions in Pakistan",
  description:
    "Explore laptops, desktop PCs, gaming computers, networking, CCTV and business IT solutions from i.Link Systems & Solutions in Pakistan.",
  alternates: {
    canonical: "/",
  },
};

// Homepage banners are admin-managed but change infrequently — an ISR
// interval keeps the page statically served while still picking up admin
// edits within a minute, instead of making the whole homepage dynamic.
export const revalidate = 60;

export default async function Home() {
  const banners = await getActiveBanners();

  return (
    <>
      <h1 className="sr-only">
        i.Link Systems &amp; Solutions — Genuine Laptops, Computers &amp; Enterprise IT
        Solutions in Pakistan
      </h1>
      <Hero banners={banners} />
      <TrustBanner />
      <BrandMarquee />
      <ShopByCategory />
      <SocialMedia />
      <WhyILink />
      <B2BSolutions />
      <section className="bg-soft-gray py-20 sm:py-24" aria-labelledby="services-overview">
        <Container>
          <h2 id="services-overview" className="text-3xl font-bold text-navy">Laptops and rental services from i.Link</h2>
          <p className="mt-4 max-w-3xl leading-relaxed text-slate">i.Link Systems &amp; Solutions sells new, used and refurbished laptops and other IT equipment. The business has two shops in Islamabad and delivers laptops across Pakistan; delivery charges depend on the order and delivery requirements.</p>
          <p className="mt-4 max-w-3xl leading-relaxed text-slate">Laptop and projector rentals primarily serve Islamabad. Requests elsewhere in Pakistan depend on the customer&apos;s requirements and arrangements; rentals start at one day and deposit requirements depend on the arrangement.</p>
          <p className="mt-4 max-w-3xl leading-relaxed text-slate">Looking for a particular laptop or equipment for an organization? i.Link accepts custom orders and can discuss sourcing items not currently available, subject to your requirements and availability. Share the model or specifications and quantity for a quotation.</p>
          <div className="mt-6 flex flex-wrap gap-5 text-sm font-semibold text-royal">
            <Link href="/laptops">Browse laptops</Link>
            <Link href="/laptop-rental">Laptop rental</Link>
            <Link href="/projector-rental">Projector rental</Link>
            <Link href="/business">Bulk and custom orders</Link>
            <Link href="/contact">Shop locations and contact</Link>
          </div>
        </Container>
      </section>
      <Newsletter />
      <FAQ />
    </>
  );
}
