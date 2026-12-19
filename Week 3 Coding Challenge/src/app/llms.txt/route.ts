import { content } from "@/data/content";
import { publicQuestions } from "@/domain/faq";
import { llmsText } from "../llms-text";

// Served at /llms.txt. Built once, from the same approved content as the pages.
export function GET() {
  const text = llmsText({
    questions: publicQuestions(content.faq),
    // Sample opportunities aren't real, so AI tools don't get them.
    opportunities: content.sample ? [] : content.opportunities,
  });
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
