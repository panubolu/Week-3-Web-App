import Alert from "@mui/material/Alert";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import BrowseList, { type BrowseItem } from "@/components/browse/BrowseList";
import JsonLd from "@/components/JsonLd";
import { content } from "@/data/content";
import { pageMetadata } from "../page-metadata";
import { browseSchema } from "../structured-data";

const DESCRIPTION =
  "See every Tech Fleet opportunity FirstStep knows about, from onboarding calls to project training. Filter by goal, experience and hours a week.";

export const metadata = pageMetadata({
  title: "Browse opportunities | FirstStep",
  description: DESCRIPTION,
  path: "/browse",
});

// Built from the approved content file. No database and no Claude (ADR-0013).
const items: BrowseItem[] = content.opportunities.map((item) => ({
  id: item.id,
  title: item.title,
  minHours: item.minHours,
  maxHours: item.maxHours,
  noExperienceNeeded: item.noExperienceNeeded,
  expected: item.expected,
  url: item.url,
  lastVerified: item.lastVerified,
  reason: null,
  goals: item.goals,
  experienceLevels: item.experienceLevels,
}));

export default function BrowsePage() {
  return (
    <Container component="main" maxWidth="sm" sx={{ py: 6 }}>
      {/* Sample opportunities aren't real, so search engines don't get them. */}
      {!content.sample && <JsonLd data={browseSchema(DESCRIPTION, items)} />}
      <Typography variant="h1" color="primary.dark" gutterBottom>
        Browse opportunities
      </Typography>
      <Typography sx={{ mb: 3 }}>
        Prefer to look around yourself? Here is every opportunity FirstStep
        knows about. Use the filters to narrow the list.
      </Typography>
      {content.sample && (
        <Alert severity="info" sx={{ mb: 3 }}>
          These are sample opportunities for testing. They aren&apos;t real Tech
          Fleet listings yet.
        </Alert>
      )}
      <BrowseList items={items} sample={content.sample} />
    </Container>
  );
}
