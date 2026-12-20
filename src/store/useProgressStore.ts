import { create } from "zustand";
import { applySitting, sanitizeProgress, stepKey, type ProgressMap, type StepRecord } from "../lib/progress";

const STORAGE_KEY = "metabolica-progress-v1";

function load(): ProgressMap {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? sanitizeProgress(JSON.parse(raw)) : {};
  } catch {
    return {};
  }
}

function save(map: ProgressMap) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Storage blocked or full: progress just lasts for this session.
  }
}

interface Sitting {
  key: string;
  before: StepRecord | undefined;
  allCorrect: boolean;
}

interface ProgressState {
  records: ProgressMap;
  /** The step currently being answered; its answers are folded into one result. */
  sitting: Sitting | null;
  /** Records one answer. A sitting passes only if every answer in it was correct, however many questions it had. */
  answer: (pathwayId: string, stepId: number, correct: boolean) => void;
  /** Call when the student moves to another step, so the next answer starts a new sitting. */
  endSitting: () => void;
  reset: () => void;
}

export const useProgressStore = create<ProgressState>((set, get) => ({
  records: load(),
  sitting: null,

  answer: (pathwayId, stepId, correct) => {
    const key = stepKey(pathwayId, stepId);
    const prev = get().sitting;
    const sitting: Sitting =
      prev && prev.key === key
        ? { ...prev, allCorrect: prev.allCorrect && correct }
        : { key, before: get().records[key], allCorrect: correct };
    // Recomputed from the state before the sitting, so a second answer on the same step never counts twice.
    const records = { ...get().records, [key]: applySitting(sitting.before, sitting.allCorrect, Date.now()) };
    save(records);
    set({ records, sitting });
  },

  endSitting: () => set({ sitting: null }),

  reset: () => {
    save({});
    set({ records: {}, sitting: null });
  },
}));
