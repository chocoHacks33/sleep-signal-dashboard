import test from "node:test";
import assert from "node:assert/strict";
import { restfulShare } from "../app.mjs";

test("Show the percentage of nights rated restful", () => {
  const rows = [
    { quality: 4, bedtime: "22:30" },
    { quality: 3, bedtime: "23:30" },
    { quality: 5, bedtime: "00:30" }
  ];
  assert.equal(restfulShare(rows), "67% rated 4 or 5");
  assert.equal(restfulShare([]), "No ratings");
});
