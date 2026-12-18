# ADR-0020: Add a sitemap, a robots.txt and Google Search Console

## Date and status
December 17, 2026. Accepted: Preeti Anubolu merged it in PR #43 on December 17, 2026, and set up Search Console on December 18, 2026. Week 9 (SEO and AEO).

## Context
The Week 9 SEO and AEO audit (December 17, 2026) found that FirstStep has no `/sitemap.xml` and no `/robots.txt` (both return 404), and that the site is not in Google Search Console. Without Search Console there is no data on which searches show FirstStep or how often people click, so keyword performance cannot be measured. Search Console also needs a sitemap to find the pages.

Search Console offers two kinds of property:
- **Domain** needs a DNS record. FirstStep lives on `firststep-app-nine.vercel.app`, and Vercel owns `vercel.app`, so this is not possible.
- **URL prefix** can be proven with an HTML tag, `<meta name="google-site-verification" content="...">`, on the home page.

## Options
- Put the verification code straight into the code:
  - Good: simplest.
  - Bad: every change of code or Google account needs a pull request.
- Read the verification code from a Vercel setting, `GOOGLE_SITE_VERIFICATION` (chosen):
  - Good: Preeti can add or change it in Vercel without a code change; with no value, nothing is added.
  - Bad: a redeploy is needed after setting it. The value is public anyway (it is in every page), so this is about convenience, not secrecy.
- Upload Google's verification HTML file:
  - Good: also simple.
  - Bad: a file named by Google in the repo; harder to change.

## Decision
- Add `/sitemap.xml` listing the four public pages: Home, Browse, Email a person and Privacy. Sign-in is left out because it is a form, not content.
- Add `/robots.txt` that lets every crawler (search engines and AI tools) read every page, exactly as now, and points to the sitemap.
- Add the Google verification tag from `GOOGLE_SITE_VERIFICATION` when it is set.
- Use a URL-prefix property for `https://firststep-app-nine.vercel.app` in Search Console.

## Consequences
- Nothing users see changes. No new packages, scripts or network calls; the security headers are unchanged.
- Preeti sets `GOOGLE_SITE_VERIFICATION` in Vercel (Production), redeploys, clicks Verify in Search Console, and submits `sitemap.xml`.
- Search data appears after a few days, and only for searches where Google shows FirstStep.
- The site address is written once, in `src/app/site.ts`. If FirstStep moves to its own domain, change it there and add the new address in Search Console.
- Later Week 9 decisions (page descriptions, structured data, noindex, analytics) get their own ADRs.
