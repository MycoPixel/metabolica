import { ArrowRight, ChevronRight, Plus } from "lucide-react";
import { useLayoutEffect, useState, type ReactNode } from "react";
import type { Molecule } from "../types/pathway";
import type { CofactorBadge } from "../lib/cofactors";
import { useAppStore, type Lang } from "../store/useAppStore";
import { chipWidth, fitMoleculeSize } from "../lib/reactionLayout";
import MoleculeCard from "./MoleculeCard";
import CofactorBadgeChip from "./CofactorBadgeChip";

interface Props {
  substrates: Molecule[];
  products: Molecule[];
  substrateBadges: CofactorBadge[];
  productBadges: CofactorBadge[];
  substrateColor: string;
  productColor: string;
  isDark: boolean;
  lang: Lang;
  /** Replaces the product side (quiz mode, before the answer is revealed). */
  quiz?: ReactNode;
}

const plus = <Plus size={14} className="shrink-0 text-parchment-soft dark:text-chalkboard-soft" />;

/**
 * The reaction itself. When there is room it is drawn on a single line, textbook style, with the
 * cofactors consumed above the arrow and those produced below it; otherwise it reads top to bottom: reactants, arrow, products.
 */
export default function ReactionRow({
  substrates,
  products,
  substrateBadges,
  productBadges,
  substrateColor,
  productColor,
  isDark,
  lang,
  quiz,
}: Props) {
  const presentMode = useAppStore((s) => s.presentMode);
  const [row, setRow] = useState<HTMLDivElement | null>(null);
  const [{ width, rem }, setMetrics] = useState({ width: 0, rem: 1 });

  useLayoutEffect(() => {
    if (!row) return;
    const measure = () => {
      const next = {
        width: row.clientWidth,
        rem: (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16) / 16,
      };
      setMetrics((prev) => (prev.width === next.width && prev.rem === next.rem ? prev : next));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(row);
    return () => observer.disconnect();
  }, [row, presentMode]);

  // Chips can only move onto the arrow when there is a drawn molecule on both sides of it.
  const canStack = substrates.length > 0 && products.length > 0;
  const chipWidths = [...substrateBadges, ...productBadges].map((b) => chipWidth(b.label, b.multiplier, rem));
  const size = fitMoleculeSize({
    width,
    left: substrates.length,
    right: products.length,
    arrowWidth: canStack ? Math.max(28, ...chipWidths) : 28,
    inlineChips: canStack ? [] : chipWidths,
    rem,
    max: presentMode ? 320 : 264,
  });
  const oneLine = size !== null;
  const stacked = oneLine && canStack;

  const side = (molecules: Molecule[], badges: CofactorBadge[], color: string) => (
    <div className={`flex items-center gap-2 ${oneLine ? "flex-nowrap shrink-0" : "flex-wrap justify-center"}`}>
      {molecules.map((m, i) => (
        <div key={m.name} className="flex items-center gap-2">
          {i > 0 && plus}
          <MoleculeCard molecule={m} color={color} isDark={isDark} lang={lang} size={size ?? undefined} />
        </div>
      ))}
      {!stacked &&
        badges.map((b, i) => (
          <div key={b.label} className="flex items-center gap-2">
            {(molecules.length > 0 || i > 0) && plus}
            <CofactorBadgeChip badge={b} isDark={isDark} />
          </div>
        ))}
    </div>
  );

  const chipColumn = (badges: CofactorBadge[]) => (
    <div className="flex flex-col items-center gap-1.5">
      {badges.map((b) => (
        <CofactorBadgeChip key={b.label} badge={b} isDark={isDark} />
      ))}
    </div>
  );

  return (
    <div
      ref={setRow}
      data-testid="reaction-row"
      data-layout={oneLine ? "line" : "wrap"}
      className={`flex items-center gap-3 mb-5 ${oneLine ? "flex-nowrap justify-center overflow-x-auto py-1.5" : "flex-col"}`}
    >
      {side(substrates, substrateBadges, substrateColor)}

      {stacked ? (
        // Equal halves above and below keep the arrow level with the middle of the molecules.
        <div className="grid grid-rows-[1fr_auto_1fr] justify-items-center gap-1.5 shrink-0 self-stretch">
          <div className="self-end">{chipColumn(substrateBadges)}</div>
          <ArrowRight size={28} className="text-parchment-soft dark:text-chalkboard-soft" />
          <div className="self-start">{!quiz && chipColumn(productBadges)}</div>
        </div>
      ) : (
        <ChevronRight
          size={20}
          className={`text-parchment-soft dark:text-chalkboard-soft shrink-0 ${oneLine ? "" : "rotate-90"}`}
        />
      )}

      {quiz ? <div className="min-w-0">{quiz}</div> : side(products, productBadges, productColor)}
    </div>
  );
}
