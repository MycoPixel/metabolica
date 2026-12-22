import { Activity, ChevronRight } from "lucide-react";
import type { Lang } from "../store/useAppStore";
import { t } from "../lib/i18n";

// Deliberately styled differently from PathwayCard — a full-width banner
// rather than a grid tile — since this isn't a pathway to trace start to
// finish, it's a cross-cutting view over the pathways already listed
// below. The visual distinction is the point: same list, different kind
// of content.
export default function RegulationEntryBanner({ onOpen, lang }: { onOpen: () => void; lang: Lang }) {
  return (
    <button
      onClick={onOpen}
      className="w-full text-left rounded-2xl px-4 py-2.5 sm:px-5 sm:py-4 mb-2 sm:mb-6 flex items-center gap-4 border transition-transform active:scale-[0.99]
                 bg-gradient-to-r from-parchment-ink/[0.04] to-transparent border-parchment-border
                 dark:from-chalkboard-ink/[0.06] dark:border-chalkboard-border"
    >
      <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 bg-nadph/10 dark:bg-nadph-dark/10">
        <Activity size={18} className="text-nadph dark:text-nadph-dark" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-display text-base font-bold text-parchment-ink dark:text-chalkboard-ink">
          {t(lang, "regulationTitle")}
        </div>
        <div className="text-sm truncate sm:whitespace-normal text-parchment-soft dark:text-chalkboard-soft">{t(lang, "regulationSubtitle")}</div>
      </div>
      <ChevronRight size={18} className="shrink-0 text-parchment-soft dark:text-chalkboard-soft" />
    </button>
  );
}
