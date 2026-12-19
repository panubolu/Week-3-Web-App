import { analyticsCookies, pageAddress } from "@/domain/analytics";

type GoogleWindow = Window & { dataLayer?: unknown[] } & Record<`ga-disable-${string}`, boolean>;

const SIX_MONTHS = 60 * 60 * 24 * 182;
let loaded = false;

/** Google's script only understands the special `arguments` object, not an array. */
function gtag(...args: unknown[]): void;
function gtag() {
  const page = window as unknown as GoogleWindow;
  page.dataLayer ??= [];
  // eslint-disable-next-line prefer-rest-params
  page.dataLayer.push(arguments);
}

/** Loads Google Analytics. Call this only after the visitor chooses Allow. */
export function startAnalytics(id: string) {
  (window as unknown as GoogleWindow)[`ga-disable-${id}`] = false;
  if (loaded) return;
  loaded = true;

  gtag("consent", "default", {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  const settings = {
    // We send each page visit ourselves, without the query (see countPage).
    send_page_view: false,
    page_location: pageAddress(location.origin, location.pathname),
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    // Only this exact site can read the cookies, so we can also delete them.
    cookie_domain: "none",
    cookie_expires: SIX_MONTHS,
    cookie_flags: "SameSite=Lax;Secure",
  };
  // Google's script can ignore what "config" says. It then counts every page
  // twice, with the query, and keeps its cookies for over a year. "set" is
  // obeyed, and must come first (ADR-0023).
  gtag("set", settings);
  gtag("js", new Date());
  gtag("config", id, settings);

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
  document.head.append(script);
}

export function countPage(path: string) {
  const page_location = pageAddress(location.origin, path);
  // Also used by the events Google adds itself, such as time on page.
  gtag("set", { page_location });
  gtag("event", "page_view", { page_location });
}

/** Stops Google Analytics at once and removes its cookies. */
export function stopAnalytics(id: string) {
  (window as unknown as GoogleWindow)[`ga-disable-${id}`] = true;
  for (const name of analyticsCookies(document.cookie)) {
    document.cookie = `${name}=; path=/; max-age=0`;
    // A cookie saved with a domain is deleted only when the domain is named.
    document.cookie = `${name}=; path=/; domain=${location.hostname}; max-age=0`;
  }
}
