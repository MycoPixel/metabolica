import { describe, expect, it } from "vitest";
import { chipWidth, fitMoleculeSize, MIN_MOLECULE_SIZE } from "../reactionLayout";

describe("fitMoleculeSize", () => {
  it("caps the drawing at the maximum on very wide rows", () => {
    expect(fitMoleculeSize({ width: 2000, left: 1, right: 1, arrowWidth: 28, max: 264 })).toBe(264);
  });

  it("never returns a size whose cards overflow the row", () => {
    for (let width = 500; width <= 1500; width += 37) {
      for (let cards = 2; cards <= 5; cards++) {
        const size = fitMoleculeSize({ width, left: cards - 2 || 1, right: 1, arrowWidth: 80, max: 264 });
        if (size === null) continue;
        const n = (cards - 2 || 1) + 1;
        expect(n * (size + 26) + 80 + 24 + (n - 2) * 30).toBeLessThanOrEqual(width);
        expect(size % 8).toBe(0);
      }
    }
  });

  it("gives up (wraps) rather than drawing unreadably small structures", () => {
    expect(fitMoleculeSize({ width: 600, left: 3, right: 3, arrowWidth: 28, max: 264 })).toBeNull();
    expect(MIN_MOLECULE_SIZE).toBeGreaterThanOrEqual(112);
  });

  it("widens chips with their multiplier", () => {
    expect(chipWidth("NADH", 2)).toBeGreaterThan(chipWidth("NADH", 1));
  });
});
