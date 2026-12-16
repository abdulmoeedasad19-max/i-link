import type { Metadata } from "next";
import Image from "next/image";
import Container from "@/components/ui/container";
import SectionHeading from "@/components/ui/section-heading";
import FadeIn from "@/components/ui/fade-in";
import Button from "@/components/ui/button";
import Accordion from "@/components/ui/accordion";
import ProductCard from "@/components/sections/product-card";
import { getProductsByCategory, type RepositoryProduct } from "@/lib/products-repository";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";
import { Building2, Calendar, Monitor, Users, Briefcase, GraduationCap, CheckCircle2 } from "lucide-react";
import { safeJsonLd } from "@/lib/utils";

const canonicalPath = "https://ilink.com.pk/laptop-rental";

export const metadata: Metadata = {
  title: "Laptop Rental in Pakistan | Laptops on Rent",
  description: "Looking for laptop rental in Pakistan? i.Link offers reliable laptops on rent for events, corporate training & temporary business setups. Request a quote!",
  alternates: { canonical: canonicalPath },
  openGraph: {
    type: "website",
    title: "Laptop Rental in Pakistan | Laptops on Rent | i.Link",
    description: "Looking for laptop rental in Pakistan? i.Link offers reliable laptops on rent for events, corporate training & temporary business setups. Request a quote!",
    url: canonicalPath,
  },
  twitter: {
    card: "summary",
    title: "Laptop Rental in Pakistan | Laptops on Rent | i.Link",
    description: "Looking for laptop rental in Pakistan? i.Link offers reliable laptops on rent for events, corporate training & temporary business setups. Request a quote!",
  },
};

const whatsappMessage = "Hi i.Link, I am interested in renting laptops. Please share available options and a quotation. Quantity, rental dates, location and required specifications can be discussed.";
const whatsappUrl = `https://wa.me/923318852808?text=${encodeURIComponent(whatsappMessage)}`;

const useCases = [
  { title: "Events & Seminars", icon: Calendar, description: "Ensure your events run smoothly with reliable laptops for registration desks, presentations, and interactive sessions." },
  { title: "Conferences", icon: Users, description: "Equip your conference rooms and guest speakers with high-performance laptops tailored for large-scale corporate gatherings." },
  { title: "Corporate Training", icon: GraduationCap, description: "Provide temporary, standardized laptops for your employees during training workshops and certification programs." },
  { title: "Temporary Office Setups", icon: Building2, description: "Quickly deploy IT infrastructure for temporary teams, short-term projects, or seasonal business expansions." },
  { title: "Meetings & Workshops", icon: Briefcase, description: "Rent premium laptops for crucial client meetings, strategy workshops, or executive presentations." },
  { title: "Educational Programs", icon: Monitor, description: "Cost-effective laptop rentals for schools, universities, and specialized short-term educational courses." },
];

const benefits = [
  "Flexible rental quantities",
  "Multiple laptop specifications available",
  "Short-term and extended rental options",
  "Ideal for corporate events and business activities",
  "Customized quotations for bulk requirements",
  "Islamabad-focused service; other locations by arrangement",
];

