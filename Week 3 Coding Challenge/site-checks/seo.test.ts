// SEO and AEO checks on the running app (ADR-0022). JavaScript is turned off,
// so these see what a crawler that doesn't run JavaScript sees.

import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";
import type { Browser, BrowserContext } from "playwright-core";
import { PUBLIC_PAGES, SITE_URL } from "../src/app/site.ts";
import { APP_URL, content, openBrowser } from "./browser.ts";

const addressOf = (path: string) => (path === "/" ? SITE_URL : `${SITE_URL}${path}`);

let browser: Browser;
let crawler: BrowserContext;

before(async () => {
  browser = await openBrowser();
  crawler = await browser.newContext({ javaScriptEnabled: false });
});
after(() => browser?.close());

/** What the page's HTML tells a crawler. */
async function read(path: string) {
  const page = await crawler.newPage();
  const response = await page.goto(`${APP_URL}${path}`);
  const contents = (selector: string) =>
    page.locator(selector).evaluateAll((tags) => tags.map((tag) => tag.getAttribute("content") ?? ""));
  const facts = {
    status: response?.status(),
    title: await page.title(),
    descriptions: await contents('meta[name="description"]'),
    robots: [...(await contents('meta[name="robots"]')), response?.headers()["x-robots-tag"] ?? ""].join(" "),
    canonicals: await page
      .locator('link[rel="canonical"]')
      .evaluateAll((tags) => tags.map((tag) => tag.getAttribute("href"))),
    previewTitle: (await contents('meta[property="og:title"]'))[0],
    previewDescription: (await contents('meta[property="og:description"]'))[0],
    previewImage: (await contents('meta[property="og:image"]'))[0],
    h1Count: await page.locator("h1").count(),
    mainText: await page.locator("main").innerText(),
    links: await page
      .locator('a[href^="/"]')
      .evaluateAll((tags) => tags.map((tag) => tag.getAttribute("href") ?? "")),
    // JSON.parse throws, and fails the check, if the schema isn't valid JSON.
    schemas: (await page.locator('script[type="application/ld+json"]').allTextContents()).map((text) =>
      JSON.parse(text),
    ),
  };
  await page.close();
  return facts;
}

for (const path of PUBLIC_PAGES) {
  test(`${path} can be found, and describes itself`, async () => {
    const page = await read(path);
    assert.equal(page.status, 200);
    assert.doesNotMatch(page.robots, /noindex|none/i, "a public page must not ask to be left out of search");
    assert.ok(page.title.length >= 10 && page.title.length <= 65, `title is ${page.title.length} characters`);
    assert.equal(page.descriptions.length, 1, "exactly one description");
    const { length } = page.descriptions[0];
    assert.ok(length >= 50 && length <= 160, `description is ${length} characters, not 50 to 160`);
    assert.deepEqual(page.canonicals, [addressOf(path)]);
    assert.equal(page.h1Count, 1, "exactly one h1");
    assert.equal(page.previewTitle, page.title);
    assert.equal(page.previewDescription, page.descriptions[0]);
    assert.equal(page.previewImage, `${SITE_URL}/opengraph-image`);
    assert.ok(page.mainText.length >= 120, `only ${page.mainText.length} characters to read without JavaScript`);
  });
}

test("no two public pages share a title or description", async () => {
  const pages = await Promise.all(PUBLIC_PAGES.map(read));
  assert.equal(new Set(pages.map((page) => page.title)).size, pages.length);
  assert.equal(new Set(pages.map((page) => page.descriptions[0])).size, pages.length);
});

test("every page is either listed as public or asks to stay out of search", async () => {
  const appFolder = fileURLToPath(new URL("../src/app", import.meta.url));
  const routes = readdirSync(appFolder, { recursive: true, encoding: "utf8" })
    .map((file) => `/${file.replaceAll("\\", "/")}`)
    .filter((file) => file.endsWith("/page.tsx"))
    .map((file) => file.replace(/\/page\.tsx$/, "") || "/");
  assert.ok(routes.includes("/sign-in"), "found the pages");
  for (const path of PUBLIC_PAGES) assert.ok(routes.includes(path), `${path} is listed but has no page`);
  for (const path of routes.filter((route) => !(PUBLIC_PAGES as readonly string[]).includes(route))) {
    assert.match((await read(path)).robots, /noindex/, `add ${path} to PUBLIC_PAGES, or give it noindex`);
  }
});

test("a missing page returns 404 and stays out of search", async () => {
  const page = await read("/this-page-does-not-exist");
  assert.equal(page.status, 404);
  assert.match(page.robots, /noindex/);
});

test("the Home schema says what FirstStep is", async () => {
  const [schema] = (await read("/")).schemas;
  const types = schema["@graph"].map((item: { "@type": string }) => item["@type"]);
  assert.deepEqual(types, ["WebSite", "WebApplication"]);
});

test("the Browse schema lists the same opportunities as the page", async () => {
  const { schemas, mainText } = await read("/browse");
  const listed = schemas[0].mainEntity.itemListElement.map((entry: { item: { name: string } }) => entry.item.name);
  assert.deepEqual(listed, content.opportunities.map((item) => item.title));
  for (const title of listed) assert.ok(mainText.includes(title), `"${title}" is in the schema but not on the page`);
});

test("the questions page answers every public question, and its schema says the same", async () => {
  const { schemas, mainText } = await read("/questions");
  assert.equal(schemas[0]["@type"], "FAQPage");
  const inSchema: { name: string; acceptedAnswer: { text: string } }[] = schemas[0].mainEntity;
  const approved = content.faq.filter((entry) => entry.page);
  assert.ok(approved.length >= 5, `only ${approved.length} public questions`);
  for (const { page, answer } of approved) {
    assert.equal(inSchema.find(({ name }) => name === page!.question)?.acceptedAnswer.text, answer);
  }
  for (const { name, acceptedAnswer } of inSchema) {
    assert.ok(mainText.includes(name), `"${name}" is in the schema but not on the page`);
    assert.ok(mainText.includes(acceptedAnswer.text), `the answer to "${name}" is not on the page`);
  }
});

test("llms.txt is plain text, and has the approved answers", async () => {
  const response = await fetch(`${APP_URL}/llms.txt`);
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/plain/);
  const text = await response.text();
  for (const entry of content.faq) assert.equal(text.includes(entry.answer), Boolean(entry.page));
  for (const { url } of content.opportunities) assert.ok(text.includes(url), `${url} is missing`);
});

test("the sitemap lists exactly the public pages", async () => {
  const response = await fetch(`${APP_URL}/sitemap.xml`);
  assert.equal(response.status, 200);
  const listed = [...(await response.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(([, address]) => address);
  assert.deepEqual(listed.sort(), PUBLIC_PAGES.map(addressOf).sort());
});

test("robots.txt lets search engines and AI tools in, and points to the sitemap", async () => {
  const text = await (await fetch(`${APP_URL}/robots.txt`)).text();
  assert.match(text, /^User-Agent: \*$/im);
  assert.doesNotMatch(text, /^Disallow:\s*\S/im, "nothing is blocked (ADR-0020)");
  assert.ok(text.includes(`Sitemap: ${SITE_URL}/sitemap.xml`));
});

test("the link-preview picture loads", async () => {
  const response = await fetch(`${APP_URL}/opengraph-image`);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("content-type"), "image/png");
});

test("links between pages are not broken", async () => {
  const pages = await Promise.all(PUBLIC_PAGES.map(read));
  for (const link of new Set(pages.flatMap((page) => page.links))) {
    assert.equal((await fetch(`${APP_URL}${link}`)).status, 200, `${link} is broken`);
  }
});
