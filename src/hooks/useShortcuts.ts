import { useEffect } from "react";
import { useAppStore } from "../store/useAppStore";

function isTyping(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el) return false;
  return el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName);
}

/** Keyboard control of a pathway: ← → move between steps, Q quiz, C carbon numbering, P presentation, Esc leaves it. */
export function useShortcuts(enabled: boolean, lastStepIndex: number) {
  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target)) return;
      // While a dialog (the enlarged molecule) is open the keys belong to it.
      if (document.querySelector("dialog[open]")) return;
      const s = useAppStore.getState();
      switch (e.key) {
        case "ArrowRight":
          s.nextStep(lastStepIndex);
          break;
        case "ArrowLeft":
          s.prevStep();
          break;
        case "q":
        case "Q":
          s.toggleQuizMode();
          break;
        case "c":
        case "C":
          s.toggleCarbons();
          break;
        case "p":
        case "P":
          s.togglePresentMode();
          break;
        case "Escape":
          if (!s.presentMode) return;
          s.setPresentMode(false);
          break;
        default:
          return;
      }
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enabled, lastStepIndex]);
}
