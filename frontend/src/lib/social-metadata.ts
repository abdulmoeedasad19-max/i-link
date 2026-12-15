import type { Metadata } from "next";
import { titleForTemplate } from "@/lib/metadata-copy";

export const SOCIAL_IMAGE_PATH = "/brand/ilink-logo.jpeg";

// Next merges nested metadata shallowly, so provide the site's existing logo
// and card type explicitly when a page supplies its own social metadata.
export function socialMetadata({ title, description, url }: { title: string; description: string; url: string }): Pick<Metadata, "openGraph" | "twitter"> {
  const socialTitle = titleForTemplate(title);
  return {
    openGraph: {
      type: "website",
      locale: "en_PK",
      siteName: "i.Link Systems & Solutions",
      title: socialTitle,
      description,
      url,
      images: [{ url: SOCIAL_IMAGE_PATH, alt: "i.Link Systems & Solutions" }],
    },
    twitter: { card: "summary_large_image", title: socialTitle, description, images: [SOCIAL_IMAGE_PATH] },
  };
}
