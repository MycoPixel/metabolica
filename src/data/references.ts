// Bibliographic sources cited by pathway steps (`refs: ["lehninger-8e-14"]`).
// Keys are checked by `npm run validate:data`, so a typo can't silently
// produce an empty citation. Chapter-level on purpose: a student can open the
// book at the right chapter; page numbers differ between printings.

export interface Reference {
  /** Short form shown in the UI. */
  short: string;
  /** Full citation, shown as a tooltip. */
  full: string;
}

const LEHNINGER = "Nelson DL, Cox MM. Lehninger Principles of Biochemistry, 8th ed. W. H. Freeman, 2021.";

export const REFERENCES: Record<string, Reference> = {
  "lehninger-8e-14": { short: "Lehninger 8e, Ch. 14", full: `${LEHNINGER} Ch. 14: Glycolysis, Gluconeogenesis, and the Pentose Phosphate Pathway.` },
  "lehninger-8e-15": { short: "Lehninger 8e, Ch. 15", full: `${LEHNINGER} Ch. 15: Principles of Metabolic Regulation, Illustrated with the Metabolism of Glucose and Glycogen.` },
  "lehninger-8e-16": { short: "Lehninger 8e, Ch. 16", full: `${LEHNINGER} Ch. 16: The Citric Acid Cycle.` },
  "lehninger-8e-17": { short: "Lehninger 8e, Ch. 17", full: `${LEHNINGER} Ch. 17: Fatty Acid Catabolism.` },
  "lehninger-8e-18": { short: "Lehninger 8e, Ch. 18", full: `${LEHNINGER} Ch. 18: Amino Acid Oxidation and the Production of Urea.` },
  "lehninger-8e-19": { short: "Lehninger 8e, Ch. 19", full: `${LEHNINGER} Ch. 19: Oxidative Phosphorylation.` },
  "lehninger-8e-21": { short: "Lehninger 8e, Ch. 21", full: `${LEHNINGER} Ch. 21: Lipid Biosynthesis.` },
  "lehninger-8e-23": { short: "Lehninger 8e, Ch. 23", full: `${LEHNINGER} Ch. 23: Hormonal Regulation and Integration of Mammalian Metabolism.` },
  "lehninger-8e-22": { short: "Lehninger 8e, Ch. 22", full: `${LEHNINGER} Ch. 22: Biosynthesis of Amino Acids, Nucleotides, and Related Molecules.` },
  "brownlee-2001": {
    short: "Brownlee 2001",
    full: "Brownlee M. Biochemistry and molecular cell biology of diabetic complications. Nature 414:813–820, 2001. Review of the polyol pathway and other proposed mechanisms of hyperglycaemic damage.",
  },
  ommbid: {
    short: "OMMBID",
    full: "Valle DL, Antonarakis S, Ballabio A, Beaudet AL, Mitchell GA, eds. The Online Metabolic and Molecular Bases of Inherited Disease. McGraw-Hill (ommbid.mhmedical.com). Source for the clinical notes.",
  },
  equilibrator: {
    short: "eQuilibrator",
    full: "Flamholz A, Noor E, Bar-Even A, Milo R. eQuilibrator — the biochemical thermodynamics calculator. Nucleic Acids Res 40:D770–D775, 2012 (equilibrator.weizmann.ac.il). Use to cross-check ΔG°′ at other pH / ionic strength.",
  },
};
