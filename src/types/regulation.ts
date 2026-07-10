// Types for the cross-pathway hormonal regulation screen. Unlike the
// per-pathway JSON files, this data isn't a reaction sequence — it's a
// set of facts ("hormone X does Y to enzyme Z in pathway W") that the
// RegulationScreen groups two different ways: by physiological state
// (what's turned on/off when you're fed, fasting, or exercising) and by
// hormone (what a single hormone touches across every pathway). Each
// fact carries both a `hormone` and a `states` list so both views can
// read from one source of truth without duplicating data.

export type Hormone = "insulin" | "glucagon" | "epinephrine" | "cortisol";

export type PhysiologicalState = "fed" | "fasting" | "exercise";

export type RegulationEffect = "activates" | "inhibits";

export interface RegulationFact {
  id: string;
  /** Must match a Pathway.id in src/data/pathways.ts — used to look up the pathway's display name and brand color, and to deep-link into it. */
  pathwayId: string;
  enzyme: string;
  enzyme_es: string;
  hormone: Hormone;
  effect: RegulationEffect;
  /** Which physiological state(s) this fact is grouped under in the state view. A fact can apply to more than one. */
  states: PhysiologicalState[];
  /**
   * Which step id(s) in that pathway's JSON this fact attaches to, so
   * PathwayExplorer can show a small in-context "Regulation" chip on the
   * matching step(s). Omit when the fact describes an overall/composite
   * flux rather than one specific reaction already modeled as a step
   * (e.g. "muscle proteolysis" isn't itself a drawn step anywhere) — the
   * fact still appears on the cross-pathway RegulationScreen either way.
   */
  stepIds?: number[];
  mechanism: string;
  mechanism_es: string;
}
