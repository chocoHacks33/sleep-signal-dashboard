import test from "node:test";
import assert from "node:assert/strict";
import { sleepTotal } from "../app.mjs";

test("Show cumulative logged sleep alongside the nightly mean", () => {
  const rows = [
    { duration: 7.73 },
    { duration: 6.57 }
  ];
  assert.equal(sleepTotal(rows), "14h 18m total");
  assert.equal(sleepTotal([]), "No sleep logged");
});
