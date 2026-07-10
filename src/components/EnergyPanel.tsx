import type { Lang } from "../store/useAppStore";
import { t } from "../lib/i18n";
import Stat from "./Stat";

interface Totals {
  atp: number;
  nadh: number;
  fadh2: number;
  nadph: number;
  consumed: number;
  produced: number;
}

export default function EnergyPanel({ totals, lang }: { totals: Totals; lang: Lang }) {
  return (
    <div
      className="rounded-2xl p-5 lg:sticky lg:top-24 border
                 bg-parchment-surface border-parchment-border
                 dark:bg-chalkboard-surface dark:border-chalkboard-border"
    >
      <div className="text-[0.68rem] uppercase tracking-wider font-mono mb-4 text-parchment-soft dark:text-chalkboard-soft">
        {t(lang, "energyTracker")}
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <Stat label={t(lang, "atpConsumed")} value={totals.consumed} colorClass="text-atp dark:text-atp-dark" />
        <Stat label={t(lang, "atpProduced")} value={totals.produced} colorClass="text-substrate dark:text-substrate-dark" />
        <Stat label={t(lang, "nadhProduced")} value={totals.nadh} colorClass="text-nadh dark:text-nadh-dark" />
        <Stat label={t(lang, "fadh2Produced")} value={totals.fadh2} colorClass="text-fadh2 dark:text-fadh2-dark" />
        {totals.nadph !== 0 && (
          <Stat label={t(lang, "nadphProduced")} value={totals.nadph} colorClass="text-nadph dark:text-nadph-dark" />
        )}
      </div>

      <div className="mb-4">
        <Stat label={t(lang, "netAtp")} value={totals.atp} bold colorClass="text-parchment-ink dark:text-chalkboard-ink" />
      </div>

      <div className="h-2 rounded-full overflow-hidden flex bg-parchment-alt dark:bg-chalkboard-alt">
        <div
          className="h-full bg-substrate dark:bg-substrate-dark transition-all duration-500"
          style={{ width: `${Math.min(100, totals.produced * 12.5)}%` }}
        />
      </div>

      <p className="mt-2 text-xs text-parchment-soft dark:text-chalkboard-soft">{t(lang, "netBalanceNote")}</p>
    </div>
  );
}
