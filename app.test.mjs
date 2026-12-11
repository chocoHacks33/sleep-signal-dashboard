import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { compareWeekdayWeekend, formatDuration, getSleepSummary, sleepRecords } from "./app.mjs";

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

test("compares weekday and weekend recovery", () => {
  const comparison = compareWeekdayWeekend(sleepRecords);
  assert.equal(comparison.weekday.count, 5);
  assert.equal(comparison.weekend.count, 2);
  assert.equal(comparison.weekday.averageDuration.toFixed(2), "7.21");
  assert.equal(comparison.weekend.averageDuration.toFixed(2), "7.86");
  assert.equal(Math.round(comparison.durationDifference * 60), 39);
});

test("page exposes the dashboard's essential regions", async () => {
  const html = await readFile(new URL("./index.html", import.meta.url), "utf8");
  assert.match(html, /<main id="dashboard"/);
  assert.match(html, /aria-label="Weekly sleep summary"/);
  assert.match(html, /id="sleep-rows"/);
  assert.match(html, /id="comparison-title"/);
});

