import type { Metadata } from "next";
import Link from "next/link";
import PolicyPage, { PolicyH2, PolicyP, PolicyList } from "@/components/sections/policy-page";

const canonicalPath = "/policies/warranty";

export const metadata: Metadata = {
  title: "Warranty Policy",
  description:
    "Information about product-specific warranty terms for purchases from i.Link Systems & Solutions.",
  alternates: { canonical: canonicalPath },
  openGraph: {
    type: "website",
    title: "Warranty Policy",
    description: "Information about product-specific warranty terms for purchases from i.Link Systems & Solutions.",
    url: canonicalPath,
  },
  twitter: {
    card: "summary",
    title: "Warranty Policy",
    description: "Information about product-specific warranty terms for purchases from i.Link Systems & Solutions.",
  },
};

export default function WarrantyPolicyPage() {
  return (
    <PolicyPage
      eyebrow="Policies"
      title="Warranty Policy"
      description="Warranty coverage varies by product. Contact us to confirm the applicable terms."
      lastUpdated="August 20, 2026"
    >
      <PolicyP>
        i.Link Systems &amp; Solutions supplies genuine products sourced from official distributors.
        Warranty coverage varies by product, whether new, used or refurbished. Contact us to
        confirm the applicable terms for a specific product.
      </PolicyP>

      <PolicyH2>Warranty Duration &amp; Coverage</PolicyH2>
      <PolicyP>
        Warranty duration and coverage vary by product, brand and category. There is no single
        warranty period that applies to every item we sell. Applicable warranty terms are documented
        on the purchase invoice. Customers can contact our support team to confirm warranty coverage
        before purchasing. For an existing order, please provide your order number so we can review
        the applicable details.
      </PolicyP>

      <PolicyH2>How Warranty Claims Work</PolicyH2>
      <PolicyP>
        If you experience a fault with a product, contact i.Link&apos;s support team first. We will
        review the applicable warranty and purchase terms and advise you on the appropriate next
        step for your specific product. Where a manufacturer warranty applies, we will guide you
        through the relevant claim process.
      </PolicyP>

      <PolicyH2>What This Policy Doesn&rsquo;t Cover</PolicyH2>
      <PolicyList>
        <li>Damage caused by misuse, accidents, or unauthorized repair attempts.</li>
        <li>Normal wear and tear.</li>
        <li>Products purchased outside of i.Link Systems &amp; Solutions.</li>
      </PolicyList>
      <PolicyP>
        This is separate from our{" "}
        <Link href="/returns" className="font-semibold text-royal hover:text-royal-600">
          Returns
        </Link>{" "}
        process, which covers eligible unused products within 7 days of delivery. Defective
        products, including defects reported after seven days, are reviewed case by case according
        to applicable warranty and purchase terms. This does not affect any other applicable
        customer rights or existing obligations.
      </PolicyP>

      <PolicyH2>Contact Us</PolicyH2>
      <PolicyP>
        For a warranty question about a specific product or order, please{" "}
        <Link href="/support" className="font-semibold text-royal hover:text-royal-600">
          contact our support team
        </Link>
        .
      </PolicyP>
    </PolicyPage>
  );
}
