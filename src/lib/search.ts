import { PATHWAYS } from "../data/pathways";
import type { PathwayStep } from "../types/pathway";

// A flat, precomputed index of every "real" reaction step across every
// pathway (overview/note/diagram/summary steps are skipped — they have
// no single enzyme or molecule list worth matching against). Built once
// at module load since PATHWAYS is static data.

export interface SearchableStep {
  pathwayId: string;
  stepIndex: number; // array index into that pathway's steps — what goToStep/openPathwayAtStep expects
  stepId: number;
  enzyme_en: string;
  enzyme_es: string;
  moleculeNames_en: string[];
  moleculeNames_es: string[];
  /** EC number(s), so "2.7.1.11" finds PFK-1. */
  ec: string[];
}

function isRealReactionStep(step: PathwayStep): boolean {
  return !step.specialContent;
}

export const SEARCH_INDEX: SearchableStep[] = PATHWAYS.flatMap((pathway) => {
  const steps = pathway.steps ?? [];
  return steps
    .map((step, stepIndex) => ({ step, stepIndex }))
    .filter(({ step }) => isRealReactionStep(step))
    .map(({ step, stepIndex }) => ({
      pathwayId: pathway.id,
      stepIndex,
      stepId: step.id,
      enzyme_en: step.enzyme,
      enzyme_es: step.enzyme_es ?? step.enzyme,
      moleculeNames_en: [...step.substrates, ...step.products].map((m) => m.name),
      moleculeNames_es: [...step.substrates, ...step.products].map((m) => m.name_es ?? m.name),
      ec: step.ec === undefined ? [] : Array.isArray(step.ec) ? step.ec : [step.ec],
    }));
});

// Lowercase + strip accents, so "glucogeno" (no accent, easy to type)
// matches "Glucógeno" and searches are case-insensitive either way.
export function normalizeSearchText(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export interface SearchResult {
  entry: SearchableStep;
  /** The specific term that matched, for display (e.g. "Piruvato") — whichever candidate string hit first. */
  matchedTerm: string;
}

const MAX_RESULTS = 20;

export function searchSteps(query: string): SearchResult[] {
  const q = normalizeSearchText(query);
  if (q.length < 2) return [];

  const results: SearchResult[] = [];

  for (const entry of SEARCH_INDEX) {
    const candidates = [entry.enzyme_en, entry.enzyme_es, ...entry.moleculeNames_en, ...entry.moleculeNames_es, ...entry.ec];
    const match = candidates.find((c) => c && normalizeSearchText(c).includes(q));
    if (match) {
      results.push({ entry, matchedTerm: match });
      if (results.length >= MAX_RESULTS) break;
    }
  }

  return results;
}
