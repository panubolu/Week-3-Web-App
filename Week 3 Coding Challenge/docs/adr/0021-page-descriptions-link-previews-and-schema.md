# ADR-0021: Add page descriptions, link previews and Schema.org data

## Date and status
December 18, 2026. Proposed by Claude for Preeti Anubolu to accept. Week 9 (SEO and AEO).

## Context
The Week 9 audit found that search engines and AI tools had little to read on FirstStep:
- Every page shared one description, so search results couldn't tell them apart.
- There was no canonical address, no link preview and no Schema.org data.
- Home's text arrives through JavaScript. Crawlers that don't run JavaScript, which includes many AI crawlers, saw only a heading and "Getting things ready...".
- The sign-in page, which is a form, could appear in search results.

## Options
For telling AI tools and search engines what a page is:
- Plain page text only:
  - Good: nothing new to maintain.
  - Bad: machines must guess what FirstStep is, and the homework asks for schema.
- Schema.org data as JSON-LD inside the page (chosen):
  - Good: the format Google and Next.js recommend; built from the approved content file, so it can't drift from the cards.
  - Bad: must be written as raw text in a `<script>` tag, which needs care (see Security below).
- A schema package such as `schema-dts`:
  - Good: checks the field names while coding.
  - Bad: another dependency for two small objects.

For Home's text:
- Build the whole conversation on the server:
  - Good: crawlers see everything.
  - Bad: a large change to how progress loads (ADR-0005, ADR-0008).
- One short introduction in the page's HTML (chosen):
  - Good: small, and it also tells visitors what FirstStep does while the questions load.
  - Bad: it partly repeats the welcome message.

## Decision
- Each public page gets its own title, description, canonical address and link preview, built by one helper, `src/app/page-metadata.ts`.
- One preview picture is made at build time by `src/app/opengraph-image.tsx`.
- Home describes a `WebSite` and a free `WebApplication`. Browse describes a `CollectionPage` listing the opportunities.
- Schema only describes what visitors can see on that page. So the typed-question answers (FAQ) are not marked up, because no page shows them, and the Email a person page has no schema, so a member's name and email aren't put in a machine-readable form.
- Home gets one introduction paragraph in the HTML.
- Sign-in asks search engines not to list it (`noindex`). It stays crawlable, because a page blocked in `robots.txt` can't show that request.

### Security
JSON-LD needs React's `dangerouslySetInnerHTML`, which the Security skill says to avoid. It is used in one component, `JsonLd.tsx`, only with our own approved content and never with anything a member typed. Every `<` is written as `\u003c`, so the content can't close the tag and run as code. A test proves this.

## Consequences
- New public pages should use `pageMetadata`, and be added to `PUBLIC_PAGES` in `src/app/site.ts`.
- When an opportunity changes in the content file, the Browse schema changes with it.
- Schema helps machines understand FirstStep. It does not promise a higher rank or a special search result.
- If FirstStep moves to its own domain, all these addresses follow `SITE_URL`.
- Automatic CI checks for these tags come in a later ADR.
