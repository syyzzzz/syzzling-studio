import { test } from "node:test";
import assert from "node:assert/strict";
import { compile } from "./cues.mjs";
const plan = {
  duration: 10,
  sections: [
    { time: 0, label: "Start" },
    { time: 8, label: "End" },
  ],
  pose: "closeup",
};
test("patch a show without changing its source", () => {
  const source = { audio: "dry.wav", voices: [{ name: "A", tele: "a.tele" }] };
  assert.deepEqual(compile(plan, source), {
    ...source,
    sections: plan.sections,
    endingFairy: { start: 8, pose: "closeup" },
  });
  assert.equal(source.sections, undefined);
});
test("reject malformed cues", () => {
  for (const time of [0, -1, Infinity, 10])
    assert.throws(() =>
      compile({
        ...plan,
        sections: [plan.sections[0], { time, label: "End" }],
      }),
    );
  assert.throws(() => compile({ ...plan, pose: "unknown" }));
});
test("preserve fractional pre-roll from an existing show", () => {
  const sections = [{ time: 0.75, label: "Entrance" }, plan.sections[1]];
  assert.deepEqual(compile({ ...plan, sections }).sections, sections);
});
