import { ABOUT_FIRSTSTEP, SITE_NAME, SITE_URL, type PUBLIC_PAGES } from "./site.ts";

// A new public page must be described here, or TypeScript reports an error.
const PAGES: Record<(typeof PUBLIC_PAGES)[number], [name: string, about: string]> = {
  "/": ["Find your first step", "answer three short questions and get suggestions"],
  "/browse": ["Browse opportunities", "every Tech Fleet opportunity FirstStep knows about"],
  "/questions": ["Common questions", "cost, experience, time and how to get started"],
  "/talk-to-a-person": ["Email a person", "how to reach a Tech Fleet member"],
  "/privacy": ["Privacy", "what FirstStep stores and how to delete it"],
};

type Facts = {
  questions: { question: string; answer: string; link: { url: string } | null }[];
  opportunities: { title: string; expected: string; url: string }[];
};

/** A short summary of the site for AI tools, in the llmstxt.org layout (ADR-0025). */
export function llmsText({ questions, opportunities }: Facts): string {
  return [
    `# ${SITE_NAME}`,
    `> ${ABOUT_FIRSTSTEP.answer}`,
    "## Pages",
    Object.entries(PAGES)
      .map(([path, [name, about]]) => `- [${name}](${SITE_URL}${path}): ${about}`)
      .join("\n"),
    "## Common questions about Tech Fleet",
    ...questions.map(
      ({ question, answer, link }) => `### ${question}\n\n${answer}${link ? `\n\nSource: ${link.url}` : ""}`,
    ),
    ...(opportunities.length > 0
      ? [
          "## Tech Fleet opportunities",
          opportunities.map(({ title, expected, url }) => `- [${title}](${url}): ${expected}`).join("\n"),
        ]
      : []),
  ].join("\n\n") + "\n";
}
