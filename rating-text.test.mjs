import test from "node:test";
import assert from "node:assert/strict";
import { ratingDots } from "./app.mjs";

test("Expose sleep scores to assistive technology and in forced colors", () => {
  const score = ratingDots(3, "Morning energy");
  assert.match(score, /role="img" aria-label="Morning energy: 3 out of 5"/);
  assert.match(score, />3\/5</);
  assert.equal(score.match(/is-filled/g).length, 3);
});
