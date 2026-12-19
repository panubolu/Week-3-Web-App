"use client";

import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { saveChoice, useAnalyticsChoice } from "./consent";

/** Lets visitors change their mind on the Privacy page, as easily as they chose. */
export default function AnalyticsSetting() {
  const allowed = useAnalyticsChoice() === "allowed";
  return (
    <>
      <Typography role="status" sx={{ fontWeight: 700, mb: 1.5 }}>
        Google Analytics is {allowed ? "on" : "off"} in this browser.
      </Typography>
      <Button
        variant="outlined"
        onClick={() => saveChoice(allowed ? "declined" : "allowed")}
        sx={{ minHeight: 44 }}
      >
        {allowed ? "Turn off Google Analytics" : "Turn on Google Analytics"}
      </Button>
    </>
  );
}
