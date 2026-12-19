import assert from "node:assert/strict";
import { test } from "node:test";
import { analyticsCookies, measurementId, pageAddress, readChoice } from "./analytics.ts";

test("Analytics stays off unless the Measurement ID is well formed", () => {
  assert.equal(measurementId(" G-ABC1234567 "), "G-ABC1234567");
  for (const bad of [undefined, "", "UA-12345-1", "g-abc1234567", "G-ABC'); alert(1)//"]) {
    assert.equal(measurementId(bad), null);
  }
});

test("only a clear yes counts as allowed", () => {
  assert.equal(readChoice("allowed", false), "allowed");
  assert.equal(readChoice("declined", false), "declined");
  assert.equal(readChoice(null, false), null);
  assert.equal(readChoice("true", false), null);
});

test("a browser privacy signal means no, unless the visitor turns Analytics on", () => {
  assert.equal(readChoice(null, true), "declined");
  assert.equal(readChoice("allowed", true), "allowed");
});

test("page addresses never include a query or hash", () => {
  assert.equal(pageAddress("https://a.test", "/sign-in?code=secret#x"), "https://a.test/sign-in");
});

test("finds only Google Analytics' cookies", () => {
  assert.deepEqual(analyticsCookies("_ga=1; sb-token=2; _ga_ABC=3; _gallery=4"), ["_ga", "_ga_ABC"]);
  assert.deepEqual(analyticsCookies(""), []);
});
