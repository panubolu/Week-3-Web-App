// Google Analytics runs only after a clear yes (ADR-0023). Google's script is
// replaced with a tiny stand-in, so these checks never contact Google. The app
// must be built with NEXT_PUBLIC_GA_MEASUREMENT_ID=G-TEST000000.

import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import type { Browser } from "playwright-core";
import { APP_URL, fakeApi, openBrowser } from "./browser.ts";

const ID = "G-TEST000000";

// Sets a cookie and reports home, as the real script does.
const STAND_IN = `
  document.cookie = "_ga=test; path=/";
  fetch("https://region1.google-analytics.com/g/collect", { method: "POST", mode: "no-cors" });
`;

let browser: Browser;
before(async () => {
  browser = await openBrowser();
});
after(() => browser?.close());

/** A new visitor, with a list of every request that leaves FirstStep. */
async function visit(path: string, options: { width?: number; height?: number; privacySignal?: boolean } = {}) {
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
  await context.route(
    (url) => url.origin !== new URL(APP_URL).origin,
    (route) => {
      outside.push(new URL(route.request().url()).hostname);
      return route.fulfill({ contentType: "text/javascript", body: STAND_IN });
    },
  );
  await fakeApi(page, "first question");
  await page.goto(`${APP_URL}${path}`);
  const banner = page.getByRole("region", { name: "Can we count your visit?" });
  const cookies = async () =>
    (await context.cookies()).map(({ name }) => name).filter((name) => name.startsWith("_ga"));
  /** The addresses sent to Google as page visits. */
  const counted = () =>
    page.evaluate(() =>
      ((window as unknown as { dataLayer?: IArguments[] }).dataLayer ?? [])
        .filter((entry) => entry[0] === "event" && entry[1] === "page_view")
        .map((entry) => new URL(entry[2].page_location).pathname + new URL(entry[2].page_location).search),
    );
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
  await page.getByRole("link", { name: "Browse all", exact: true }).click();
  await page.waitForURL("**/browse");
  await page.waitForFunction(
    () => document.querySelector("h1")?.textContent === "Browse opportunities",
  );
  assert.deepEqual(await counted(), ["/", "/browse"]);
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
  await context.close();
});

test("turning it off on the Privacy page stops it and removes its cookies", async () => {
  const { context, page, outside, banner, cookies } = await visit("/privacy");
  const report = page.waitForRequest(/google-analytics\.com/);
  await banner.getByRole("button", { name: "Allow" }).click();
  await report;
  assert.deepEqual(await cookies(), ["_ga"]);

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