const faqs = [
  {
    question: "How much does it cost to rent a laptop in Pakistan?",
    answer: "Laptop rental typically ranges from PKR 1,000 to PKR 2,500 per laptop per day. The final price depends on the laptop model, specifications, rental duration, quantity, and specific event requirements."
  },
  {
    question: "What affects laptop rental pricing?",
    answer: "Pricing is primarily affected by the required technical specifications (e.g., standard office laptops vs. high-performance laptops), the number of laptops you need, and the total duration of the rental."
  },
  {
    question: "Can I rent multiple laptops for an event?",
    answer: "Yes, we specialize in providing laptops for events, seminars, and conferences. We can accommodate bulk requests and provide customized rates for large quantities."
  },
  {
    question: "Can I rent laptops for corporate training?",
    answer: "Absolutely. We supply laptops for corporate training sessions, workshops, and temporary office setups to ensure your team has the right equipment when needed."
  },
  {
    question: "Do you offer customized rates for bulk quantities?",
    answer: "Yes, customers renting larger quantities or requiring laptops for an extended period can receive customized, discounted rental rates. Contact us on WhatsApp for a tailored quote."
  },
  {
    question: "Which cities do you serve?",
    answer: "Our primary laptop rental market is Islamabad. We also consider requirements elsewhere in Pakistan depending on the customer's needs and arrangements. Contact us to discuss your location."
  },
  {
    question: "What is the minimum laptop rental period?",
    answer: "The minimum rental period is one day. Contact us with your dates and requirements for a quotation."
  },
  {
    question: "Is a security deposit required for laptop rental?",
    answer: "Security deposit requirements depend on the rental arrangement. Please confirm the terms when requesting your quotation."
  },
  {
    question: "How do I request a laptop rental quotation?",
    answer: "Send us your required quantity, rental dates, location and technical specifications on WhatsApp. Mention any required software, operating system or accessories so the team can discuss suitable options and a quotation."
  }
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: faq.answer,
    },
  })),
};

