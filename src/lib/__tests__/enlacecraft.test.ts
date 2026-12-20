import { describe, expect, it } from "vitest";
import { PATHWAYS } from "../../data/pathways";
import { enlaceCraftProblem, enlaceCraftUrl, reactionSmiles } from "../enlacecraft";

function decode(url: string) {
  const token = new URL(url).hash.slice("#reaction=".length);
  const b64 = token.replace(/-/g, "+").replace(/_/g, "/");
  return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))));
}

const allSteps = PATHWAYS.flatMap((p) => (p.steps ?? []).map((s) => ({ p, s })));
const reactionSteps = allSteps.filter(({ s }) => !s.specialContent);

describe("EnlaceCraft link", () => {
  it("can be built for every reaction step in the data", () => {
    const bad = reactionSteps.filter(({ s }) => enlaceCraftProblem(s)).map(({ p, s }) => `${p.id}:${s.id} ${enlaceCraftProblem(s)}`);
    expect(bad).toEqual([]);
  });

  it("is not offered for overview cards", () => {
    for (const { s } of allSteps.filter(({ s }) => s.specialContent)) expect(enlaceCraftUrl(s)).toBeNull();
  });

  it("carries the cofactors a step shows, but no carbon labels", () => {
    const pfk = PATHWAYS.find((p) => p.id === "glycolysis")!.steps!.find((s) => /phosphofructokinase/i.test(s.enzyme))!;
    const doc = decode(enlaceCraftUrl(pfk)!);
    expect(doc.source).toBe("Metabolica");
    expect(doc.reactants).toHaveLength(2); // fructose-6-phosphate + ATP
    expect(doc.products).toHaveLength(2); // fructose-1,6-bisphosphate + ADP
    expect(JSON.stringify(doc)).not.toMatch(/carbonLabels/);
  });

  it("writes a reaction SMILES with a >> and coefficients", () => {
    const aldolase = PATHWAYS.find((p) => p.id === "glycolysis")!.steps!.find((s) => /aldolase/i.test(s.enzyme))!;
    const smiles = reactionSmiles(aldolase)!;
    expect(smiles.split(">>")).toHaveLength(2);
    expect(smiles).not.toMatch(/\s/);
  });

  it("repeats a molecule instead of writing a coefficient", () => {
    const gapdh = PATHWAYS.find((p) => p.id === "glycolysis")!.steps!.find((s) => /glyceraldehyde.*dehydrogenase/i.test(s.enzyme))!;
    const [left, right] = reactionSmiles(gapdh)!.split(">>");
    expect(left + right).not.toMatch(/\d\*/);
    const g3p = gapdh.substrates[0];
    expect(g3p.multiplier).toBe(2);
    expect(left.split(".").filter((x) => x === g3p.smiles)).toHaveLength(2);
  });
});
