import { useRef, type TouchEvent } from "react";
import { swipeDirection } from "../lib/swipe";

/** Some content scrolls sideways itself (wide tables, a long reaction): a drag there is not a swipe. */
function scrollsSideways(el: Element | null, stop: Element): boolean {
  for (; el && el !== stop; el = el.parentElement) {
    if (el.scrollWidth > el.clientWidth + 1 && /(auto|scroll)/.test(getComputedStyle(el).overflowX)) return true;
  }
  return false;
}

/** Touch handlers that turn a horizontal swipe into previous / next. */
export function useSwipe(onPrev: () => void, onNext: () => void) {
  const start = useRef<{ x: number; y: number; t: number } | null>(null);
  return {
    onTouchStart(e: TouchEvent) {
      const target = e.target as Element;
      const touch = e.touches[0];
      // Ignore pinches, a zoomed-in page, open dialogs and the screen edges (the system "back" gesture).
      const ignore =
        e.touches.length !== 1 ||
        !touch ||
        (window.visualViewport?.scale ?? 1) > 1.05 ||
        touch.clientX < 24 ||
        touch.clientX > window.innerWidth - 24 ||
        !!target.closest("dialog") ||
        scrollsSideways(target, e.currentTarget);
      start.current = ignore ? null : { x: touch.clientX, y: touch.clientY, t: e.timeStamp };
    },
    onTouchEnd(e: TouchEvent) {
      const from = start.current;
      const touch = e.changedTouches[0];
      start.current = null;
      if (!from || !touch || e.touches.length > 0) return;
      const direction = swipeDirection(touch.clientX - from.x, touch.clientY - from.y, e.timeStamp - from.t);
      if (direction === "next") onNext();
      else if (direction === "prev") onPrev();
    },
  };
}
