import test from "node:test";
import assert from "node:assert/strict";
import { formatDuration } from "./app.mjs";

test("Carry rounded sleep minutes into the next hour", () => {
  assert.equal(formatDuration(7.999), "8h 00m");
  assert.equal(formatDuration(7.99), "7h 59m");
  assert.equal(formatDuration(0), "0h 00m");
});
