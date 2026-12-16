import test from "node:test";
import assert from "node:assert/strict";
import { restfulRun, sleepRecords } from "./app.mjs";

test("Show the current streak of restful nights", () => {
  assert.equal(restfulRun([]), 0);
  assert.equal(restfulRun([...sleepRecords].reverse()), 3);
  assert.equal(restfulRun([sleepRecords[4], sleepRecords[6]]), 1);
  assert.equal(restfulRun([sleepRecords[1]]), 0);
});
