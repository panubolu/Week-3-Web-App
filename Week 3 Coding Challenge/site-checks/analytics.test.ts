// Google Analytics runs only after a clear yes (ADR-0023). Google's script is
// replaced with a tiny stand-in, so these checks never contact Google. The app
// must be built with NEXT_PUBLIC_GA_MEASUREMENT_ID=G-TEST000000.

import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import type { Browser } from "playwright-core";
import { APP_URL, fakeApi, openBrowser } from "./browser.ts";

const ID = "G-TEST000000";

// Behaves as the real script did on the live site on December 18, 2026: it
// obeys "set" and ignores "config". Without our settings it also sends a visit
// of its own with the full address, and keeps its cookies for 400 days.
const STAND_IN = `
  const settings = Object.assign({}, ...dataLayer.filter((entry) => entry[0] === "set").map((entry) => entry[1]));
  document.cookie = "_ga=test; path=/; max-age=" + (settings.cookie_expires ?? 34560000) +
    (settings.cookie_domain === "none" ? "" : "; domain=" + location.hostname);
  const report = (address) =>
    fetch("https://region1.google-analytics.com/g/collect?dl=" + encodeURIComponent(address), { method: "POST", mode: "no-cors" });
  const read = (entry) => entry[0] === "event" && report(entry[2].page_location);
  if (settings.send_page_view !== false) report(location.href);
  dataLayer.forEach(read);
  const push = dataLayer.push.bind(dataLayer);
  dataLayer.push = (entry) => { read(entry); return push(entry); };
`;

let browser: Browser;
before(async () => {
  browser = await openBrowser();
});
after(() => browser?.close());

/** A new visitor, with a list of every request that leaves FirstStep. */
async function visit(path: string, options: { width?: number; height?: number; privacySignal?: boolean; site?: string } = {}) {
  const site = options.site ?? APP_URL;
  const context = await browser.newContext({
    reducedMotion: "reduce",
    viewport: { width: options.width ?? 1280, height: options.height ?? 800 },
  });
  if (options.privacySignal) {
    await context.addInitScript(() =>
      Object.defineProperty(Navigator.prototype, "globalPrivacyControl", { get: () => true }),
    );
  }
  const page = await context.newPage();
  const outside: string[] = [];
  /** The addresses Google received as page visits. */
  const counted: string[] = [];
  await context.route(
    (url) => url.origin !== new URL(site).origin,
    (route) => {
      const url = new URL(route.request().url());
      outside.push(url.hostname);
      const visited = url.searchParams.get("dl");
      if (visited) counted.push(visited.replace(site, ""));
      return route.fulfill({ contentType: "text/javascript", body: STAND_IN });
    },
  );
  await fakeApi(page, "first question");
  await page.goto(`${site}${path}`);
  const banner = page.getByRole("region", { name: "Can we count your visit?" });
  const cookies = async () =>
    (await context.cookies()).map(({ name }) => name).filter((name) => name.startsWith("_ga"));
  return { context, page, outside, banner, cookies, counted };
}

test("nothing goes to Google before the visitor chooses", async () => {
  const { context, page, outside, banner, cookies } = await visit("/");
  await banner.waitFor();
  await page.waitForLoadState("networkidle");
  assert.deepEqual(outside, []);
  assert.deepEqual(await cookies(), []);
  await context.close();
});

test("No thanks sends nothing, and is remembered", async () => {
  const { context, page, outside, banner, cookies } = await visit("/");
  await banner.getByRole("button", { name: "No thanks" }).click();
  await banner.waitFor({ state: "detached" });
  await page.reload();
  await page.getByText("What are you looking for?").first().waitFor();
  await page.waitForLoadState("networkidle");
  assert.equal(await banner.count(), 0);
  assert.deepEqual(outside, []);
  assert.deepEqual(await cookies(), []);
  await context.close();
});

