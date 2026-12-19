# Where the opportunities come from (T-09)

The teacher asked us to take FirstStep's content from Tech Fleet's public platform instead of a hand-made list. Everything in `content/opportunities.json` was read from these public pages on November 9, 2026, and rewritten in plain words. Preeti approved the list the same day.

| Opportunity | Source pages | Hours a week | Experience levels |
|---|---|---|---|
| Join a community onboarding call | techfleet.org/onboarding, the community events calendar (lu.ma/tech-fleet-community) | 1–2, **estimate**: one online call | Everyone |
| Observe a project team | guide.techfleet.org Observer Handbook, "Observers in Tech Fleet Discord", the FAQ ("anyone can participate without applying") | 1–3, **estimate**: you choose which meetings to join | Everyone |
| Read the handbooks and core courses | guide.techfleet.org, "First Steps in the Tech Fleet Community" | 1–3, **estimate**: self-paced | New to tech, some experience |
| Take a masterclass | techfleet.org/overview/current-classes, techfleet.org/overview (prices), the FAQ, "Being On Volunteer Teams" (Service Leadership is free) | 2–4, **estimate**: length isn't published | Everyone |
| Join a community volunteer team | "Being On Volunteer Teams" | 1–10, **published**: "1 to 10 hours a week depending on the volunteer role" | Everyone (no requirement published) |
| Train on a nonprofit project team | "Time Commitments as a Project Trainee", "Application Requirements", the FAQ (8 weeks, free) | 15–20, **published** | Some experience, experienced. Tech Fleet expects a bootcamp, certificate, school or self-study background |

## Approved answers to common questions (T-20)
`faq` in the content file holds one approved answer for each topic. Every answer is written from the facts above, and every link comes from the same pages.

| Topic | What the answer says | Source |
|---|---|---|
| Cost | Community, onboarding calls, observing and project training are free. Optional paid memberships $10 or $16 a month. Masterclasses about $50–100, Service Leadership free | techfleet.org/overview, the guide FAQ, "Being On Volunteer Teams" |
| Experience needed | No degree, resume or portfolio. Project training expects some background | "Application Requirements" |
| Time commitment | Volunteers 1–10 hours a week. Project training 8 weeks at 15–20 hours a week | "Being On Volunteer Teams", "Time Commitments as a Project Trainee" |
| How to apply | Tech Fleet's own suggested first steps | "First Steps in the Tech Fleet Community" |
| Acceptance chances | No promise. Points to the published requirements and a person | "Application Requirements" |
| About Tech Fleet | A community-driven nonprofit for professional development in agile teamwork, UX, product and development | techfleet.org footer and about page |

All of these except "Acceptance chances" are also on the public questions page (ADR-0025). They were checked again on December 19, 2026, against the pages above, Tech Fleet's FAQ (guide.techfleet.org/start-here/get-started/tech-fleet-faq) and its overview page. Nothing contradicted them. Two notes:

- No page says in so many words that observing and onboarding calls are free. The FAQ says masterclasses are the only thing Tech Fleet charges for.
- The overview page also lists optional paid memberships: Community at $10 a month and Professional at $16 a month. The free Starter membership includes project training. Preeti approved adding this to the cost answer on December 19, 2026.

Any other question gets: "I don't have approved information on that, so I don't want to guess." The member is offered Talk to a person, and the question is saved in `unanswered_questions` (emails and phone numbers removed, deleted after 30 days) for the coordinator to review in the Supabase dashboard.

## The contact for "Talk to a person"
Preeti Anubolu, Tech Fleet member and former project coordinator, through a separate FirstStep email address (ADR-0015). Backup: Tech Fleet's Contact Us page, https://techfleet.org/contact, which offers info@techfleet.org and Discord.

## Things to re-check
- **Classes:** the classes page listed masterclasses for August and September 2026, which had already passed when checked. The masterclass card links to that page rather than to a specific class.
- **Onboarding calls:** the site says "weekly", but the calendar showed calls on November 11, December 2 and December 16.
- **Estimates:** confirm the estimated hours with Tech Fleet when possible.
- Re-check every link and update `lastVerified` at least once a month while FirstStep is in use.
