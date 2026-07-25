import type { PathwayStep } from "../types/pathway";

export type CofactorColorKey = "atp" | "nadh" | "fadh2" | "nadph";

export interface CofactorBadge {
  /** Display label, e.g. "ATP", "NAD⁺", "FADH₂" */
  label: string;
  /** Stoichiometric count for this step, e.g. 2 for "2× ATP" */
  multiplier: number;
  colorKey: CofactorColorKey;
}

/**
 * Steps that already model a cofactor explicitly as a drawn Molecule
 * (e.g. ATP synthase, which shows full ADP/ATP structures) shouldn't also
 * get a duplicate text badge — this checks whether any substrate/product
 * name already refers to one of the cofactors we'd otherwise derive.
 */
const COFACTOR_NAME_VARIANTS = new Set([
  "atp",
  "adp",
  "nad+",
  "nadh",
  "fad",
  "fadh2",
  "nadp+",
  "nadph",
]);

function normalizeName(name: string): string {
  return name
    .toLowerCase()
    .replace(/₂/g, "2")
    .replace(/⁺/g, "+")
    .trim();
}

function stepAlreadyDrawsCofactors(step: PathwayStep): boolean {
  return [...step.substrates, ...step.products].some((m) => COFACTOR_NAME_VARIANTS.has(normalizeName(m.name)));
}

/**
 * Derives the ATP/ADP, NAD⁺/NADH, FAD/FADH₂ and NADP⁺/NADPH badges implied
 * by a step's atp_change / nadh_change / fadh2_change / nadph_change fields,
 * so these cofactors can be shown as simple text labels alongside the main
 * reactants and products without needing a full drawn structure — and
 * without hand-editing every pathway's step data.
 *
 * A positive change means the "high-energy"/reduced form is produced from
 * the "low-energy"/oxidized form (e.g. NAD⁺ → NADH); negative means the
 * reverse (e.g. NADH → NAD⁺, as in the electron transport chain).
 *
 * Non-integer deltas (e.g. ATP synthase's average 2.5 ATP per NADH) aren't
 * literal single-reaction stoichiometry, so they're skipped here — those
 * steps already draw the cofactor explicitly as a Molecule.
 */
export function getCofactorBadges(step: PathwayStep): {
  substrateBadges: CofactorBadge[];
  productBadges: CofactorBadge[];
} {
  const substrateBadges: CofactorBadge[] = [];
  const productBadges: CofactorBadge[] = [];

  if (stepAlreadyDrawsCofactors(step)) {
    return { substrateBadges, productBadges };
  }

  function addPair(value: number | undefined, lowForm: string, highForm: string, colorKey: CofactorColorKey) {
    if (!value || !Number.isInteger(value)) return;
    const multiplier = Math.abs(value);
    if (value > 0) {
      substrateBadges.push({ label: lowForm, multiplier, colorKey });
      productBadges.push({ label: highForm, multiplier, colorKey });
    } else {
      substrateBadges.push({ label: highForm, multiplier, colorKey });
      productBadges.push({ label: lowForm, multiplier, colorKey });
    }
  }

  if (step.atpBadgeOverride) {
    substrateBadges.push(
      ...step.atpBadgeOverride.substrates.map((s) => ({ ...s, colorKey: "atp" as const }))
    );
    productBadges.push(
      ...step.atpBadgeOverride.products.map((p) => ({ ...p, colorKey: "atp" as const }))
    );
  } else {
    addPair(step.atp_change, "ADP", "ATP", "atp");
  }
  addPair(step.nadh_change, "NAD⁺", "NADH", "nadh");
  addPair(step.fadh2_change, "FAD", "FADH₂", "fadh2");
  addPair(step.nadph_change, "NADP⁺", "NADPH", "nadph");

  return { substrateBadges, productBadges };
}
