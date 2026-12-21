import type { Pathway } from "../types/pathway";
import glycolysis from "./glycolysis.json";
import tca from "./tca.json";
import etc from "./etc.json";
import urea from "./urea.json";
import cori from "./cori.json";
import gluconeogenesis from "./gluconeogenesis.json";
import lipolysis from "./lipolysis.json";
import betaOxidation from "./beta-oxidation.json";
import fattyAcidSynthesis from "./fatty-acid-synthesis.json";
import pentosePhosphate from "./pentose-phosphate.json";
import glycogenesis from "./glycogenesis.json";
import glycogenolysis from "./glycogenolysis.json";
import aminoAcidCatabolism from "./amino-acid-catabolism.json";
import ketogenesis from "./ketogenesis.json";
import ketolysis from "./ketolysis.json";
import pdh from "./pyruvate-dehydrogenase.json";
import nadhShuttles from "./nadh-shuttles.json";
import glyoxylateCycle from "./glyoxylate-cycle.json";
import polyolPathway from "./polyol-pathway.json";
import cholesterolSynthesis from "./cholesterol-synthesis.json";
import pyrimidineSynthesis from "./pyrimidine-synthesis.json";
import purineCatabolism from "./purine-catabolism.json";

/**
 * PATHWAY REGISTRY
 * ------------------------------------------------------------------
 * To add a new pathway:
 *
 *   1. Create src/data/<pathway-id>.json with the same shape as
 *      glycolysis.json (id, name, subtitle, color, active, steps[]).
 *   2. Import it below and add it to PATHWAYS.
 *   3. Set "active": true once its steps are filled in.
 *
 * No component code needs to change — Home.tsx and the explorer
 * screen are both driven entirely by this array.
 * ------------------------------------------------------------------
 */
export const PATHWAYS: Pathway[] = [
  glycolysis as Pathway,
  pdh as Pathway,
  tca as Pathway,
  etc as Pathway,
  nadhShuttles as Pathway,
  urea as Pathway,
  cori as Pathway,
  gluconeogenesis as Pathway,
  lipolysis as Pathway,
  betaOxidation as Pathway,
  fattyAcidSynthesis as Pathway,
  pentosePhosphate as Pathway,
  glycogenesis as Pathway,
  glycogenolysis as Pathway,
  aminoAcidCatabolism as Pathway,
  ketogenesis as Pathway,
  ketolysis as Pathway,
  glyoxylateCycle as Pathway,
  polyolPathway as Pathway,
  cholesterolSynthesis as Pathway,
  pyrimidineSynthesis as Pathway,
  purineCatabolism as Pathway,
];

export function getPathway(id: string): Pathway | undefined {
  return PATHWAYS.find((p) => p.id === id);
}
