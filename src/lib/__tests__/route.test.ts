import { describe, expect, it } from "vitest";
import { formatRoute, parseRoute } from "../route";

const known = (id: string) => (id === "glycolysis" ? [1, 2, 3, 10] : id === "tca" ? [1, 2] : null);

describe("route", () => {
  it("round-trips every kind of route", () => {
    for (const hash of ["#/", "#/regulation", "#/review", "#/map", "#/sources", "#/glycolysis", "#/glycolysis/10"]) {
      expect(formatRoute(parseRoute(hash, known))).toBe(hash);
    }
  });

  it("treats an empty hash as home", () => {
    expect(parseRoute("", known)).toEqual({ screen: "home" });
    expect(parseRoute("#", known)).toEqual({ screen: "home" });
  });

  it("falls back to home for an unknown pathway", () => {
    expect(parseRoute("#/nonsense/3", known)).toEqual({ screen: "home" });
  });

  it("falls back to the pathway's first card for an unknown or malformed step", () => {
    expect(parseRoute("#/glycolysis/99", known)).toEqual({ screen: "pathway", pathwayId: "glycolysis" });
    expect(parseRoute("#/glycolysis/abc", known)).toEqual({ screen: "pathway", pathwayId: "glycolysis" });
    expect(parseRoute("#/glycolysis/-1", known)).toEqual({ screen: "pathway", pathwayId: "glycolysis" });
  });

  it("does not let a hash inject anything beyond ids", () => {
    expect(parseRoute("#/<script>/1", known)).toEqual({ screen: "home" });
    expect(parseRoute("#/glycolysis/1/extra/parts", known)).toEqual({ screen: "pathway", pathwayId: "glycolysis", stepId: 1 });
  });
});