export default async function LaptopRentalPage() {
  // Fetch up to 8 laptops to showcase as examples. 
  // We use the existing catalog but present them strictly as "examples".
  let products: RepositoryProduct[] = [];
  try {
    const res = await getProductsByCategory("laptops", 1, 8);
    products = res.products;
  } catch (err) {
    console.error("Laptop Rental page failed to load example products:", err);
  }

  return (
    <div className="flex flex-col">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(faqJsonLd) }} />

      {/* WhatsApp Floating Button with custom message */}
      <WhatsAppButton phoneNumber="923318852808" message={whatsappMessage} />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-navy py-20 text-white sm:py-32 lg:py-40">
        <div className="absolute inset-0 z-0">
          <Image 
            src="/hero/laptop-rental-hero.jpg" 
            alt="Laptops deployed at a large corporate event in Pakistan"
            fill
            className="object-cover object-center"
            priority
            sizes="100vw"
          />
          {/* Desktop: gradient that is very dark on the left (where text is) and fades right */}
          <div className="absolute inset-0 hidden bg-gradient-to-r from-navy/95 via-navy/80 to-navy/30 sm:block" />
          {/* Mobile: darker overall so stacked text remains readable over the image */}
          <div className="absolute inset-0 bg-gradient-to-b from-navy/90 via-navy/80 to-navy/50 sm:hidden" />
        </div>
        <Container className="relative z-10">
          <div className="max-w-2xl text-left">
            <FadeIn>
              <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                Laptop Rental in Pakistan
                <span className="mt-2 block text-2xl font-medium text-light-gray sm:text-3xl lg:mt-4">
                  Affordable Laptops on Rent
                </span>
              </h1>
              <p className="mt-6 max-w-xl text-lg text-slate-300 sm:text-xl leading-relaxed">
                Based in Islamabad, i.Link provides laptop rental services for events, seminars, conferences, corporate training, workshops and temporary business requirements, with rental support for customers across Pakistan.
              </p>
              
              <div className="mt-10 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                <Button href={whatsappUrl} target="_blank" rel="noopener noreferrer" variant="primary" size="lg" className="w-full sm:w-auto font-bold bg-[#25D366] hover:bg-[#20b958] border-none text-white">
                  Get Rental Quote on WhatsApp
                </Button>
                <Button href="/business/quotation" variant="secondary" size="lg" className="w-full sm:w-auto border-white/20 bg-white/5 text-white hover:bg-white/10">
                  Business Quotation Form
                </Button>
              </div>
            </FadeIn>
          </div>
        </Container>
      </section>

      {/* Pricing & Value Proposition Section */}
      <section className="bg-soft-gray py-20 sm:py-24">
        <Container>
          <div className="mx-auto max-w-4xl rounded-3xl bg-white p-8 sm:p-12 premium-shadow text-center">
            <FadeIn>
              <h2 className="text-3xl font-bold text-navy">Laptop Rental Pricing</h2>
              <div className="mt-6 flex flex-col items-center justify-center gap-3">
                <span className="text-sm font-bold uppercase tracking-widest text-slate">Indicative Rates</span>
                <span className="text-4xl font-extrabold text-royal sm:text-5xl">
                  PKR 1,000 - 2,500
                </span>
                <span className="text-lg font-medium text-slate">per laptop / per day</span>
              </div>
              <p className="mt-6 text-base text-slate leading-relaxed">
                Rental rates vary depending on laptop model and specifications, quantity, rental duration, location and event requirements.
              </p>
              <div className="mt-6 inline-flex rounded-xl bg-royal/10 px-6 py-3 text-sm font-semibold text-royal">
                Need a larger quantity or longer rental period? Contact us for customized rental rates.
              </div>
            </FadeIn>
          </div>
        </Container>
      </section>

      {/* How It Works Section */}
      <section className="bg-white py-20 sm:py-24">
        <Container>
          <SectionHeading
            eyebrow="Simple Process"
            title="How It Works"
            description="Getting laptops on rent is straightforward and tailored to your specific needs."
          />
          <div className="mt-16 grid gap-8 sm:grid-cols-3">
            {[
              {
                step: "01",
                title: "Share Your Requirement",
                description: "Tell us the quantity, dates, location and required laptop specifications.",
              },
              {
                step: "02",
                title: "Get a Custom Quote",
                description: "We review the requirement and provide suitable options and pricing.",
              },
              {
                step: "03",
                title: "Confirm Your Rental",
                description: "Once the requirement and quotation are agreed, we arrange the rental accordingly.",
              },
            ].map((s, i) => (
              <FadeIn key={s.step} delay={i * 0.1} className="relative text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-royal/10 text-xl font-bold text-royal">
                  {s.step}
                </div>
                <h3 className="mt-6 text-xl font-bold text-navy">{s.title}</h3>
                <p className="mt-3 text-slate leading-relaxed">{s.description}</p>
              </FadeIn>
            ))}
          </div>
        </Container>
      </section>

      {/* Use Cases Section */}
      <section className="bg-soft-gray py-20 sm:py-24">
        <Container>
          <SectionHeading
            eyebrow="Corporate & Event Solutions"
            title="Rental for Events & Bulk Requirements"
            description="We support organizations needing multiple laptops for specialized use cases. Contact us with your quantity, dates, location, and specifications for a customized quotation."
          />
          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {useCases.map((useCase, index) => {
              const Icon = useCase.icon;
              return (
                <FadeIn key={useCase.title} delay={index * 0.05} className="rounded-2xl border border-light-gray bg-white p-8 premium-shadow transition-shadow hover:shadow-xl">
                  <div className="inline-flex rounded-xl bg-royal/10 p-3 text-royal">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-navy">{useCase.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate">{useCase.description}</p>
                </FadeIn>
              );
            })}
          </div>
        </Container>
      </section>

      {/* Benefits Section */}
      <section className="bg-white py-20 sm:py-24">
        <Container>
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <FadeIn>
              <h2 className="text-3xl font-bold tracking-tight text-navy sm:text-4xl">
                Why Rent from i.Link?
              </h2>
              <p className="mt-4 text-lg text-slate leading-relaxed">
                Whether you need laptops for a short seminar or an extended corporate training session, we offer reliable equipment and customized solutions.
              </p>
              <ul className="mt-8 space-y-4">
                {benefits.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-3">
                    <CheckCircle2 className="h-6 w-6 shrink-0 text-royal" aria-hidden="true" />
                    <span className="text-navy font-medium">{benefit}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-10">
                <Button href={whatsappUrl} target="_blank" rel="noopener noreferrer" variant="primary">
                  Discuss Your Requirement
                </Button>
              </div>
            </FadeIn>
            <FadeIn className="relative h-full overflow-hidden rounded-3xl premium-shadow bg-navy p-8 sm:p-10 flex flex-col justify-center">
              <div className="absolute inset-0 bg-gradient-to-br from-navy via-navy-800 to-royal-700 z-0" />
              <div className="relative z-10">
                <h3 className="text-2xl font-bold text-white mb-6">Inventory & Logistics</h3>
                <ul className="space-y-5 text-white/80 text-sm sm:text-base leading-relaxed">
                  <li>
                    <strong className="block text-white mb-1 font-semibold text-base">Premium Brands Available</strong>
                    Finding reliable laptops on rent is easy with our inventory of HP, Dell, Lenovo, and ASUS systems.
                  </li>
                  <li>
                    <strong className="block text-white mb-1 font-semibold text-base">Hardware Configurations</strong>
                    Whether you need a Core i7 laptop for business or a Ryzen 9 laptop for intensive multitasking, our options scale up to 32GB RAM and 1TB NVMe SSD.
                  </li>
                  <li>
                    <strong className="block text-white mb-1 font-semibold text-base">High-Performance Laptops</strong>
                    For demanding workloads and gaming, we supply systems with dedicated NVIDIA RTX graphics, including the ASUS ROG Zephyrus G14.
                  </li>
                  <li>
                    <strong className="block text-white mb-1 font-semibold text-base">Pickup & Delivery</strong>
                    For laptop rental in Islamabad, you can pick up directly from our physical locations in Blue Area. We also provide nationwide delivery across major cities and towns for your laptop rental Pakistan requirements.
                  </li>
                </ul>
              </div>
            </FadeIn>
          </div>
        </Container>
      </section>

      {/* Examples / Catalog Preview */}
      {products.length > 0 && (
        <section className="bg-soft-gray py-20 sm:py-24">
          <Container>
            <SectionHeading
              eyebrow="Available Options"
              title="Example Laptop Options"
              description="Some laptop models that may be available for rental. Availability remains subject to your specific rental requirement and current stock."
            />
            <div className="mt-16 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10">
              {products.map((product) => (
                <FadeIn key={product.id}>
                  {/* Reuse the existing product card for visual display */}
                  <ProductCard product={product} isRentalPreview={true} />
                </FadeIn>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* Business Summary */}
      <section className="bg-white pb-12 pt-20 sm:pb-16 sm:pt-24">
        <Container>
          <div className="mx-auto max-w-4xl text-center rounded-2xl bg-soft-gray p-8 sm:p-10">
            <h2 className="text-2xl font-bold text-navy mb-4">
              Business & Event Laptop Rental in Pakistan
            </h2>
            <p className="text-slate leading-relaxed text-sm sm:text-base">
              i.Link Systems & Solutions provides professional laptop rental services. Based in Blue Area, Islamabad, we supply equipment for events, seminars, workshops, corporate training, temporary business setups, and bulk requirements. Our indicative rental pricing ranges from PKR 1,000 to 2,500 per laptop per day. All rental requirements are handled through a custom quotation and request process rather than standard retail checkout. Customers can pick up units directly from our Islamabad location, and we also offer nationwide delivery across major cities and towns in Pakistan. Available laptop configurations cover a wide range of needs, including standard business models and high-performance options.
            </p>
          </div>
        </Container>
      </section>

      {/* FAQ Section */}
      <section className="bg-white py-20 sm:py-24">
        <Container>
          <div className="mx-auto max-w-3xl">
            <SectionHeading
              eyebrow="Questions?"
              title="Frequently Asked Questions"
              description="Common questions about our laptop rental service in Pakistan."
            />
            <div className="mt-12">
              <Accordion items={faqs} />
            </div>
          </div>
        </Container>
      </section>

      {/* Final CTA */}
      <section className="relative overflow-hidden bg-navy py-20 text-center text-white sm:py-24">
        <Container className="relative z-10">
          <FadeIn>
            <h2 className="text-3xl font-extrabold sm:text-4xl">
              Need Laptops for Your Event or Business?
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-300">
              Tell us your quantity, rental dates, location and required specifications and we&apos;ll help you find a suitable rental option.
            </p>
            <div className="mt-10 flex justify-center">
              <Button href={whatsappUrl} target="_blank" rel="noopener noreferrer" variant="primary" size="lg" className="font-bold bg-[#25D366] hover:bg-[#20b958] border-none text-white">
                Get Rental Quote on WhatsApp
              </Button>
            </div>
          </FadeIn>
        </Container>
      </section>
    </div>
  );
}
