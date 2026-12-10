import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { buildSleepCsv, formatDuration, getSleepSummary, sleepRecords, toCsvCell } from "./app.mjs";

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

test("exports the complete sleep log with stable columns", () => {
  const csv = buildSleepCsv(sleepRecords);
  const rows = csv.split("\r\n");
  assert.equal(rows.length, sleepRecords.length + 1);
  assert.match(rows[0], /"Date","Bedtime","Wake time","Duration hours"/);
  assert.match(rows.at(-1), /"Evening walk"$/);
});

test("quotes CSV values and neutralizes spreadsheet formulas", () => {
  assert.equal(toCsvCell('Reading, then "notes"'), '"Reading, then ""notes"""');
  assert.equal(toCsvCell("=HYPERLINK(\"bad\")"), '"\'=HYPERLINK(""bad"")"');
  assert.equal(toCsvCell("  +12"), '"\'  +12"');
});

test("page exposes the dashboard's essential regions", async () => {
  const html = await readFile(new URL("./index.html", import.meta.url), "utf8");
  assert.match(html, /<main id="dashboard"/);
  assert.match(html, /aria-label="Weekly sleep summary"/);
  assert.match(html, /id="sleep-rows"/);
  assert.match(html, /id="export-csv"/);
});

