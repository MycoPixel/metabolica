import type { Molecule, PathwayStep } from "../types/pathway";
import { getCofactorBadges, type CofactorBadge } from "./cofactors";
import COFACTOR_TABLE from "../data/shared/cofactorStructures.json";

/**
 * "Open in EnlaceCraft": a link that hands the structures shown in a step to
 * the EnlaceCraft editor as a one-step reaction. The format is documented in
 * EnlaceCraft's README ("Opening a reaction from a link"): a `#reaction=` URL
 * fragment holding URL-safe base64 JSON, so nothing is sent to a server.
 *
 * Only what the reaction card shows goes over: each structure's SMILES, its
 * stoichiometric multiplier, the CoA/ACP text of a `*` atom, and the cofactors
 * the card shows as badges (ATP, NADH...) drawn from src/data/shared/cofactorStructures.json.
 * Carbon labels, enzyme names and energetics deliberately stay behind.
 */

export const ENLACECRAFT_URL: string =
  (import.meta.env.VITE_ENLACECRAFT_URL as string | undefined) ?? "https://enlacecraft.vercel.app/";

/** Limits EnlaceCraft enforces on the receiving side (src/io/reactionLink.ts). */
export const ENLACECRAFT_LIMITS = { maxPerSide: 8, maxSmilesChars: 2000, maxLabelChars: 12 } as const;
export const SMILES_PATTERN = /^[A-Za-z0-9@+\-[\]()=#$%/.\\*:]+$/;
export const LABEL_PATTERN = /^[\p{L}\p{N}'′+\-−(),.]{1,12}$/u;
const COEFFICIENT_PATTERN = /^\d{1,3}(\/\d{1,3})?$/;

interface WireComponent {
  s: string;
  c?: string;
  l?: string;
}

function toWire(m: Molecule): WireComponent {
  const wire: WireComponent = { s: m.smiles };
  if (m.multiplier && m.multiplier > 1) wire.c = String(m.multiplier);
  if (m.smiles.includes("*") && m.groupLabel) wire.l = m.groupLabel;
  return wire;
}

const COFACTOR_STRUCTURES = COFACTOR_TABLE.structures as Record<string, { smiles: string }>;

/** A cofactor badge (ATP, NAD⁺...) as a structure; null if the table has no drawing for it. */
function badgeToWire(b: CofactorBadge): WireComponent | null {
  const entry = COFACTOR_STRUCTURES[b.label];
  if (!entry) return null;
  return { s: entry.smiles, ...(b.multiplier > 1 ? { c: String(b.multiplier) } : {}) };
}

/** What the card shows on each side: the drawn molecules, then the cofactor badges. */
function sides(step: PathwayStep): { reactants: WireComponent[]; products: WireComponent[]; missing: string[] } {
  const { substrateBadges, productBadges } = getCofactorBadges(step);
  const missing: string[] = [];
  const add = (badges: CofactorBadge[]) =>
    badges.flatMap((b) => {
      const w = badgeToWire(b);
      if (!w) missing.push(b.label);
      return w ? [w] : [];
    });
  return {
    reactants: [...step.substrates.map(toWire), ...add(substrateBadges)],
    products: [...step.products.map(toWire), ...add(productBadges)],
    missing,
  };
}

/** Why a step can't be sent, or null when it can. */
export function enlaceCraftProblem(step: PathwayStep): string | null {
  if (step.specialContent || !step.substrates?.length || !step.products?.length) return "no structures";
  const { reactants, products, missing } = sides(step);
  if (missing.length) return `no structure for ${missing.join(", ")}`;
  if (reactants.length > ENLACECRAFT_LIMITS.maxPerSide || products.length > ENLACECRAFT_LIMITS.maxPerSide) {
    return "too many structures";
  }
  for (const w of [...reactants, ...products]) {
    if (w.s.length > ENLACECRAFT_LIMITS.maxSmilesChars || !SMILES_PATTERN.test(w.s)) return `unsupported SMILES ${w.s}`;
    if (w.c && !COEFFICIENT_PATTERN.test(w.c)) return `unsupported coefficient ${w.c}`;
    if (w.l && !LABEL_PATTERN.test(w.l)) return `unsupported group label ${w.l}`;
  }
  return null;
}

function base64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** The link for a step, or null when the step has nothing EnlaceCraft could draw. */
export function enlaceCraftUrl(step: PathwayStep, base: string = ENLACECRAFT_URL): string | null {
  if (enlaceCraftProblem(step)) return null;
  const { reactants, products } = sides(step);
  const doc = { v: 1, source: "Metabolica", reactants, products };
  const url = new URL(base);
  url.hash = `reaction=${base64Url(JSON.stringify(doc))}`;
  return url.toString();
}

/** The step as a reaction SMILES ("reactants>>products", cofactors included), or null when it has none. */
export function reactionSmiles(step: PathwayStep): string | null {
  if (enlaceCraftProblem(step)) return null;
  const { reactants, products } = sides(step);
  // Reaction SMILES has no coefficients: a molecule that appears twice is written twice.
  const join = (side: WireComponent[]) =>
    side.flatMap((w) => Array.from({ length: /^\d+$/.test(w.c ?? "") ? Number(w.c) : 1 }, () => w.s)).join(".");
  return `${join(reactants)}>>${join(products)}`;
}
