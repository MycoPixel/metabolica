import type { AllostericSignal, Hormone, PhysiologicalState } from "../types/regulation";

// Shared between RegulationScreen.tsx (the full cross-pathway map) and
// RegulationChips.tsx (the small in-context tags on individual pathway
// steps), so a hormone always reads as the same color everywhere in the
// app.

export const STATE_COLOR: Record<PhysiologicalState, string> = {
  fed: "#15803D",
  fasting: "#EA580C",
  exercise: "#DC2626",
};

export const HORMONE_COLOR: Record<Hormone, string> = {
  insulin: "#15803D",
  glucagon: "#EA580C",
  epinephrine: "#DC2626",
  cortisol: "#7C3AED",
};

export const ALLOSTERIC_SIGNAL_COLOR: Record<AllostericSignal, string> = {
  energy: "#0369A1",
  metabolite: "#A21CAF",
  covalent: "#B45309",
};
