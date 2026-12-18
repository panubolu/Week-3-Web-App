import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import { visuallyHidden } from "@mui/utils";
import Conversation from "@/components/conversation/Conversation";
import JsonLd from "@/components/JsonLd";
import { pageMetadata } from "./page-metadata";
import { homeSchema } from "./structured-data";

const DESCRIPTION =
  "New to Tech Fleet? Answer three short questions in about 2 minutes and get first steps that fit your goals, experience and time. Free to use.";

export const metadata = pageMetadata({
  title: "FirstStep: find your first step in Tech Fleet",
  description: DESCRIPTION,
  path: "/",
});

export default function Home() {
  return (
    <Container component="main" maxWidth="sm" sx={{ py: 4 }}>
      <JsonLd data={homeSchema(DESCRIPTION)} />
      <Typography variant="h1" color="primary.dark" gutterBottom>
        Find your first step
      </Typography>
      {/* In the page's HTML, so search engines and AI tools that don't run
          JavaScript can still read what FirstStep does (ADR-0021). */}
      <Typography sx={{ mb: 3 }}>
        New to Tech Fleet? Answer three short questions, and FirstStep suggests
        first steps that fit your goals, experience and time.
      </Typography>
      {/* Present from the first paint, so screen readers announce what the
          conversation writes here once saved progress loads (T-25). */}
      <Box id="conversation-announcer" role="status" sx={visuallyHidden} />
      <Conversation />
    </Container>
  );
}
