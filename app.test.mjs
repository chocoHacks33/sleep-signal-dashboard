import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { formatDuration, getGoalSummary, getSleepSummary, normalizeSleepTarget, sleepRecords } from "./app.mjs";

test("summarizes the seeded week", () => {
  const summary = getSleepSummary(sleepRecords);
  assert.equal(summary.restfulNights, 5);
  assert.equal(summary.averageEnergy.toFixed(1), "3.9");
  assert.equal(summary.earliestBedtime, "22:47");
  assert.equal(summary.latestBedtime, "00:14");
});

test("returns safe values for an empty log", () => {
  assert.deepEqual(getSleepSummary([]), {
    averageDuration: 0,
    restfulNights: 0,
    averageEnergy: 0,
    earliestBedtime: "—",
    latestBedtime: "—"
  });
});

test("formats fractional hours for people", () => {
  assert.equal(formatDuration(7.5), "7h 30m");
});

test("normalizes a stored goal to supported quarter hours", () => {
  assert.equal(normalizeSleepTarget("7.62"), 7.5);
  assert.equal(normalizeSleepTarget("13"), 7.5);
  assert.equal(normalizeSleepTarget("not a number"), 7.5);
});

test("reports how much of the week met a target", () => {
  assert.deepEqual(getGoalSummary(sleepRecords, 7.5), { nightsAtGoal: 4, percent: 57 });
  assert.deepEqual(getGoalSummary([], 7.5), { nightsAtGoal: 0, percent: 0 });
});

test("page exposes the dashboard's essential regions", async () => {
  const html = await readFile(new URL("./index.html", import.meta.url), "utf8");
  assert.match(html, /<main id="dashboard"/);
  assert.match(html, /aria-label="Weekly sleep summary"/);
  assert.match(html, /id="sleep-rows"/);
  assert.match(html, /id="goal-progress"/);
});

