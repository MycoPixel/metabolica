import { create } from "zustand";

export type Screen = "home" | "pathway" | "regulation" | "review" | "map" | "sources";
export type Lang = "en" | "es";

const LANG_KEY = "metabolica-lang";
const SIDEBAR_KEY = "metabolica-sidebar";

function getInitialLang(): Lang {
  if (typeof window === "undefined") return "en";
  const stored = window.localStorage.getItem(LANG_KEY);
  if (stored === "en" || stored === "es") return stored;
  return navigator.language?.toLowerCase().startsWith("es") ? "es" : "en";
}

function getInitialSidebar(): boolean {
  try {
    return window.localStorage.getItem(SIDEBAR_KEY) !== "closed";
  } catch {
    return true;
  }
}

interface AppState {
  screen: Screen;
  activePathwayId: string | null;
  stepIndex: number;
  quizMode: boolean;
  /** Draw tracing numbers next to carbons (only where the pathway data has carbonLabels). Off by default. */
  showCarbons: boolean;
  /** Show the electron and proton flow panel on steps that carry `flow` data. Off by default. */
  showFlow: boolean;
  /** Projector mode: larger type and structures, less chrome. Not persisted. */
  presentMode: boolean;
  /** Step list beside the reaction on wide screens; remembered between visits. */
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  /** True while the printable study sheet is mounted and waiting to be printed. */
  printing: boolean;
  setPrinting: (on: boolean) => void;
  /** Pathway to highlight on the map screen (the one the student came from). Not persisted. */
  mapHighlight: string | null;
  revealed: boolean;
  guessResult: "correct" | "wrong" | null;
  lang: Lang;

  openPathway: (id: string) => void;
  openPathwayAtStep: (id: string, stepIndex: number) => void;
  openRegulation: () => void;
  openReview: () => void;
  openMap: (highlightPathwayId?: string | null) => void;
  openSources: () => void;
  goHome: () => void;
  goToStep: (index: number) => void;
  nextStep: (max: number) => void;
  prevStep: () => void;
  toggleQuizMode: () => void;
  toggleCarbons: () => void;
  toggleFlow: () => void;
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
  showFlow: false,
  presentMode: false,
  sidebarOpen: getInitialSidebar(),
  toggleSidebar: () =>
    set((s) => {
      try {
        window.localStorage.setItem(SIDEBAR_KEY, s.sidebarOpen ? "closed" : "open");
      } catch {
        // Storage can be unavailable (private windows); the choice then lasts for this visit.
      }
      return { sidebarOpen: !s.sidebarOpen };
    }),
  printing: false,
  setPrinting: (on) => set({ printing: on }),
  mapHighlight: null,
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

  openReview: () => set({ screen: "review", activePathwayId: null }),

  openMap: (highlightPathwayId = null) =>
    set((s) => ({
      screen: "map",
      mapHighlight: highlightPathwayId ?? (s.screen === "pathway" ? s.activePathwayId : null),
      activePathwayId: null,
    })),

  openSources: () => set({ screen: "sources", activePathwayId: null }),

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

  toggleFlow: () => set((s) => ({ showFlow: !s.showFlow })),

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
