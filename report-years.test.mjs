import test from "node:test";
import assert from "node:assert/strict";
import { reportRange } from "./app.mjs";

test("report dates keep both years across December and January", () => {
  assert.equal(reportRange("2026-12-31", "2027-01-01"), "Dec 31, 2026 – Jan 1, 2027");
  assert.equal(reportRange("2026-12-31", "2026-12-31"), "Dec 31, 2026");
});
