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
  /**
   * Optional tracing labels for the carbons of this molecule, one per carbon atom in the order the
   * carbons appear in `smiles` (so the array length must equal the number of C atoms; checked by
   * scripts/check-balance.py). Shown next to each carbon when the student turns on "Carbon
   * numbering". What the labels mean is defined per pathway in `Pathway.carbonNumbering`
   * (e.g. glycolysis: the position of the carbon in the original glucose). For a molecule drawn
   * ×2 whose two copies come from different halves, or a symmetric molecule whose two ends are
   * interchangeable, use "a/b" (e.g. "3/4"). Use "" for a carbon that is not being traced (e.g. the
   * carbons of lipoamide): nothing is drawn and it is ignored by the conservation check.
   */
  carbonLabels?: string[];
}

/**
 * Where in the cell the reaction (or the transport event) happens. Kept as
 * data rather than prose so the UI can show it as a chip and the validator
 * can check it. Display names live in src/lib/compartments.ts.
 */
export type Compartment =
  | "cytosol"
  | "matrix"
  | "inner_membrane"
  | "outer_membrane"
  | "intermembrane_space"
  | "er_lumen"
  | "er_membrane"
  | "lipid_droplet"
  | "peroxisome";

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
   * Enzyme Commission number(s), e.g. "2.7.1.11". Use an array when the step
   * lumps several enzymes or isozymes with different EC numbers (e.g. the
   * debranching enzyme's two activities). Required on every non-transport
   * reaction step; checked by validate:data.
   */
  ec?: string | string[];
  /** Cellular compartment where this step takes place. */
  compartment?: Compartment;
  /**
   * True for a carrier/translocase step: the molecule is moved across a
   * membrane but not chemically changed. Transport steps are numbered like
   * reactions, are exempt from the atom-balance check (which instead
   * requires the substrate and product to be the same species), and need no
   * EC number (TCDB / SLC names go in `enzyme`).
   */
  transport?: boolean;
  /** Standard transformed Gibbs energy change, ΔG°′ in kJ/mol (pH 7, 25 °C, 1 M). Per mole of the reaction as drawn. Only set when a source gives a value. */
  dG0prime?: number;
  /** Actual in-cell ΔG in kJ/mol (e.g. measured in erythrocytes), when a source gives one. */
  dG_cell?: number;
  /** Where the ΔG values come from, e.g. "Lehninger 8e, Ch. 14". Required whenever dG0prime or dG_cell is set. */
  dG_source?: string;
  /**
   * Enzyme-bound or prosthetic cofactors and vitamin-derived coenzymes that
   * the enzyme needs (TPP, PLP, biotin, lipoamide, FAD in SDH…). Free
   * co-substrates such as NAD⁺ or ATP are NOT listed here — they are shown
   * as badges derived from the *_change fields.
   */
  cofactors?: { name: string; name_es: string; vitamin?: string }[];
  /**
   * Optional "electron and proton flow" view of this step (per pair of electrons): the electron carriers in
   * order, which side of the membrane is "top" and "bottom", and how many protons are pumped from bottom to
   * top, taken up from the bottom for the chemistry, or flow back from top to bottom.
   */
  flow?: StepFlow;
  /** Short clinical note: a disease, deficiency, toxin or drug that acts at this step. Always paired with `clinical_es`. */
  clinical?: string;
  clinical_es?: string;
  /** Keys into REFERENCES (src/data/references.ts). Falls back to the pathway's own `refs`. */
  refs?: string[];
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
  /** Default reference keys (see REFERENCES) shown on every step of this pathway that has no `refs` of its own. */
  refs?: string[];
  /** One-line legend shown when "Carbon numbering" is on, saying what the carbon labels refer to. Needed by any pathway whose molecules carry `carbonLabels`. */
  carbonNumbering?: { en: string; es: string };
}

export interface StepFlow {
  top: string;
  top_es: string;
  bottom: string;
  bottom_es: string;
  carriers: { en: string; es: string }[];
  pumped?: number;
  consumed?: number;
  returned?: number;
  note: string;
  note_es: string;
}
