import assert from "node:assert/strict";
import { test } from "node:test";
import { llmsText } from "./llms-text.ts";
import { pageMetadata } from "./page-metadata.ts";
import { PUBLIC_PAGES, SITE_URL } from "./site.ts";
import { browseSchema, homeSchema, questionsSchema, toScriptJson } from "./structured-data.ts";

const page = { title: "Browse | FirstStep", description: "A list.", path: "/browse" };

test("a page's search tags and link preview say the same thing", () => {
  const metadata = pageMetadata(page);
  assert.equal(metadata.title, page.title);
  assert.equal(metadata.description, page.description);
  assert.equal(metadata.alternates?.canonical, "/browse");
  assert.equal(metadata.openGraph?.title, page.title);
  assert.equal(metadata.openGraph?.description, page.description);
  assert.equal(metadata.openGraph?.url, "/browse");
  assert.equal(metadata.twitter?.title, page.title);
});

test("the Home schema describes the website and a free app", () => {
  const [website, app] = homeSchema("What it does.")["@graph"];
  assert.equal(website["@type"], "WebSite");
  assert.equal(website.url, SITE_URL);
  assert.equal(app["@type"], "WebApplication");
  assert.equal(app.isAccessibleForFree, true);
});

test("the Browse schema lists every opportunity in order", () => {
  const { mainEntity } = browseSchema("A list.", [
    { title: "First", expected: "Do this.", url: "https://example.org/1" },
    { title: "Second", expected: "Do that.", url: "https://example.org/2" },
  ]);
  assert.equal(mainEntity.numberOfItems, 2);
  assert.deepEqual(
    mainEntity.itemListElement.map(({ position, item }) => [position, item.name, item.url]),
    [
      [1, "First", "https://example.org/1"],
      [2, "Second", "https://example.org/2"],
    ],
  );
});

test("the questions schema pairs each question with its answer", () => {
  const { mainEntity } = questionsSchema("Answers.", [{ question: "Is it free?", answer: "Yes." }]);
  assert.deepEqual(mainEntity, [
    { "@type": "Question", name: "Is it free?", acceptedAnswer: { "@type": "Answer", text: "Yes." } },
  ]);
});

test("llms.txt lists every public page, and gives each answer its source", () => {
  const questions = [
    { question: "Is it free?", answer: "Yes.", link: { url: "https://example.org/cost" } },
    { question: "Is it fun?", answer: "Also yes.", link: null },
  ];
  const text = llmsText({ questions, opportunities: [{ title: "First", expected: "Do this.", url: "https://example.org/1" }] });
  assert.match(text, /^# FirstStep\n\n> FirstStep is/);
  for (const path of PUBLIC_PAGES) assert.ok(text.includes(`(${SITE_URL}${path})`), path);
  assert.ok(text.includes("### Is it free?\n\nYes.\n\nSource: https://example.org/cost"));
  assert.ok(text.includes("### Is it fun?\n\nAlso yes.\n\n## Tech Fleet opportunities"));
  assert.ok(text.includes("- [First](https://example.org/1): Do this."));
  assert.ok(!llmsText({ questions, opportunities: [] }).includes("opportunities\n\n-"));
});

test("schema text can't break out of its script tag", () => {
  const data = { name: "</script><script>alert(1)</script>" };
  const json = toScriptJson(data);
  assert.ok(!json.includes("<"));
  assert.deepEqual(JSON.parse(json), data);
});
