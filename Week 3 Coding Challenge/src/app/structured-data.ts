import { SITE_NAME, SITE_URL } from "./site.ts";

// Schema.org data that tells search engines and AI tools what a page is
// (ADR-0021). Only describe what visitors can see on that page.

const WEBSITE_ID = `${SITE_URL}/#website`;

/** Home: the website, and the free tool on it. */
export function homeSchema(description: string) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        name: SITE_NAME,
        url: SITE_URL,
        description,
        inLanguage: "en",
      },
      {
        "@type": "WebApplication",
        "@id": `${SITE_URL}/#app`,
        name: SITE_NAME,
        url: SITE_URL,
        description,
        applicationCategory: "EducationalApplication",
        operatingSystem: "Any",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@type": "Organization", name: "Tech Fleet", url: "https://techfleet.org" },
      },
    ],
  };
}

type ListedOpportunity = { title: string; expected: string; url: string };

/** Browse: the list of opportunities, in the same words as the cards. */
export function browseSchema(description: string, opportunities: ListedOpportunity[]) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Browse opportunities",
    url: `${SITE_URL}/browse`,
    description,
    inLanguage: "en",
    isPartOf: { "@type": "WebSite", "@id": WEBSITE_ID, name: SITE_NAME, url: SITE_URL },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: opportunities.length,
      itemListElement: opportunities.map((opportunity, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "WebPage",
          name: opportunity.title,
          description: opportunity.expected,
          url: opportunity.url,
        },
      })),
    },
  };
}

/** Questions: the same questions and answers as the page. */
export function questionsSchema(description: string, questions: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    name: "Common questions about Tech Fleet",
    url: `${SITE_URL}/questions`,
    description,
    inLanguage: "en",
    isPartOf: { "@type": "WebSite", "@id": WEBSITE_ID, name: SITE_NAME, url: SITE_URL },
    mainEntity: questions.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };
}

/**
 * Text that is safe to place inside a <script> tag. Without this, a "</script>"
 * in the content could end the tag early and run as HTML (XSS).
 */
export function toScriptJson(data: object): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