test("Allow counts each page once, without the query, and with ads off", async () => {
  const { context, page, outside, banner, counted } = await visit("/?private=yes");
  const report = page.waitForRequest(/google-analytics\.com/);
  await banner.getByRole("button", { name: "Allow" }).click();
  // Getting this far also proves the security settings let Analytics work.
  await report;
  const second = page.waitForRequest(/google-analytics\.com.*browse/);
  await page.getByRole("link", { name: "Browse all", exact: true }).click();
  await second;
  await page.waitForFunction(
    () => document.querySelector("h1")?.textContent === "Browse opportunities",
  );
  assert.deepEqual(counted, ["/", "/browse"]);
  assert.deepEqual([...new Set(outside)].sort(), ["region1.google-analytics.com", "www.googletagmanager.com"]);

  const settings = await page.evaluate(() =>
    (window as unknown as { dataLayer: IArguments[] }).dataLayer.map((entry) => [...entry]),
  );
  const consent = settings.find(([name]) => name === "consent")![2];
  assert.equal(consent.ad_storage, "denied");
  assert.equal(consent.ad_user_data, "denied");
  assert.equal(consent.ad_personalization, "denied");
  const config = settings.find(([name]) => name === "config")![2];
  assert.equal(config.allow_google_signals, false);
  assert.ok(!JSON.stringify(settings).includes("private=yes"), "the query reached Google");

  // The Privacy page promises 6 months.
  const cookie = (await context.cookies()).find(({ name }) => name === "_ga")!;
  const days = (cookie.expires - Date.now() / 1000) / 86400;
  assert.ok(days > 180 && days < 184, `the cookie lasts ${Math.round(days)} days`);
  await context.close();
});

test("turning it off on the Privacy page stops it and removes its cookies", async () => {
  const { context, page, outside, banner, cookies } = await visit("/privacy", {
    // Plain "localhost" treats cookies with a domain differently from a real site.
    site: APP_URL.replace("//localhost", "//firststep.localhost"),
  });
  const report = page.waitForRequest(/google-analytics\.com/);
  await banner.getByRole("button", { name: "Allow" }).click();
  await report;
  assert.deepEqual(await cookies(), ["_ga"]);
  // The first live version saved cookies with a domain. They must go too.
  await page.evaluate(() => {
    document.cookie = `_ga_OLD=test; path=/; domain=${location.hostname}`;
  });
  assert.equal((await cookies()).length, 2);

  await page.getByRole("button", { name: "Turn off Google Analytics" }).click();
  await page.getByText("Google Analytics is off in this browser.").waitFor();
  assert.deepEqual(await cookies(), []);
  const stopped = await page.evaluate(
    (id) => (window as unknown as Record<string, boolean>)[`ga-disable-${id}`],
    ID,
  );
  assert.equal(stopped, true);

  outside.length = 0;
  await page.reload();
  await page.waitForLoadState("networkidle");
  assert.deepEqual(outside, []);
  await context.close();
});

test("a browser privacy signal counts as no, without asking", async () => {
  const { context, page, outside, banner } = await visit("/", { privacySignal: true });
  await page.getByText("What are you looking for?").first().waitFor();
  await page.waitForLoadState("networkidle");
  assert.equal(await banner.count(), 0);
  assert.deepEqual(outside, []);
  await context.close();
});

test("the banner never hides what has keyboard focus (WCAG 2.4.11)", async () => {
  const { context, page, banner } = await visit("/", { width: 320, height: 640 });
  await banner.waitFor();
  await page.getByText("What are you looking for?").first().waitFor();
  const controls = await page.locator("a[href]:visible, button:visible, input:visible").count();
  let checked = 0;
  for (let press = 0; press < controls; press++) {
    await page.keyboard.press("Tab");
    const hidden = await page.evaluate(() => {
      const focused = document.activeElement as HTMLElement;
      const bar = document.querySelector("section[aria-labelledby=analytics-heading]")!;
      if (bar.contains(focused)) return null;
      return focused.getBoundingClientRect().bottom > bar.getBoundingClientRect().top
        ? focused.innerText || focused.id
        : "";
    });
    if (hidden === null) continue;
    checked++;
    assert.equal(hidden, "", "this control is behind the banner");
  }
  assert.ok(checked >= 8, `only ${checked} controls were checked`);
  await context.close();
});

test("the banner stays in the page flow on very short screens", async () => {
  const { context, banner } = await visit("/privacy", { width: 320, height: 256 });
  await banner.waitFor();
  assert.equal(await banner.evaluate((element) => getComputedStyle(element).position), "static");
  await context.close();
});
