// The rules for Google Analytics (ADR-0023). Like the conversation rules,
// this file imports nothing, so every rule can be tested on its own.

/** "allowed" or "declined", or null when the visitor hasn't chosen yet. */
export type AnalyticsChoice = "allowed" | "declined" | null;

/**
 * The only addresses the browser may contact for Google Analytics without ad
 * features. Google's guide also lists all of *.google.com; we allow only the
 * Analytics address.
 */
export const ANALYTICS_SOURCES = {
  script: ["https://www.googletagmanager.com"],
  img: ["https://www.googletagmanager.com", "https://*.google-analytics.com"],
  connect: [
    "https://www.googletagmanager.com",
    "https://*.google-analytics.com",
    "https://analytics.google.com",
  ],
};

/** The Measurement ID, or null (no Analytics at all) if it's missing or malformed. */
export function measurementId(value: string | undefined): string | null {
  const id = value?.trim() ?? "";
  return /^G-[A-Z0-9]{4,20}$/.test(id) ? id : null;
}

/**
 * What the visitor chose. Someone whose browser sends the Global Privacy
 * Control signal has already said no, so they aren't asked, but they can
 * still turn Analytics on themselves.
 */
export function readChoice(saved: string | null, privacySignal: boolean): AnalyticsChoice {
  if (saved === "allowed" || saved === "declined") return saved;
  return privacySignal ? "declined" : null;
}

/** The page's address without its query or hash, which could hold private details. */
export const pageAddress = (origin: string, path: string) => origin + path.split(/[?#]/)[0];

/** The names of Google Analytics' cookies in a document.cookie string. */
export const analyticsCookies = (cookies: string) =>
  cookies
    .split(";")
    .map((cookie) => cookie.split("=")[0].trim())
    .filter((name) => name === "_ga" || name.startsWith("_ga_"));
