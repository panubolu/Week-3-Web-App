import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";
import AppLink from "@/components/AppLink";
import ExternalLink from "@/components/ExternalLink";
import JsonLd from "@/components/JsonLd";
import { content } from "@/data/content";
import { publicQuestions } from "@/domain/faq";
import { monthChecked } from "@/domain/last-checked";
import { pageMetadata } from "../page-metadata";
import { ABOUT_FIRSTSTEP } from "../site";
import { questionsSchema } from "../structured-data";

const DESCRIPTION =
  "Plain answers for people new to Tech Fleet: what it is, how to get started, what it costs, how much time it takes and what experience you need.";

export const metadata = pageMetadata({
  title: "Common questions about Tech Fleet | FirstStep",
  description: DESCRIPTION,
  path: "/questions",
});

const questions = publicQuestions(content.faq);
// The oldest date, so the note never claims more than was checked.
const lastChecked = questions.map(({ lastVerified }) => lastVerified).sort()[0];

// Built from the approved content file. No database and no Claude (ADR-0025).
export default function QuestionsPage() {
  return (
    <Container component="main" maxWidth="sm" sx={{ py: 6 }}>
      <JsonLd data={questionsSchema(DESCRIPTION, [...questions, ABOUT_FIRSTSTEP])} />
      <Typography variant="h1" color="primary.dark" gutterBottom>
        Common questions about Tech Fleet
      </Typography>
      <Typography>
        Short answers for people who are new.
        {lastChecked && ` From approved Tech Fleet content, last checked ${monthChecked(lastChecked)}.`}
      </Typography>
      {questions.map(({ question, answer, link }) => (
        <Answer key={question} question={question} answer={answer}>
          {link && <ExternalLink href={link.url}>{link.label}</ExternalLink>}
        </Answer>
      ))}
      <Answer {...ABOUT_FIRSTSTEP}>
        <AppLink href="/" color="primary.dark">
          Find your first step
        </AppLink>
      </Answer>
      <Answer question="Is your question not here?" answer="A real Tech Fleet member can help by email.">
        <AppLink href="/talk-to-a-person" color="primary.dark">
          Email a person
        </AppLink>
      </Answer>
    </Container>
  );
}

function Answer({ question, answer, children }: { question: string; answer: string; children: ReactNode }) {
  return (
    <>
      <Typography variant="h2" sx={{ mt: 4, mb: 1 }}>
        {question}
      </Typography>
      <Typography sx={{ mb: 1 }}>{answer}</Typography>
      <Typography>{children}</Typography>
    </>
  );
}
