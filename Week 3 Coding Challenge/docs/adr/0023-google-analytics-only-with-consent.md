# ADR-0023: Use Google Analytics only for visitors who allow it

## Date and status
December 18, 2026. Preeti Anubolu approved the plan on December 18, 2026. Accepted: pull request 48 was merged on December 18, 2026. Week 9 (SEO and AEO).

## Context
The Week 9 homework asks for Google Search Console (ADR-0020) and Google Analytics. Analytics shows which pages people use and how they arrive. It also sets cookies and sends visitor data to Google, and until now FirstStep had no tracking tools at all. The Privacy page promises plain, honest answers about data, and some members are new to tech and may not expect tracking.

## Options
- Load Google Analytics for everyone:
  - Good: the most complete numbers.
  - Bad: tracks people who never agreed. Many privacy laws, such as the EU's, ask for consent first.
- Google's consent mode, which loads the script for everyone but without cookies until they agree:
  - Good: Google can estimate the missing visits.
  - Bad: still contacts Google for people who said no.
- Load nothing until the visitor chooses Allow (chosen):
  - Good: simple to explain and to test. No means nothing is sent.
  - Bad: low numbers, because many people say no or don't answer.
- An analytics tool without cookies, such as Vercel Web Analytics:
  - Good: no consent banner for cookies.
  - Bad: the homework names Google Analytics.

## Decision
- A banner asks once: "Can we count your visit?" **No thanks** and **Allow** look the same, so neither is pushed. The choice is kept in the browser, not in our database.
- Google's script loads only after Allow. A browser's Global Privacy Control signal counts as no.
- The Privacy page says what Google gets, and has a button to change the choice. Turning it off stops the counting and deletes the cookies.
- Our code sends one kind of event, a page visit, with the page's address but **without its query**. Answers, typed text, names and emails are never sent. Google adds basics itself, such as time on page, device type and approximate location.
- Advertising features are off. Cookies can be read only by this site, and last 6 months.
- There is no new package. The script is added by `src/components/analytics/google-tag.ts`.
- The Measurement ID is in `NEXT_PUBLIC_GA_MEASUREMENT_ID` in Vercel, for Production only. With no ID there is no banner, no Privacy section and no Google address in the security settings.

### Settings needed in Google Analytics
- **Enhanced measurement: off.** It can record the links people click, and the "Email" link on the Email a person page holds the member's answers. It would also count pages twice.
- **Google signals: off**, and **data retention: 2 months**, because the Privacy page says so.

### Found on the live site
The first live test, on December 18, 2026, showed that Google's script ignored the settings we gave it with `config`. For visitors who chose Allow:
- each full page load was counted twice, and the extra visit included the address's query;
- the cookies lasted 400 days, not 6 months;
- turning Analytics off stopped the counting but left the cookies behind.

Clicks on the Email link and on outside links sent nothing.

The same settings sent first with `set` are obeyed. Turning Analytics off now also deletes cookies saved with a domain. The stand-in for Google's script in the site checks now behaves like the real one did, so these checks fail if the problem comes back.

### Accessibility
The banner is the last thing on the page, so it never pushes content down. It stays at the bottom of the screen, and the page scrolls so it never hides what has keyboard focus. On very short or zoomed-in screens it doesn't stick. After a choice, a screen reader hears what was saved.

### Security
The Content Security Policy now allows `www.googletagmanager.com`, `*.google-analytics.com` and `analytics.google.com`. Google's guide also lists all of `*.google.com`, which we left out as too broad. Google's script runs with the same access as our own code, so this is a real extra trust in Google, but only for visitors who allow it.

## Consequences
- The numbers show only people who allowed it. Use them for trends, not totals.
- `site-checks/analytics.test.ts` proves on every push that nothing is sent before Allow or after No thanks. It uses a stand-in for Google's script, so after the ID is added, check on the live site that visits arrive.
- If Google changes the addresses it uses, visits may stop arriving. Check the browser's console first.
- A change to what is sent must also change the Privacy page.
- To remove Analytics, delete the ID in Vercel and redeploy.
