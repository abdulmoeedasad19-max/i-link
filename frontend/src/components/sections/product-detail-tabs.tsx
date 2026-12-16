"use client";

// Customer Product Page redesign. Both panels' content is already fully
// resolved server-side by the parent page (Description is plain text;
// Reviews is <ProductReviews>, a Server Component that does its own
// auth/data fetching) and passed in as children — this component only
// owns which one is currently visible. Both stay mounted (toggled via
// the `hidden` attribute, not conditional rendering) so switching tabs
// never re-fetches anything and never discards in-progress state in the
// review form.
import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export default function ProductDetailTabs({
  description,
  reviews,
  reviewCount,
  preserveOwnerReview = false,
}: {
  description: ReactNode;
  reviews: ReactNode;
  reviewCount: number;
  preserveOwnerReview?: boolean;
}) {
  const [active, setActive] = useState<"description" | "reviews">("description");
  const descriptionRef = useRef<HTMLButtonElement>(null);
  const reviewsRef = useRef<HTMLButtonElement>(null);

  function onTabKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (preserveOwnerReview) return;
    let next: "description" | "reviews";
    if (event.key === "Home") next = "description";
    else if (event.key === "End") next = "reviews";
    else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      next = active === "description" ? "reviews" : "description";
    } else return;
    event.preventDefault();
    setActive(next);
    (next === "description" ? descriptionRef : reviewsRef).current?.focus();
  }

  return (
    <div className="mt-16">
      {!preserveOwnerReview && <h2 id="product-details-heading" className="sr-only">Product details</h2>}
      <div role="tablist" aria-label="Product details" className="flex gap-8 border-b border-light-gray">
        <button
          type="button"
          role="tab"
          id="tab-description"
          ref={descriptionRef}
          aria-selected={active === "description"}
          aria-controls="panel-description"
          tabIndex={preserveOwnerReview ? undefined : active === "description" ? 0 : -1}
          onKeyDown={onTabKeyDown}
          onClick={() => setActive("description")}
          className={`-mb-px border-b-2 px-1 pb-3.5 text-sm font-bold transition-colors ${
            active === "description" ? "border-royal text-navy" : "border-transparent text-slate hover:text-navy"
          }`}
        >
          Description
        </button>
        <button
          type="button"
          role="tab"
          id="tab-reviews"
          ref={reviewsRef}
          aria-selected={active === "reviews"}
          aria-controls="panel-reviews"
          tabIndex={preserveOwnerReview ? undefined : active === "reviews" ? 0 : -1}
          onKeyDown={onTabKeyDown}
          onClick={() => setActive("reviews")}
          className={`-mb-px border-b-2 px-1 pb-3.5 text-sm font-bold transition-colors ${
            active === "reviews" ? "border-royal text-navy" : "border-transparent text-slate hover:text-navy"
          }`}
        >
          Reviews{reviewCount > 0 ? ` (${reviewCount})` : ""}
        </button>
      </div>

      <div id="panel-description" role="tabpanel" aria-labelledby="tab-description" tabIndex={preserveOwnerReview ? undefined : 0} hidden={active !== "description"} className="pt-8">
        {description}
      </div>
      <div id="panel-reviews" role="tabpanel" aria-labelledby="tab-reviews" tabIndex={preserveOwnerReview ? undefined : 0} hidden={active !== "reviews"} className="pt-8">
        {reviews}
      </div>
    </div>
  );
}
