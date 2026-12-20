import { create } from "zustand";

export type Screen = "home" | "pathway" | "regulation";
export type Lang = "en" | "es";

const LANG_KEY = "metabolica-lang";

function getInitialLang(): Lang {
  if (typeof window === "undefined") return "en";
  const stored = window.localStorage.getItem(LANG_KEY);
  if (stored === "en" || stored === "es") return stored;
  return navigator.language?.toLowerCase().startsWith("es") ? "es" : "en";
}

interface AppState {
  screen: Screen;
  activePathwayId: string | null;
  stepIndex: number;
  quizMode: boolean;
  /** Draw tracing numbers next to carbons (only where the pathway data has carbonLabels). Off by default. */
  showCarbons: boolean;
  /** Projector mode: larger type and structures, less chrome. Not persisted. */
  presentMode: boolean;
  revealed: boolean;
  guessResult: "correct" | "wrong" | null;
  lang: Lang;

  openPathway: (id: string) => void;
  openPathwayAtStep: (id: string, stepIndex: number) => void;
  openRegulation: () => void;
  goHome: () => void;
  goToStep: (index: number) => void;
  nextStep: (max: number) => void;
  prevStep: () => void;
  toggleQuizMode: () => void;
  toggleCarbons: () => void;
  togglePresentMode: () => void;
  setPresentMode: (on: boolean) => void;
  reveal: () => void;
  submitGuess: (isCorrect: boolean) => void;
  toggleLanguage: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  screen: "home",
  activePathwayId: null,
  stepIndex: 0,
  quizMode: false,
  showCarbons: false,
  presentMode: false,
  revealed: false,
  guessResult: null,
  lang: getInitialLang(),

  openPathway: (id) =>
    set({ screen: "pathway", activePathwayId: id, stepIndex: 0, revealed: false, guessResult: null }),

  openPathwayAtStep: (id, stepIndex) =>
    set({
      screen: "pathway",
      activePathwayId: id,
      stepIndex,
      quizMode: false,
      revealed: false,
      guessResult: null,
    }),

  openRegulation: () => set({ screen: "regulation", activePathwayId: null }),

  goHome: () => set({ screen: "home", activePathwayId: null }),

  goToStep: (index) => set({ stepIndex: index, revealed: false, guessResult: null }),

  nextStep: (max) =>
    set((s) => ({
      stepIndex: Math.min(max, s.stepIndex + 1),
      revealed: false,
      guessResult: null,
    })),

  prevStep: () =>
    set((s) => ({
      stepIndex: Math.max(0, s.stepIndex - 1),
      revealed: false,
      guessResult: null,
    })),

  toggleQuizMode: () => set((s) => ({ quizMode: !s.quizMode, revealed: false, guessResult: null })),

  toggleCarbons: () => set((s) => ({ showCarbons: !s.showCarbons })),

  togglePresentMode: () => set((s) => ({ presentMode: !s.presentMode })),

  setPresentMode: (on) => set({ presentMode: on }),

  reveal: () => set({ revealed: true }),

  submitGuess: (isCorrect) => set({ revealed: true, guessResult: isCorrect ? "correct" : "wrong" }),

  toggleLanguage: () =>
    set((s) => {
      const next: Lang = s.lang === "en" ? "es" : "en";
      window.localStorage.setItem(LANG_KEY, next);
      return { lang: next };
    }),
}));
