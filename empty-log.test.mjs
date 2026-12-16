import test from "node:test";
import assert from "node:assert/strict";
import { render, sleepRecords } from "./app.mjs";

test("Render an empty sleep log without accessing missing dates", () => {
  const nodes = {};
  const root = { querySelector: id => nodes[id] ??= {} };
  render([sleepRecords[0]], root);
  assert.equal(nodes["#night-count"].textContent, "1 night");
  render([], root);
  assert.match(nodes["#sleep-rows"].innerHTML, /No nights/);
  assert.equal(nodes["#average-energy"].textContent, "—");
  assert.equal(nodes["#date-range"].textContent, "No dates");
});
