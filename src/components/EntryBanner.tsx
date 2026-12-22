import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";

// Full-width banner on the home screen that opens a cross-cutting view (regulation, review, map).
export default function EntryBanner({
  icon,
  title,
  subtitle,
  onOpen,
}: {
  icon: ReactNode;
  title: string;
  subtitle: string;
  onOpen: () => void;
}) {
  return (
    <button
      onClick={onOpen}
      className="w-full text-left rounded-2xl px-4 py-2.5 sm:px-5 sm:py-4 flex items-center gap-4 border transition-transform active:scale-[0.99]
                 bg-gradient-to-r from-parchment-ink/[0.04] to-transparent border-parchment-border
                 dark:from-chalkboard-ink/[0.06] dark:border-chalkboard-border"
    >
      <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 bg-substrate/10 dark:bg-substrate-dark/10 text-substrate dark:text-substrate-dark">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-display text-base font-bold text-parchment-ink dark:text-chalkboard-ink">{title}</div>
        <div className="text-sm truncate sm:whitespace-normal text-parchment-soft dark:text-chalkboard-soft">{subtitle}</div>
      </div>
      <ChevronRight size={18} className="shrink-0 text-parchment-soft dark:text-chalkboard-soft" />
    </button>
  );
}
