// The public address of FirstStep. Search engines need full addresses in
// the sitemap and robots.txt, so they point at production, never a preview.
export const SITE_URL = "https://firststep-app-nine.vercel.app";
export const SITE_NAME = "FirstStep";

/** Shown on the questions page and in llms.txt. */
export const ABOUT_FIRSTSTEP = {
  question: "What is FirstStep?",
  answer:
    "FirstStep is a free guide for people who are new to Tech Fleet. Answer three short questions, and it suggests first steps that fit your goals, experience and time.",
};

// Pages with content worth finding in search. Sign-in is a form, not
// content, so it is left out (ADR-0020).
export const PUBLIC_PAGES = ["/", "/browse", "/questions", "/talk-to-a-person", "/privacy"] as const;
