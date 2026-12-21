import test from "node:test";
import assert from "node:assert/strict";
import { wakeWindow } from "../app.mjs";

test("Show the earliest and latest morning wake times", () => {
  const rows = [
    { wakeTime: "08:01" },
    { wakeTime: "06:59" }
  ];
  assert.equal(wakeWindow(rows), "Wake times ranged from 06:59 to 08:01.");
  assert.equal(wakeWindow([]), "No wake times logged");
});
