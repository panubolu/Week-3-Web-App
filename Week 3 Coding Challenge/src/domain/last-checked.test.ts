import assert from "node:assert/strict";
import { test } from "node:test";
import { monthChecked } from "./last-checked.ts";

test("a checked date is shown as its own month", () => {
  assert.equal(monthChecked("2026-12-19"), "Dec 2026");
  assert.equal(monthChecked("2026-11-01"), "Nov 2026");
  assert.equal(monthChecked("2026-11-30"), "Nov 2026");
});
