// Shared FAQ content — single source of truth for both the homepage FAQ
// section (src/components/sections/faq.tsx) and the standalone /faq page,
// so the two never drift out of sync. Answers must only describe
// capabilities that actually exist in the system: checkout currently
// supports COD and Easypaisa only (see checkout/actions.ts's Zod schema),
// and the Returns/RMA system (Phase 4.4.18) is a request-only workflow
// with no exchange/replacement-order fulfillment.
import type { AccordionItemData } from "@/components/ui/accordion";

export const faqs: AccordionItemData[] = [
  {
    question: "What products does i.Link sell?",
    answer:
      "i.Link Systems & Solutions sells laptops, PCs, networking gear, CCTV systems and accessories. Laptop options include new, used and refurbished models; confirm the condition of each item.",
  },
  {
    question: "What warranty applies to your products?",
    answer:
      "Warranty coverage and duration vary by product, whether new, used or refurbished. Contact our support team to confirm the applicable terms for a specific item.",
  },
  {
    question: "Do you deliver computer products across Pakistan?",
    answer:
      "i.Link delivers laptops across Pakistan. Delivery charges depend on the order and delivery requirements; contact the team to confirm the arrangements.",
  },
  {
    question: "How long does delivery take in Pakistan?",
    answer:
      "Delivery timing depends on the order and destination. Contact i.Link to discuss the expected timing for your order.",
  },
  {
    question: "What payment methods do you accept?",
    answer:
      "We currently accept Cash on Delivery (COD) and Easypaisa. You'll see both options at checkout, with your exact total calculated before you place your order.",
  },
  {
    question: "Is Cash on Delivery (COD) available?",
    answer:
      "Yes, Cash on Delivery is available and is one of our two checkout payment options, alongside Easypaisa.",
  },
  {
    question: "Can I track my order after it has been shipped?",
    answer:
      "You can see your current order status any time from My Account → Orders. A dedicated public order-tracking page is still being rolled out — in the meantime, our support team can also give you a live status update using your order number.",
  },
  {
    question: "What is your return policy?",
    answer:
      "Unused products in their original packaging can be requested for return within 7 days of delivery. Submit a return request from your order in My Account; our team reviews every request and will approve or reject it. Approval means your request has been accepted for processing — any applicable refund is handled as a separate step. See our Returns and Refund Policy pages for full details.",
  },
  {
    question: "Do you offer bulk discounts for businesses and corporate orders?",
    answer:
      "Businesses, government departments and educational institutions can share their quantity and requirements with i.Link for a quotation.",
  },
  {
    question: "Can businesses request a quotation for IT equipment?",
    answer:
      "Absolutely. Our Business Solutions team prepares custom quotations for corporate IT solutions — covering government, education and enterprise procurement — including bulk pricing and Net-30 credit terms for qualified accounts.",
  },
  {
    question: "Do you provide networking and CCTV installation services?",
    answer:
      "Contact our team to discuss installation, configuration and deployment requirements for networking and CCTV equipment.",
  },
  {
    question: "Do you sell gaming PCs, gaming laptops, and gaming components?",
    answer:
      "Yes, we stock a wide range of gaming laptops, prebuilt gaming PCs and individual components — including graphics cards, processors and cases — from brands like ASUS, MSI, HP and Dell.",
  },
  {
    question: "Do you sell laptops for business, professional, and everyday use?",
    answer:
      "Yes, alongside gaming machines we carry business laptops and professional workstations for engineering, design and content creation, plus everyday laptops for home and student use, from HP, Dell, Lenovo, ASUS and Apple.",
  },
  {
    question: "Can I get technical support after purchasing a product?",
    answer:
      "i.Link provides technical support and repair services. Minor after-sales problems are resolved without an additional charge; major repairs may incur charges. Contact the team to discuss the issue.",
  },
];

/**
 * Builds a single FAQPage JSON-LD object from the shared FAQ list. Callers
 * are responsible for rendering exactly one `<script>` per page — this
 * function does not render anything itself, so using it on both the
 * homepage section and the standalone /faq page never produces duplicate
 * JSON-LD on the same page (they're different URLs).
 */
export function buildFaqJsonLd(items: AccordionItemData[] = faqs) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}
