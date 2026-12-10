import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { formatDuration, getRoutineInsights, getSleepSummary, sleepRecords } from "./app.mjs";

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

test("groups routines and ranks the strongest morning-energy signal first", () => {
  const insights = getRoutineInsights(sleepRecords);
  assert.equal(insights.length, 5);
  assert.equal(insights[0].routine, "Evening walk");
  assert.equal(insights[0].nights, 2);
  assert.equal(insights[0].averageDuration.toFixed(2), "7.78");
  assert.equal(insights[0].averageQuality, 5);
  assert.equal(insights[0].averageEnergy, 5);
  assert.equal(insights.find(({ routine }) => routine === "Reading").nights, 2);
});

test("returns no routine insight for an empty log", () => {
  assert.deepEqual(getRoutineInsights([]), []);
});

test("page exposes the dashboard's essential regions", async () => {
  const html = await readFile(new URL("./index.html", import.meta.url), "utf8");
  assert.match(html, /<main id="dashboard"/);
  assert.match(html, /aria-label="Weekly sleep summary"/);
  assert.match(html, /id="sleep-rows"/);
  assert.match(html, /id="routine-insights"/);
});

