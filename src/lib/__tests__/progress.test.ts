import { describe, expect, it } from "vitest";
import { BOX_INTERVAL_DAYS, DAY_MS, applySitting, buildSession, dueKeys, parseKey, pathwayStats, sanitizeProgress, stepKey } from "../progress";

const NOW = 1_700_000_000_000;

describe("spaced repetition", () => {
  it("promotes a fully correct sitting and schedules it further out each time", () => {
    let r = applySitting(undefined, true, NOW);
    expect(r).toMatchObject({ box: 1, seen: 1, correct: 1, due: NOW + BOX_INTERVAL_DAYS[1] * DAY_MS });
    r = applySitting(r, true, NOW);
    expect(r.box).toBe(2);
    expect(r.due).toBe(NOW + BOX_INTERVAL_DAYS[2] * DAY_MS);
  });

  it("sends a failed step back to box 0 and makes it due immediately", () => {
    const high = applySitting(applySitting(applySitting(undefined, true, NOW), true, NOW), true, NOW);
    const r = applySitting(high, false, NOW + 5);
    expect(r).toMatchObject({ box: 0, due: NOW + 5, seen: 4, correct: 3 });
  });

  it("never goes past the top box", () => {
    let r = applySitting(undefined, true, NOW);
    for (let i = 0; i < 10; i++) r = applySitting(r, true, NOW);
    expect(r.box).toBe(BOX_INTERVAL_DAYS.length - 1);
  });

  it("lists due steps most overdue first", () => {
    const map = {
      "a:1": { box: 1, due: NOW - 10, seen: 1, correct: 1, last: 0 },
      "a:2": { box: 1, due: NOW - 99, seen: 1, correct: 1, last: 0 },
      "a:3": { box: 1, due: NOW + 1, seen: 1, correct: 1, last: 0 },
    };
    expect(dueKeys(map, NOW)).toEqual(["a:2", "a:1"]);
  });

  it("builds a session of due steps first, then unseen ones, never exceeding the limit", () => {
    const all = ["a:1", "a:2", "a:3", "b:1", "b:2"];
    const map = { "a:2": { box: 1, due: NOW - 1, seen: 1, correct: 1, last: 0 }, "a:1": { box: 2, due: NOW + 9, seen: 2, correct: 2, last: 0 } };
    expect(buildSession(map, all, NOW, 3)).toEqual(["a:2", "a:3", "b:1"]);
    expect(buildSession({}, all, NOW, 12)).toEqual(all);
  });

  it("ignores due records for steps that no longer exist", () => {
    const map = { "gone:9": { box: 1, due: NOW - 1, seen: 1, correct: 1, last: 0 } };
    expect(buildSession(map, ["a:1"], NOW)).toEqual(["a:1"]);
  });

  it("counts mastered and due steps per pathway", () => {
    const map = {
      "p:1": { box: 3, due: NOW + 1, seen: 3, correct: 3, last: 0 },
      "p:2": { box: 1, due: NOW - 1, seen: 1, correct: 1, last: 0 },
    };
    expect(pathwayStats(map, "p", [1, 2, 3], NOW)).toEqual({ total: 3, seen: 2, mastered: 1, due: 1 });
  });

  it("round-trips keys, including pathway ids with dashes", () => {
    expect(parseKey(stepKey("beta-oxidation", 7))).toEqual({ pathwayId: "beta-oxidation", stepId: 7 });
    expect(parseKey("nonsense")).toBeNull();
  });

  it("drops malformed saved data instead of trusting it", () => {
    const good = { box: 2, due: NOW, seen: 1, correct: 1, last: NOW };
    const out = sanitizeProgress({ "a:1": good, "a:2": { ...good, box: 9 }, "a:3": { ...good, due: "x" }, bad: good, "a:4": null });
    expect(Object.keys(out)).toEqual(["a:1"]);
    expect(sanitizeProgress("x")).toEqual({});
    expect(sanitizeProgress([1, 2])).toEqual({});
  });
});
