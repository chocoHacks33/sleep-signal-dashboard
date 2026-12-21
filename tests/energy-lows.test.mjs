import test from "node:test";
import assert from "node:assert/strict";
import { energyLows } from "../app.mjs";

test("Count mornings with low energy alongside the average", () => {
  const rows = [
    { energy: 2 },
    { energy: 3 }
  ];
  assert.equal(energyLows(rows), "1 morning at 2/5 or below");
  assert.equal(energyLows([]), "0 mornings at 2/5 or below");
});
