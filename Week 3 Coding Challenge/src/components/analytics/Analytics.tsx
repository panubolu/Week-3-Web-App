"use client";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import AppLink from "@/components/AppLink";
import { GA_ID, saveChoice, useAnalyticsChoice } from "./consent";
import { countPage, startAnalytics, stopAnalytics } from "./google-tag";

/** Asks once, and counts page visits only for people who choose Allow (ADR-0023). */
export default function Analytics() {
  const choice = useAnalyticsChoice();
  const path = usePathname();
  const [note, setNote] = useState("");
  const noteRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (!GA_ID) return;
    if (choice === "allowed") {
      startAnalytics(GA_ID);
      countPage(path);
    } else if (choice === "declined") {
      stopAnalytics(GA_ID);
    }
  }, [choice, path]);

  // The banner's buttons disappear when used. Moving focus to a short note
  // tells screen reader users it worked, without scrolling the page.
  useEffect(() => {
    if (note) noteRef.current?.focus({ preventScroll: true });
  }, [note]);

  function choose(next: "allowed" | "declined") {
    saveChoice(next);
    setNote(
      `Google Analytics is ${next === "allowed" ? "on" : "off"}. You can change this on the Privacy page.`,
    );
  }

  if (!GA_ID) return null;
  return (
    <>
      {choice === null && <Banner onChoose={choose} />}
      {note && (
        <Typography
          ref={noteRef}
          tabIndex={-1}
          sx={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden", clipPath: "inset(50%)" }}
        >
          {note}
        </Typography>
      )}
    </>
  );
}

function Banner({ onChoose }: { onChoose: (choice: "allowed" | "declined") => void }) {
  const banner = useRef<HTMLElement>(null);

  // Keeps whatever has keyboard focus scrolled clear of the banner (WCAG 2.4.11).
  useEffect(() => {
    const root = document.documentElement;
    const watcher = new ResizeObserver(() => {
      const element = banner.current;
      if (!element) return;
      const covers = getComputedStyle(element).position === "sticky";
      root.style.scrollPaddingBottom = covers ? `${element.offsetHeight + 8}px` : "";
    });
    if (banner.current) watcher.observe(banner.current);
    return () => {
      watcher.disconnect();
      root.style.scrollPaddingBottom = "";
    };
  }, []);

  return (
    <Box
      ref={banner}
      component="section"
      aria-labelledby="analytics-heading"
      sx={{
        // Last on the page, so it never pushes content down, and the end of
        // the page can always be scrolled clear of it.
        position: "sticky",
        bottom: 0,
        // On very short or zoomed-in screens it would cover too much.
        "@media (max-height: 500px)": { position: "static" },
        zIndex: "appBar",
        bgcolor: "background.paper",
        borderTop: 1,
        borderColor: "divider",
        px: 2,
        py: 1.5,
      }}
    >
      <Box
        sx={{
          maxWidth: 900,
          mx: "auto",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 1.5,
        }}
      >
        <Box sx={{ flex: "1 1 260px" }}>
          <Typography component="h2" id="analytics-heading" sx={{ fontWeight: 700 }}>
            Can we count your visit?
          </Typography>
          <Typography variant="body2">
            FirstStep would like to use Google Analytics to see which pages help
            people. It uses cookies. FirstStep works the same either way.{" "}
            <AppLink href="/privacy#analytics" color="primary.dark">
              What Google gets
            </AppLink>
          </Typography>
        </Box>
        {/* Same style for both, so neither choice is pushed. */}
        <Box sx={{ display: "flex", gap: 1.5 }}>
          <Button variant="outlined" onClick={() => onChoose("declined")} sx={{ minHeight: 44 }}>
            No thanks
          </Button>
          <Button variant="outlined" onClick={() => onChoose("allowed")} sx={{ minHeight: 44 }}>
            Allow
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
