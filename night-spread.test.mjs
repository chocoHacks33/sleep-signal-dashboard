import test from "node:test";
import assert from "node:assert/strict";
import { durationSpread } from "./app.mjs";

test("compares rounded endpoints and distinguishes missing comparisons", () => {
  const spread = (...values) => durationSpread(values.map(duration => ({ duration })));
  assert.equal(spread(7.008, 7.01, 7), "1 min between shortest and longest");
  assert.equal(spread(7, 7), "Same duration every night");
  assert.equal(spread(7), "Need two nights to compare");
});
