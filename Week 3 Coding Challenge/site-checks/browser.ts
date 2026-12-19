import { readFileSync } from "node:fs";
import { chromium, type Browser, type Page } from "playwright-core";

// The app must already be running, for example with: npm run build, npm start
export const APP_URL = process.env.APP_URL ?? "http://localhost:3000";

/** Uses the Chrome already on the computer, so no browser is downloaded. */
export function openBrowser(): Promise<Browser> {
  return chromium.launch({ channel: "chrome" });
}

export const content = JSON.parse(
  readFileSync(new URL("../content/opportunities.json", import.meta.url), "utf8"),
) as {
  opportunities: { id: string; title: string; expected: string; url: string }[];
  faq: { answer: string; page?: { question: string } }[];
};

const firstQuestion = {
  state: { currentStep: "goal", goal: null, experience: null, availability: null, completed: false },
  helpful: null,
  sample: false,
  recommendations: [],
  noMatch: null,
};

const results = {
  ...firstQuestion,
  state: {
    currentStep: "results",
    goal: "learning",
    experience: "new_to_tech",
    availability: "under_5",
    completed: true,
  },
  recommendations: content.opportunities
    .slice(0, 2)
    .map((item) => ({ ...item, reason: "It's open to people new to tech." })),
};

/**
 * Answers every /api call with made-up data, so the checks never reach the
 * database or Claude, and every run sees the same screens.
 */
export async function fakeApi(page: Page, screen: "first question" | "results" | "down") {
  await page.route("**/api/**", (route) => {
    const path = new URL(route.request().url()).pathname;
    if (screen === "down") return route.fulfill({ status: 503, json: { error: "unavailable" } });
    if (path === "/api/session") {
      const view = screen === "results" ? results : firstQuestion;
      return route.fulfill({ json: { view, isGuest: true } });
    }
    if (path === "/api/handoff") {
      return route.fulfill({ json: { result: "recorded", summary: "Goal: Learning" } });
    }
    return route.fulfill({ status: 503, json: { error: "unavailable" } });
  });
}
