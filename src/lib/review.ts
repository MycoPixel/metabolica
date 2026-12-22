import type { Pathway, PathwayStep } from "../types/pathway";
import { PATHWAYS, getPathway } from "../data/pathways";
import { stepKey, parseKey } from "./progress";

// Which steps can be reviewed, in teaching order. Overview cards and diagrams have no questions to ask.

export const isReviewable = (s: PathwayStep) => !s.specialContent && !s.transport;

export const reviewableStepIds = (p: Pathway): number[] => (p.steps ?? []).filter(isReviewable).map((s) => s.id);

/** Every step that can be reviewed, or only those of the given pathways (the student's list). */
export const allReviewableKeys = (only?: readonly string[]): string[] =>
  PATHWAYS.filter((p) => p.active && (!only || only.includes(p.id))).flatMap((p) =>
    reviewableStepIds(p).map((id) => stepKey(p.id, id))
  );

export function lookupStep(key: string): { pathway: Pathway; step: PathwayStep } | null {
  const parsed = parseKey(key);
  if (!parsed) return null;
  const pathway = getPathway(parsed.pathwayId);
  const step = pathway?.steps?.find((s) => s.id === parsed.stepId);
  return pathway && step ? { pathway, step } : null;
}
