"use client";

import { useSyncExternalStore } from "react";
import { measurementId, readChoice, type AnalyticsChoice } from "@/domain/analytics";

/** Null when no ID is set: then there is no banner, no Privacy section and no Google code. */
export const GA_ID = measurementId(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID);

const KEY = "firststep-analytics";
const listeners = new Set<() => void>();

// Used when the browser blocks storage, so the choice still holds for this visit.
let unsaved: string | null = null;

function currentChoice(): AnalyticsChoice {
  let saved = unsaved;
  try {
    saved = localStorage.getItem(KEY) ?? unsaved;
  } catch {
    // Storage is blocked: use the choice kept in memory.
  }
  const { globalPrivacyControl } = navigator as Navigator & { globalPrivacyControl?: boolean };
  return readChoice(saved, globalPrivacyControl === true);
}

export function saveChoice(choice: "allowed" | "declined") {
  unsaved = choice;
  try {
    localStorage.setItem(KEY, choice);
  } catch {
    // Storage is blocked: the visitor will be asked again next time.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Another tab changed the choice.
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** "unknown" while the page is still the static HTML, before the choice can be read. */
export const useAnalyticsChoice = () =>
  useSyncExternalStore<AnalyticsChoice | "unknown">(subscribe, currentChoice, () => "unknown");
