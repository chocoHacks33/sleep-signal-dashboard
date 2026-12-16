import test from "node:test";
import assert from "node:assert/strict";
import { sleepRecords } from "./app.mjs";

test("Check sleep sample chronology and overnight durations", () => {
  const minutes = clock => {
    assert.match(clock, /^(?:[01]\d|2[0-3]):[0-5]\d$/);
    const [hours, mins] = clock.split(":").map(Number);
    return hours * 60 + mins;
  };
  let previous = "";
  for (const night of sleepRecords) {
    assert.equal(new Date(night.date).toISOString().slice(0, 10), night.date);
    assert.ok(night.date > previous, night.date);
    previous = night.date;
    const elapsed = (minutes(night.wakeTime) - minutes(night.bedtime) + 1440) % 1440;
    assert.equal(Math.round(night.duration * 60), elapsed, night.date);
  }
});
