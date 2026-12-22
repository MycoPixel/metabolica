import { Droplet, Lock } from "lucide-react";
import type { Pathway } from "../types/pathway";
import type { Lang } from "../store/useAppStore";
import { t, tf } from "../lib/i18n";
import type { PathwayStats } from "../lib/progress";
import { lPathwayName, lPathwaySubtitle } from "../lib/localize";

interface Props {
  pathway: Pathway;
  onOpen: () => void;
  lang: Lang;
  /** Review progress on this pathway; the bar shows only once something has been quizzed. */
  stats?: PathwayStats;
}

export default function PathwayCard({ pathway, onOpen, lang, stats }: Props) {
  const { color, active } = pathway;

  return (
    <button
      onClick={active ? onOpen : undefined}
      disabled={!active}
      className="text-left rounded-2xl p-3 sm:p-5 transition-all border flex gap-3 sm:block
                 bg-parchment-surface border-parchment-border
                 dark:bg-chalkboard-surface dark:border-chalkboard-border"
      style={{ opacity: active ? 1 : 0.55, cursor: active ? "pointer" : "not-allowed" }}
    >
      <div className="flex shrink-0 items-start justify-between sm:items-center sm:mb-6">
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center"
          style={{ background: `${color}22` }}
        >
          <Droplet size={16} style={{ color }} />
        </div>

        {active ? (
          <span
            className="hidden sm:inline text-[0.65rem] uppercase tracking-wider px-2 py-1 rounded-full font-mono
                       text-substrate bg-substrate/10 dark:text-substrate-dark dark:bg-substrate-dark/10"
          >
            {t(lang, "ready")}
          </span>
        ) : (
          <span className="flex items-center gap-1 text-[0.65rem] font-mono text-parchment-soft dark:text-chalkboard-soft">
            <Lock size={11} /> {t(lang, "comingSoon")}
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1">
      <div className="font-display text-lg font-bold text-parchment-ink dark:text-chalkboard-ink">
        {lPathwayName(pathway, lang)}
      </div>
      <div className="text-sm mt-1 text-parchment-soft dark:text-chalkboard-soft">
        {lPathwaySubtitle(pathway, lang)}
      </div>
      {stats && stats.seen > 0 && stats.total > 0 && (
        <div className="mt-3">
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={stats.total}
            aria-valuenow={stats.mastered}
            aria-label={tf(lang, "progressMastered", { n: stats.mastered, total: stats.total })}
            className="h-1.5 rounded-full overflow-hidden bg-parchment-border dark:bg-chalkboard-border"
          >
            <div className="h-full rounded-full" style={{ width: `${(100 * stats.mastered) / stats.total}%`, background: color }} />
          </div>
          <div className="mt-1 text-[0.7rem] font-mono text-parchment-soft dark:text-chalkboard-soft">
            {tf(lang, "progressMastered", { n: stats.mastered, total: stats.total })}
          </div>
        </div>
      )}
      </div>
    </button>
  );
}
