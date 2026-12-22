import { describe, expect, it } from "vitest";
import { cleanName, freeName, listCode, listFileName, listFileText, listLink, parseSharedList } from "../lists";

const known = ["glycolysis", "tca", "etc"];
const list = { name: "Bioquímica I — ñandú", pathways: ["tca", "glycolysis"] };

describe("sharing a study list", () => {
  it("survives the trip as a file, as a link and as a bare code", () => {
    const expected = { ...list, skipped: 0 };
    expect(parseSharedList(listFileText(list), known)).toEqual(expected);
    expect(parseSharedList(listLink(list, "https://example.org/app/"), known)).toEqual(expected);
    expect(parseSharedList(`  ${listCode(list)}  `, known)).toEqual(expected);
  });

  it("leaves out pathways this version does not have, and says how many", () => {
    const text = listFileText({ name: "X", pathways: ["tca", "photosynthesis", "tca"] });
    expect(parseSharedList(text, known)).toEqual({ name: "X", pathways: ["tca"], skipped: 1 });
  });

  it("rejects anything that is not a list", () => {
    for (const input of [
      "",
      "hello",
      "{}",
      "[1,2]",
      '{"format":"metabolica-list","version":2,"name":"X","pathways":["tca"]}',
      '{"format":"metabolica-list","version":1,"name":"  ","pathways":["tca"]}',
      '{"format":"metabolica-list","version":1,"name":"X","pathways":[{"toString":1}]}',
      '{"format":"metabolica-list","version":1,"name":"X","pathways":"tca"}',
      "x".repeat(30_000),
    ]) {
      expect(parseSharedList(input, known), input.slice(0, 80)).toBeNull();
    }
  });

  it("tidies names", () => {
    expect(cleanName("  a\n\u202eb   c ")).toBe("a b c");
    expect(cleanName("n".repeat(200))).toHaveLength(60);
    expect(listFileName("Bioquímica I / 2027")).toBe("metabolica-bioquimica-i-2027.json");
    expect(freeName("A", ["A", "A (2)"])).toBe("A (3)");
  });
});
