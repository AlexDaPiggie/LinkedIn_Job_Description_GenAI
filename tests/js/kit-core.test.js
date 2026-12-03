const test = require("node:test");
const assert = require("node:assert");
const core = require("../../front_end/interview-kit/kit-core.js");

const kit = {
  role: "Backend Developer",
  questions: [
    { skill: "Python", question: "Q1?", follow_up: "F1?", strong: "S1", weak: "W1" },
    { skill: "SQL", question: "Q2?", follow_up: "", strong: "S2", weak: "W2" },
  ],
};

test("score counts only rated questions", () => {
  assert.deepStrictEqual(core.score({ 0: 3 }, 2), { rated: 1, count: 2, total: 3, average: 3 });
  assert.deepStrictEqual(core.score({ 0: 4, 1: 1 }, 2), { rated: 2, count: 2, total: 5, average: 2.5 });
});

test("score ignores values outside the scale and unknown questions", () => {
  assert.deepStrictEqual(core.score({ 0: 9, 1: "x", 5: 3 }, 2), { rated: 0, count: 2, total: 0, average: 0 });
});

test("text export holds questions, signals, ratings and notes", () => {
  const text = core.toText(kit, { candidate: "Sam", ratings: { 0: 4 }, notes: { 1: "unsure" } });
  for (const part of ["Backend Developer", "Candidate: Sam", "1. Python", "Q1?", "Follow up: F1?",
    "Strong: S1", "Weak: W1", "Score: 4 / 4", "2. SQL", "Score: - / 4", "Notes: unsure"]) {
    assert.ok(text.includes(part), part);
  }
  assert.strictEqual(text.split("Follow up:").length, 2);
});

test("stored data that is not a usable kit is refused", () => {
  assert.strictEqual(core.isKit(kit), true);
  for (const bad of [null, 5, {}, { role: "x", questions: [] }, { role: "x", questions: [null] }]) {
    assert.strictEqual(core.isKit(bad), false);
  }
});
