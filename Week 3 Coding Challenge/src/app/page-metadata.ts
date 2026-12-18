import type { Metadata } from "next";
import { SITE_NAME } from "./site.ts";

// The link-preview picture made by opengraph-image.tsx.
const PREVIEW_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "FirstStep: find your first step in Tech Fleet",
};

/**
 * Search and link-preview tags for one public page (ADR-0021). Next.js
 * replaces the whole openGraph block when a page sets its own, so every page
 * builds the full set here. Paths become full addresses through metadataBase.
 */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_US",
      title,
      description,
      url: path,
      images: [PREVIEW_IMAGE],
    },
    twitter: { card: "summary_large_image", title, description, images: [PREVIEW_IMAGE] },
  };
}
