import type { Molecule, PathwayStep } from "../types/pathway";

/**
 * "Open in EnlaceCraft": a link that hands the structures shown in a step to
 * the EnlaceCraft editor as a one-step reaction. The format is documented in
 * EnlaceCraft's README ("Opening a reaction from a link"): a `#reaction=` URL
 * fragment holding URL-safe base64 JSON, so nothing is sent to a server.
 *
 * Only what the reaction card draws goes over: each structure's SMILES, its
 * stoichiometric multiplier and the CoA/ACP text of a `*` atom. Carbon labels,
 * enzyme names, cofactor badges and energetics deliberately stay behind.
 */

export const ENLACECRAFT_URL: string =
  (import.meta.env.VITE_ENLACECRAFT_URL as string | undefined) ?? "https://enlacecraft.vercel.app/";

/** Limits EnlaceCraft enforces on the receiving side (src/io/reactionLink.ts). */
export const ENLACECRAFT_LIMITS = { maxPerSide: 8, maxSmilesChars: 2000, maxLabelChars: 12 } as const;
export const SMILES_PATTERN = /^[A-Za-z0-9@+\-[\]()=#$%/.\\*:]+$/;
export const LABEL_PATTERN = /^[\p{L}\p{N}'′+-]{1,12}$/u;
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

/** Why a step can't be sent, or null when it can. Also used by the data validator. */
export function enlaceCraftProblem(step: PathwayStep): string | null {
  const { substrates, products } = step;
  if (step.specialContent || !substrates?.length || !products?.length) return "no structures";
  if (substrates.length > ENLACECRAFT_LIMITS.maxPerSide || products.length > ENLACECRAFT_LIMITS.maxPerSide) {
    return "too many structures";
  }
  for (const m of [...substrates, ...products]) {
    const w = toWire(m);
    if (w.s.length > ENLACECRAFT_LIMITS.maxSmilesChars || !SMILES_PATTERN.test(w.s)) {
      return `unsupported SMILES for ${m.name}`;
    }
    if (w.c && !COEFFICIENT_PATTERN.test(w.c)) return `unsupported coefficient for ${m.name}`;
    if (w.l && !LABEL_PATTERN.test(w.l)) return `unsupported group label for ${m.name}`;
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
  const doc = {
    v: 1,
    source: "Metabolica",
    reactants: step.substrates.map(toWire),
    products: step.products.map(toWire),
  };
  const url = new URL(base);
  url.hash = `reaction=${base64Url(JSON.stringify(doc))}`;
  return url.toString();
}
