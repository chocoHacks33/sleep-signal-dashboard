import test from "node:test";
import assert from "node:assert/strict";
import { lateStarts } from "../app.mjs";

test("Count bedtimes at or after midnight using the noon cutoff", () => {
  const rows = [
    { bedtime: "23:59" },
    { bedtime: "00:00" },
    { bedtime: "12:00" }
  ];
  assert.equal(lateStarts(rows), "1 start between 00:00 and 11:59");
  assert.equal(lateStarts([]), "0 starts between 00:00 and 11:59");
});
