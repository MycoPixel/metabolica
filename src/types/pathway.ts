export interface Molecule {
  name: string;
  /** Spanish translation of `name`, e.g. "Glucosa" for "Glucose". Falls back to `name` if omitted. */
  name_es?: string;
  /** SMILES string used to render the 2D structure with smiles-drawer */
  smiles: string;
  /** Stoichiometric multiplier to display (e.g. 2, once glycolysis splits into two trioses) */
  multiplier?: number;
  /**
   * If the SMILES ends in a wildcard atom ("*"), this text replaces its
   * rendered "*" glyph — e.g. smiles: "CC(=O)S*", groupLabel: "CoA" draws
   * the acetyl-thioester bonded to a "CoA" label instead of a full
   * Coenzyme A structure.
   */
  groupLabel?: string;
  /** Number of carbon atoms, shown next to the name as e.g. "(6C)". Omit to hide the count entirely (e.g. for oxidative phosphorylation, where it's not a meaningful metric). */
  carbons?: number;
  /**
   * True when `carbons` counts only the drawn/simplified structure (e.g.
   * Acetyl-CoA's carbons excludes the CoA body). Renders as "(2C*)" with
   * a footnote explaining the asterisk.
   */
  approximateCarbons?: boolean;
}

export interface PathwayStep {
  id: number;
  name: string;
  /** Spanish translation of `name`. Falls back to `name` if omitted. */
  name_es?: string;
  substrates: Molecule[];
  products: Molecule[];
  enzyme: string;
  /** Spanish translation of `enzyme`. Falls back to `enzyme` if omitted. */
  enzyme_es?: string;
  atp_change: number;
  nadh_change: number;
  fadh2_change: number;
  /**
   * Fully overrides the badge(s) normally derived from atp_change, for
   * reactions where the numeric value is a cost/yield *equivalent* rather
   * than a literal ATP↔ADP swap. Two real cases in this data set:
   *  - TCA's succinyl-CoA synthetase actually produces GDP→GTP (a
   *    nucleoside diphosphate kinase converts that to ATP afterward), not
   *    ADP→ATP directly — same count, different nucleotide.
   *  - Fatty-acyl-CoA synthetase and argininosuccinate synthetase cleave
   *    ATP all the way to AMP + PPi (not to ADP), which is chemically one
   *    ATP consumed, priced as "2 ATP-equivalents" because the cell then
   *    spends more energy hydrolyzing that PPi to pull the reaction
   *    forward — so atp_change: -2 there does NOT mean two ATP molecules.
   * When present, this replaces the default ADP/ATP badge(s) entirely;
   * atp_change itself is left alone since it still drives the running
   * energy tracker correctly.
   */
  atpBadgeOverride?: {
    substrates: { label: string; multiplier: number }[];
    products: { label: string; multiplier: number }[];
  };
  /** NADPH produced (or consumed) by this step. Optional — most pathways don't touch NADPH, so this defaults to 0 and the NADPH delta/stat only renders when a pathway actually uses it. */
  nadph_change?: number;
  description: string;
  /** Spanish translation of `description`. Supports the same "**bold**" markup. Falls back to `description` if omitted. */
  description_es?: string;
  /**
   * Marks a non-reaction step that shows explanatory content instead of a
   * molecule flow and enzyme quiz — "diagram" for a static overview figure,
   * "summary" for the cross-pathway ATP-yield recap (glycolysis + TCA +
   * oxidative phosphorylation combined), "note" for a plain text-only aside
   * scoped to this pathway, and "glycolysisOverview" /
   * "gluconeogenesisOverview" / "tcaOverview" / "ureaOverview" /
   * "coriOverview" / "lipolysisOverview" / "betaOxidationOverview" /
   * "fattyAcidSynthesisOverview" / "pentosePhosphateOverview" /
   * "glycogenesisOverview" / "glycogenolysisOverview" /
   * "aminoAcidOverview" / "ketogenesisOverview" / "ketolysisOverview"
   * for each pathway's own whole-pathway at-a-glance table. Omit for a
   * normal reaction step.
   */
  specialContent?:
    | "diagram"
    | "summary"
    | "note"
    | "glycolysisOverview"
    | "gluconeogenesisOverview"
    | "tcaOverview"
    | "ureaOverview"
    | "coriOverview"
    | "lipolysisOverview"
    | "betaOxidationOverview"
    | "fattyAcidSynthesisOverview"
    | "pentosePhosphateOverview"
    | "glycogenesisOverview"
    | "glycogenolysisOverview"
    | "aminoAcidOverview"
    | "ketogenesisOverview"
    | "ketolysisOverview";
}

export interface Pathway {
  id: string;
  name: string;
  /** Spanish translation of `name`. Falls back to `name` if omitted. */
  name_es?: string;
  subtitle: string;
  /** Spanish translation of `subtitle`. Falls back to `subtitle` if omitted. */
  subtitle_es?: string;
  /** Hex accent color */
  color: string;
  active: boolean;
  steps?: PathwayStep[];
  /** Hides the running ATP/NADH/FADH2 energy tracker for this pathway — e.g. oxidative phosphorylation, where a single cumulative ATP number is misleading since NADH and FADH2 have different yields. */
  hideEnergyTracker?: boolean;
}
