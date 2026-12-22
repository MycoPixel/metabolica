/** The last step the student had open, so the home screen can offer to go back to it. */
const KEY = "metabolica-last";

export interface LastVisit {
  pathwayId: string;
  stepId: number;
}

export function saveLastVisit(visit: LastVisit): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(visit));
  } catch {
    // Storage can be unavailable (private windows); then there is simply nothing to continue.
  }
}

export function readLastVisit(): LastVisit | null {
  try {
    const value = JSON.parse(window.localStorage.getItem(KEY) ?? "null") as Partial<LastVisit> | null;
    return value && typeof value.pathwayId === "string" && typeof value.stepId === "number"
      ? { pathwayId: value.pathwayId, stepId: value.stepId }
      : null;
  } catch {
    return null;
  }
}
