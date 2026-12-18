# ADR-0022: Check SEO, AEO and accessibility on every push

## Date and status
December 18, 2026. Proposed by Claude for Preeti Anubolu to accept. Week 9 (SEO and AEO).

## Context
Week 9 fixed page descriptions, link previews, schema, the sitemap and field contrast (ADR-0020, ADR-0021, PR #44). Nothing stopped a later change from undoing them: the CI pipeline (ADR-0018) checked code, tests and headings, but never opened the app in a browser. The homework asks for CI checks for both accessibility and SEO/AEO.

## Options
- Lighthouse CI, with a minimum score:
  - Good: well known, and gives one score for each area.
  - Bad: brings in many packages. A score can stay high while one page loses its description, and its accessibility part uses only some of axe's rules.
- Playwright's test runner with axe:
  - Good: popular, with good reports.
  - Bad: a second test runner to learn, and it usually downloads its own browsers.
- Node's own test runner, with `playwright-core` and `@axe-core/playwright` (chosen):
  - Good: the same test runner as our other tests, two small development packages, and it uses the Chrome already on GitHub's machine. Each failure names the page and the problem.
  - Bad: we write the SEO rules ourselves.

## Decision
A seventh CI check, **SEO, AEO and accessibility**, builds and starts the app, then runs `npm run test:site`.

**SEO and AEO** (`site-checks/seo.test.ts`), with JavaScript off, as many AI crawlers see it:
- Each public page has one h1, its own title and description of a sensible length, the right canonical address, a link preview, and enough text to read.
- Every page is either in `PUBLIC_PAGES` or asks to stay out of search.
- Home and Browse have their schema, and Browse's schema matches the cards on the page.
- The sitemap, `robots.txt`, preview picture and links between pages work.

**Accessibility** (`site-checks/accessibility.test.ts`), in Chrome:
- axe finds no WCAG 2.2 A or AA problems on 9 screens, including results, server errors, the delete dialog and the 404 page.
- No screen scrolls sideways at 320 px.
- Field borders have at least 3:1 contrast. axe doesn't check this, and the Week 9 audit found it failing.
- Every control on Home can be reached with the Tab key and shows focus.

### Security
- Every `/api` call from the browser gets a made-up answer, so the checks need no keys and never reach Supabase or Claude.
- Both packages are development-only and pinned to exact versions that were more than two weeks old. Neither runs a script when installed.
- The job keeps the workflow's read-only permission and doesn't keep the GitHub token after checkout.

## Consequences
- A change that removes a description, breaks the schema or lowers contrast turns the pull request red.
- Automatic tools can't find every accessibility problem. A person still needs to test with a keyboard and a screen reader, and run WAVE.
- These checks don't measure speed, because timings on GitHub's machines vary. Use PageSpeed Insights on the live site.
- The answers the chat gets are made up here, so if the shape of `/api/session` changes, update `site-checks/browser.ts`.
- To run them locally: `npm run build`, then `npm start`, then `npm run test:site` in a second terminal. Chrome must be installed.
