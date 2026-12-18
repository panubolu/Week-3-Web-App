// The public address of FirstStep. Search engines need full addresses in
// the sitemap and robots.txt, so they point at production, never a preview.
export const SITE_URL = "https://firststep-app-nine.vercel.app";
export const SITE_NAME = "FirstStep";

// Pages with content worth finding in search. Sign-in is a form, not
// content, so it is left out (ADR-0020).
export const PUBLIC_PAGES = ["/", "/browse", "/talk-to-a-person", "/privacy"] as const;
