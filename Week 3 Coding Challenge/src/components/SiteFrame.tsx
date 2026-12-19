import Box from "@mui/material/Box";
import AppLink from "@/components/AppLink";

export function SiteHeader() {
  return (
    <Box
      component="header"
      sx={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 2,
        px: 2,
        py: 1.5,
        borderBottom: 1,
        borderColor: "divider",
      }}
    >
      <AppLink
        href="/"
        underline="none"
        color="primary.dark"
        sx={{ fontWeight: 700, fontSize: "1.25rem" }}
      >
        FirstStep
      </AppLink>
      <Box component="nav" aria-label="Main" sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
        <AppLink href="/talk-to-a-person" color="primary.dark" sx={{ fontWeight: 700 }}>
          Email a person
        </AppLink>
        <AppLink href="/browse" color="primary.dark">
          Browse all
        </AppLink>
        <AppLink href="/sign-in" color="primary.dark">
          Save my progress
        </AppLink>
      </Box>
    </Box>
  );
}

export function SiteFooter() {
  return (
    <Box
      component="footer"
      sx={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 3, px: 2, py: 3 }}
    >
      <AppLink href="/questions" color="primary.dark">
        Common questions
      </AppLink>
      <AppLink href="/privacy" color="primary.dark">
        Privacy
      </AppLink>
    </Box>
  );
}
