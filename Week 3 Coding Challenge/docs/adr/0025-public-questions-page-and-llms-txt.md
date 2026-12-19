# ADR-0025: Add a public questions page and an llms.txt

## Date and status
December 19, 2026. Preeti Anubolu asked for a draft on December 19, 2026. Accepted when the pull request is merged. Week 9 (SEO and AEO).

## Context
The Week 9 audit found two gaps. FirstStep had approved answers to common questions, but only inside the chat, so search engines and AI tools never saw them. It also had no `llms.txt`, a short text file that describes a site for AI tools.

## Options
- Put the questions on Home:
  - Good: no extra page.
  - Bad: Home has one task, the three questions. More text would get in its way, most of all on a phone.
- A separate page, linked in the footer of every page (chosen):
  - Good: one page about one thing, with its own title, description and schema.
  - Bad: one more page to keep up to date.
- Write new answers for the page:
  - Good: could be written for search.
  - Bad: the page and the chat could say different things.

## Decision
- `/questions` shows five of the approved answers from `content/opportunities.json`, the same text the chat uses. An answer is public only if it has a `page` entry with a question and a last-checked date.
- The answer about the chances of being accepted stays in the chat only. It is written as a reply to one person.
- "What is FirstStep?" is new text, in `src/app/site.ts`.
- The page has `FAQPage` schema with the same words as the page.
- `/llms.txt` is built from the same content: what FirstStep is, its pages, the questions with their sources, and the opportunities.

## Consequences
- Changing an answer in the content file changes the chat, the page, the schema and `llms.txt` together.
- The page shows the oldest last-checked date. Re-check the answers at least once a month and update `lastVerified`.
- Google shows FAQ results in search for few sites, so don't expect them. The schema is there for AI tools and other search engines.
- It isn't proven that AI tools use `llms.txt`. It costs almost nothing to keep, because it is built from the content.
- Bots that Vercel hasn't verified are challenged at `llms.txt` too (ADR-0024).
