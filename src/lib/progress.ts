// Spaced repetition for the quiz (a Leitner ladder). Everything here is pure: the store feeds it the clock
// and the saved records, and tests can do the same.
//
// One record per reaction step. A step starts in box 0; answering all of its questions correctly in one
// sitting moves it up a box and schedules it further out, a wrong answer sends it back to box 0.

export const DAY_MS = 24 * 60 * 60 * 1000;
/** Days until a step is due again, by box. Box 0 is "due right away". */
export const BOX_INTERVAL_DAYS = [0, 1, 3, 7, 21] as const;
export const MASTERED_BOX = 3;
const TOP_BOX = BOX_INTERVAL_DAYS.length - 1;

export interface StepRecord {
  box: number;
  /** Epoch ms when the step is due again. */
  due: number;
  /** Sittings in which the step was quizzed, and how many of them were fully correct. */
  seen: number;
  correct: number;
  last: number;
}

export type ProgressMap = Record<string, StepRecord>;

export const stepKey = (pathwayId: string, stepId: number) => `${pathwayId}:${stepId}`;

export function parseKey(key: string): { pathwayId: string; stepId: number } | null {
  const i = key.lastIndexOf(":");
  const stepId = Number(key.slice(i + 1));
  return i > 0 && Number.isInteger(stepId) ? { pathwayId: key.slice(0, i), stepId } : null;
}

/** The record after one sitting on a step. `allCorrect` is true only if every answer in the sitting was right. */
export function applySitting(before: StepRecord | undefined, allCorrect: boolean, now: number): StepRecord {
  const box = allCorrect ? Math.min(TOP_BOX, (before?.box ?? 0) + 1) : 0;
  return {
    box,
    due: now + BOX_INTERVAL_DAYS[box] * DAY_MS,
    seen: (before?.seen ?? 0) + 1,
    correct: (before?.correct ?? 0) + (allCorrect ? 1 : 0),
    last: now,
  };
}

/** Keys of steps that have been quizzed and are due, most overdue first. */
export function dueKeys(map: ProgressMap, now: number): string[] {
  return Object.entries(map)
    .filter(([, r]) => r.due <= now)
    .sort((a, b) => a[1].due - b[1].due)
    .map(([k]) => k);
}

export interface PathwayStats {
  total: number;
  seen: number;
  mastered: number;
  due: number;
}

export function pathwayStats(map: ProgressMap, pathwayId: string, stepIds: number[], now: number): PathwayStats {
  let seen = 0;
  let mastered = 0;
  let due = 0;
  for (const id of stepIds) {
    const r = map[stepKey(pathwayId, id)];
    if (!r) continue;
    seen++;
    if (r.box >= MASTERED_BOX) mastered++;
    if (r.due <= now) due++;
  }
  return { total: stepIds.length, seen, mastered, due };
}

/**
 * Cards for one review session: everything due first, then steps never quizzed (in pathway order) so a new
 * student still gets a session. `all` lists every reviewable step key in teaching order.
 */
export function buildSession(map: ProgressMap, all: string[], now: number, limit = 12): string[] {
  const valid = new Set(all);
  const due = dueKeys(map, now).filter((k) => valid.has(k));
  const unseen = all.filter((k) => !map[k]);
  return [...due, ...unseen].slice(0, limit);
}

/** Reads saved progress defensively: anything malformed is dropped rather than trusted. */
export function sanitizeProgress(raw: unknown): ProgressMap {
  const out: ProgressMap = {};
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return out;
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    const r = value as Partial<StepRecord> | null;
    if (!r || parseKey(key) === null) continue;
    const ok = [r.box, r.due, r.seen, r.correct, r.last].every((n) => typeof n === "number" && Number.isFinite(n));
    if (!ok || r.box! < 0 || r.box! > TOP_BOX || !Number.isInteger(r.box)) continue;
    out[key] = { box: r.box!, due: r.due!, seen: Math.max(0, r.seen!), correct: Math.max(0, r.correct!), last: r.last! };
  }
  return out;
}
