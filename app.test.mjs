import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { formatDuration, getBedtimeConsistency, getSleepSummary, sleepRecords } from "./app.mjs";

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

test("measures bedtime consistency across midnight", () => {
  assert.deepEqual(getBedtimeConsistency(sleepRecords), {
    averageBedtime: "23:25",
    averageDeviationMinutes: 25,
    label: "Your bedtime stayed within a steady rhythm."
  });
  assert.deepEqual(getBedtimeConsistency([]), {
    averageBedtime: "—",
    averageDeviationMinutes: 0,
    label: "No bedtime data yet."
  });
});

test("page exposes the dashboard's essential regions", async () => {
  const html = await readFile(new URL("./index.html", import.meta.url), "utf8");
  assert.match(html, /<main id="dashboard"/);
  assert.match(html, /aria-label="Weekly sleep summary"/);
  assert.match(html, /id="sleep-rows"/);
  assert.match(html, /id="average-bedtime"/);
});

