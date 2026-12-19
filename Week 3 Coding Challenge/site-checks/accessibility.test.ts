// Accessibility checks on the running app, in a real browser (ADR-0022).
// axe finds many WCAG problems but not all of them, so a keyboard and screen
// reader pass by a person is still needed (docs/accessibility-checks.md).

import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { AxeBuilder } from "@axe-core/playwright";
import type { Browser, Page } from "playwright-core";
import { APP_URL, fakeApi, openBrowser } from "./browser.ts";

const WCAG_A_AND_AA = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"];

type Screen = {
  name: string;
  path: string;
  api?: Parameters<typeof fakeApi>[1];
  /** Text that shows once the screen has finished loading. */
  ready: string;
  open?: (page: Page) => Promise<void>;
};

const SCREENS: Screen[] = [
  { name: "Home, first question", path: "/", ready: "What are you looking for?" },
  { name: "Home, results", path: "/", api: "results", ready: "Here are 2 options that fit you:" },
  { name: "Home, when the server is down", path: "/", api: "down", ready: "Try again" },
  { name: "Browse", path: "/browse", ready: "Showing all" },
  { name: "Common questions", path: "/questions", ready: "What is Tech Fleet?" },
  { name: "Email a person", path: "/talk-to-a-person", ready: "Goal: Learning" },
  { name: "Privacy", path: "/privacy", ready: "What FirstStep stores" },
  {
    name: "Privacy, delete dialog open",
    path: "/privacy",
    ready: "Delete my data",
    open: async (page) => {
      await page.getByRole("button", { name: "Delete my data" }).click();
      await page.getByRole("dialog").waitFor();
    },
  },
  { name: "Sign-in", path: "/sign-in", ready: "Continue with Google" },
  { name: "Page not found", path: "/this-page-does-not-exist", ready: "Browse all opportunities" },
];

let browser: Browser;
before(async () => {
  browser = await openBrowser();
});
after(() => browser?.close());

async function show(screen: Screen, width = 1280) {
  // No animations, so nothing is measured halfway through a fade.
  const context = await browser.newContext({ reducedMotion: "reduce", viewport: { width, height: 800 } });
  const page = await context.newPage();
  await fakeApi(page, screen.api ?? "first question");
  await page.goto(`${APP_URL}${screen.path}`);
  await page.getByText(screen.ready).first().waitFor({ timeout: 10_000 });
  await screen.open?.(page);
  return page;
}

for (const screen of SCREENS) {
  test(`${screen.name}: no WCAG A or AA problems`, async () => {
    const page = await show(screen);
    const { violations } = await new AxeBuilder({ page }).withTags(WCAG_A_AND_AA).analyze();
    const problems = violations.map(
      ({ id, help, nodes }) => `${id}: ${help}\n    ${nodes.map((node) => node.target.join(" ")).join("\n    ")}`,
    );
    await page.context().close();
    assert.equal(problems.length, 0, `\n  ${problems.join("\n  ")}`);
  });

  test(`${screen.name}: fits a 320 px wide screen`, async () => {
    const page = await show(screen, 320);
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    await page.context().close();
    assert.ok(width <= 320, `the page is ${width} px wide, so it scrolls sideways (WCAG 1.4.10)`);
  });
}

// axe does not check the borders of fields, and this one was a real failure
// found by the Week 9 audit (PR #44).
test("field borders are easy to see, at least 3:1 (WCAG 1.4.11)", async () => {
  for (const path of ["/", "/browse"]) {
    const page = await show(SCREENS.find((screen) => screen.path === path)!);
    const ratios = await page.locator("main fieldset").evaluateAll((borders) =>
      borders.map((border) => {
        const [r, g, b, alpha = 1] = getComputedStyle(border).borderTopColor.match(/[\d.]+/g)!.map(Number);
        // Mixed with the white page behind it, then WCAG's contrast formula.
        const [lr, lg, lb] = [r, g, b]
          .map((value) => (value * alpha + 255 * (1 - alpha)) / 255)
          .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
        return 1.05 / (0.2126 * lr + 0.7152 * lg + 0.0722 * lb + 0.05);
      }),
    );
    await page.context().close();
    assert.ok(ratios.length > 0, `no fields found on ${path}`);
    for (const ratio of ratios) assert.ok(ratio >= 3, `${path} has a field border of only ${ratio.toFixed(2)}:1`);
  }
});

test("every control on Home can be reached by keyboard, and shows focus", async () => {
  const page = await show(SCREENS[0]);
  const expected = await page.locator("a[href]:visible, button:visible, input:visible").count();
  const reached = new Set<string>();
  for (let press = 0; press < expected; press++) {
    await page.keyboard.press("Tab");
    const focused = await page.evaluate(async () => {
      const element = document.activeElement as HTMLElement;
      // Text fields show focus on the border around them, not as an outline.
      const border = element.parentElement?.querySelector("fieldset");
      const showsFocus = () =>
        border
          ? parseFloat(getComputedStyle(border).borderTopWidth) >= 2
          : getComputedStyle(element).outlineStyle !== "none" && parseFloat(getComputedStyle(element).outlineWidth) >= 2;
      // The border is drawn just after the key press, so allow up to a second.
      for (let wait = 0; wait < 20 && !showsFocus(); wait++) {
        await new Promise((resolve) => setTimeout(resolve, 50));
      }
      const all = [...document.querySelectorAll("a[href], button, input")];
      return { name: element.innerText || element.id, position: all.indexOf(element), visible: showsFocus() };
    });
    assert.ok(focused.visible, `"${focused.name}" doesn't show keyboard focus (WCAG 2.4.7)`);
    reached.add(String(focused.position));
  }
  await page.context().close();
  assert.equal(reached.size, expected, "the Tab key skips a control (WCAG 2.1.1)");
});
