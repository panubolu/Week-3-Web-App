import type { MetadataRoute } from "next";
import { SITE_URL } from "./site";

// Served at /robots.txt. Every crawler, search engines and AI tools alike,
// may read every page, as before; this only tells them where the sitemap is.
// Nothing private is in the page HTML (answers load after sign-in checks).
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
