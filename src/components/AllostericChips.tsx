import { useState } from "react";
import { ArrowUp, ArrowDown } from "lucide-react";
import type { AllostericFact } from "../types/regulation";
import { ALLOSTERIC_SIGNAL_COLOR } from "../lib/regulationColors";
import { useAppStore } from "../store/useAppStore";
import type { Lang } from "../store/useAppStore";
import { t } from "../lib/i18n";

// Companion to RegulationChips for controls that come from the cell's own
// metabolites and energy state (AMP, citrate, acetyl-CoA, NADH…) rather than
// from a circulating hormone. Tapping a chip expands the mechanism inline.

export default function AllostericChips({ facts, lang }: { facts: AllostericFact[]; lang: Lang }) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const openRegulation = useAppStore((s) => s.openRegulation);

  if (facts.length === 0) return null;
  const expanded = facts.find((f) => f.id === expandedId) ?? null;

  return (
    <div className="mb-4">
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="text-[0.65rem] uppercase tracking-wider font-mono text-parchment-soft dark:text-chalkboard-soft mr-0.5">
          {t(lang, "allostericLabel")}
        </span>
        {facts.map((f) => {
          const color = ALLOSTERIC_SIGNAL_COLOR[f.signal];
          const active = expandedId === f.id;
          return (
            <button
              key={f.id}
              onClick={() => setExpandedId(active ? null : f.id)}
              className="flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full border transition-colors"
              style={active ? { background: `${color}1a`, borderColor: color, color } : { borderColor: `${color}55`, color }}
            >
              {f.effect === "activates" ? <ArrowUp size={11} /> : <ArrowDown size={11} />}
              {lang === "es" ? f.regulator_es : f.regulator}
            </button>
          );
        })}
      </div>

      {expanded && (
        <div className="mt-2 px-3 py-2.5 rounded-xl bg-parchment-alt dark:bg-chalkboard-alt">
          <p className="text-xs leading-relaxed text-parchment-soft dark:text-chalkboard-soft">
            {lang === "es" ? expanded.mechanism_es : expanded.mechanism}
          </p>
          <button
            onClick={openRegulation}
            className="text-xs font-mono font-bold mt-2"
            style={{ color: ALLOSTERIC_SIGNAL_COLOR[expanded.signal] }}
          >
            {t(lang, "regulationSeeMore")}
          </button>
        </div>
      )}
    </div>
  );
}
