// Sizing of the one-line reaction row: how large each molecule drawing can be so that
// substrates, arrow and products fit side by side. Pixel values mirror the Tailwind classes in
// ReactionRow / MoleculeCard; rem-based ones scale with the root font (presentation mode).

/** Below this drawing size a structure is hard to read, so the row wraps instead. */
export const MIN_MOLECULE_SIZE = 120;

/** Approximate rendered width of a cofactor chip (monospace, bold, text-sm, px-3, 1px border). */
export function chipWidth(label: string, multiplier: number, rem = 1): number {
  const chars = label.length + (multiplier > 1 ? `${multiplier}× `.length : 0);
  return chars * 8.4 * rem + 24 * rem + 2;
}

export interface RowShape {
  /** Width available to the row, in px. */
  width: number;
  /** Molecule cards on each side of the arrow. */
  left: number;
  right: number;
  /** Width of the arrow column (the arrow itself or the widest chip stacked on it). */
  arrowWidth: number;
  /** Chips that could not be stacked on the arrow and sit in the line. */
  inlineChips?: number[];
  rem?: number;
  max: number;
}

/** Drawing size that fits the whole reaction on one line, or null if it would be too small. */
export function fitMoleculeSize({ width, left, right, arrowWidth, inlineChips = [], rem = 1, max }: RowShape): number | null {
  const cards = left + right;
  if (cards === 0) return null;
  const cardChrome = 24 * rem + 2; // px-3 and border
  const separator = 14 + 16 * rem; // plus sign and the two gap-2 around it
  const fixed =
    arrowWidth +
    24 * rem + // gap-3 on both sides of the arrow
    (Math.max(0, left - 1) + Math.max(0, right - 1)) * separator +
    inlineChips.reduce((sum, w) => sum + w + separator, 0) +
    16; // safety margin
  const size = Math.floor((width - fixed - cards * cardChrome) / cards);
  if (size < MIN_MOLECULE_SIZE) return null;
  return Math.min(max, Math.floor(size / 8) * 8);
}
