import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

// Load the browser script without starting the app or requiring a DOM.
const source = readFileSync(new URL("../js/data.js", import.meta.url), "utf8");
const { EXAM, scoreExam, placementFor } = runInNewContext(
  source + "\n({ EXAM, scoreExam, placementFor })"
);

test("each correct answer adds one point, wrong or skipped answers add none", () => {
  const answers = EXAM.map(() => null);
  assert.equal(scoreExam(answers), 0);
  EXAM.forEach(({ answer }, i) => {
    answers[i] = (answer + 1) % 4;
    assert.equal(scoreExam(answers), i);
    answers[i] = answer;
    assert.equal(scoreExam(answers), i + 1);
  });
});

for (const [low, high, level, unit] of [
  [0, 4, "Beginner", "u1"],
  [5, 7, "Intermediate", "u3"],
  [8, 10, "Advanced", "u4"],
]) {
  test(`scores ${low}–${high} start at ${level}, ${unit}`, () => {
    for (let score = low; score <= high; score++) {
      const result = placementFor(score);
      assert.equal(result.level, level);
      assert.equal(result.startUnit, unit);
    }
  });
}
