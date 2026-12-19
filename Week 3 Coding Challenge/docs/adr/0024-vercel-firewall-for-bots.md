# ADR-0024: Use Vercel's firewall to allow AI bots and stop bad ones

## Date and status
December 19, 2026. Preeti Anubolu set it up on December 18 and 19, 2026. Accepted when the pull request is merged. Week 9 (SEO and AEO).

## Context
The Week 9 homework asks for Cloudflare settings that allow AI bots and block malicious ones. Cloudflare protects a site by managing its domain. FirstStep uses a free `vercel.app` address, which belongs to Vercel, so Cloudflare can't be put in front of it. On December 18, 2026 the teacher agreed to use Vercel's firewall instead.

Search engines and AI tools must still reach FirstStep, or the rest of the Week 9 work has no effect.

## Options
- Buy a domain and use Cloudflare:
  - Good: matches the homework word for word.
  - Bad: costs money every year, and adds a second service in front of Vercel.
- Vercel's firewall (chosen):
  - Good: free on our plan, already in front of the app, and changes apply without a new deployment.
  - Bad: only three custom rules on the free plan, and the settings live in Vercel, not in this repository.
- robots.txt only:
  - Good: already in place (ADR-0020).
  - Bad: only a request. Bad bots ignore it.

## Decision
| Setting in Vercel | Value | Why |
|---|---|---|
| AI Bots ruleset (AI Crawlers, AI Assistants) | Off, so they are allowed | AI tools can read FirstStep and suggest it |
| Bot Protection | Challenge | Programs that are not browsers must pass a check. Vercel says verified bots, such as Google's crawler, are left out |
| Custom rule "Block attack scanners" | Deny addresses starting with `/.env`, `/.git` or `/wp-` | FirstStep has no such pages. Only scanners looking for weak spots ask for them |

Bot Protection ran on **Log** for about a day first, to see who would be stopped. 88 requests were logged:
- 76 came from Google's network. The four busiest addresses (42 requests) are on Google's published list for tools that fetch a page when a person asks, not on Googlebot's list.
- The others we could identify were our own tests, schema testing tools and likely fake bots. We saw no sign of an ordinary visitor.

## Checked on the live site, December 19, 2026
| Check | Result |
|---|---|
| Home in a normal browser | Opens, with no puzzle and no errors |
| A simple script asking for Home, `robots.txt` or `sitemap.xml` | Challenged (429) |
| `/.env` | Denied (403) |
| Google Search Console, "Test live URL" on Home | "URL is available to Google" |

Not tested: real visits from AI bots with Challenge on. Pretending to be one proves nothing, because Vercel checks who a bot really is. Vercel's list of verified bots includes GPTBot and ClaudeBot.

## Consequences
- Small or new bots that Vercel hasn't verified are stopped too, even honest ones, and even at `robots.txt`.
- Online testing tools, such as the schema validator, may be stopped. To use one, set Bot Protection to Log, test, then set it back to Challenge.
- The firewall doesn't replace the app's own security. It is one more layer.
- Test gently. On December 18 a fast scan from one computer was followed by a short time when that connection was challenged on every page.
- Check **Firewall > Traffic** in Vercel now and then. If real visitors are challenged, or Search Console reports that Google can't open a page, set Bot Protection back to Log.
- If FirstStep gets its own domain, Cloudflare becomes possible again.
