/** Decides whether a touch gesture was a deliberate horizontal swipe, and which way. */
export function swipeDirection(dx: number, dy: number, ms: number): "next" | "prev" | null {
  if (ms > 700 || Math.abs(dx) < 60 || Math.abs(dx) < 2 * Math.abs(dy)) return null;
  return dx < 0 ? "next" : "prev";
}
