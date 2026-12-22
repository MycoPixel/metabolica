import { describe, expect, it } from "vitest";
import { CATEGORIES } from "../../data/categories";
import { PATHWAYS } from "../../data/pathways";
import { swipeDirection } from "../swipe";

describe("home groups", () => {
  it("lists every pathway exactly once", () => {
    const grouped = CATEGORIES.flatMap((c) => c.pathwayIds);
    expect([...grouped].sort()).toEqual(PATHWAYS.map((p) => p.id).sort());
  });
});

describe("swipeDirection", () => {
  it("goes forward on a leftward swipe and back on a rightward one", () => {
    expect(swipeDirection(-120, 10, 200)).toBe("next");
    expect(swipeDirection(120, -10, 200)).toBe("prev");
  });

  it("ignores taps, vertical scrolling and slow drags", () => {
    expect(swipeDirection(-20, 0, 100)).toBeNull();
    expect(swipeDirection(-90, 80, 200)).toBeNull();
    expect(swipeDirection(-200, 0, 1200)).toBeNull();
  });
});
