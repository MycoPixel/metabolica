import { useState } from "react";
import { ArrowUp, ArrowDown } from "lucide-react";
import type { RegulationFact } from "../types/regulation";
import { HORMONE_COLOR } from "../lib/regulationColors";
import { useAppStore } from "../store/useAppStore";
import type { Lang } from "../store/useAppStore";
import { t } from "../lib/i18n";

// Small, in-context tag row shown on individual pathway steps whose
// enzyme is hormonally regulated — a lightweight pointer to the full
// cross-pathway RegulationScreen rather than a duplicate of it. Tapping
// a chip expands that one fact's mechanism inline; nothing is fetched or
// computed here beyond a filter the caller already did.

const HORMONE_LABEL: Record<string, Record<Lang, string>> = {
  insulin: { en: "Insulin", es: "Insulina" },
  glucagon: { en: "Glucagon", es: "Glucagón" },
  epinephrine: { en: "Epinephrine", es: "Epinefrina" },
  cortisol: { en: "Cortisol", es: "Cortisol" },
};

export default function RegulationChips({ facts, lang }: { facts: RegulationFact[]; lang: Lang }) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const openRegulation = useAppStore((s) => s.openRegulation);

  if (facts.length === 0) return null;

  const expandedFact = facts.find((f) => f.id === expandedId) ?? null;

  return (
    <div className="mb-4">
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="text-[0.65rem] uppercase tracking-wider font-mono text-parchment-soft dark:text-chalkboard-soft mr-0.5">
          {t(lang, "regulationLabel")}
        </span>
        {facts.map((f) => {
          const color = HORMONE_COLOR[f.hormone];
          const active = expandedId === f.id;
          return (
            <button
              key={f.id}
              onClick={() => setExpandedId(active ? null : f.id)}
              className="flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full border transition-colors"
              style={active ? { background: `${color}1a`, borderColor: color, color } : { borderColor: `${color}55`, color }}
            >
              {f.effect === "activates" ? <ArrowUp size={11} /> : <ArrowDown size={11} />}
              {HORMONE_LABEL[f.hormone][lang]}
            </button>
          );
        })}
      </div>

      {expandedFact && (
        <div className="mt-2 px-3 py-2.5 rounded-xl bg-parchment-alt dark:bg-chalkboard-alt">
          <p className="text-xs leading-relaxed text-parchment-soft dark:text-chalkboard-soft">
            {lang === "es" ? expandedFact.mechanism_es : expandedFact.mechanism}
          </p>
          <button
            onClick={openRegulation}
            className="text-xs font-mono font-bold mt-2"
            style={{ color: HORMONE_COLOR[expandedFact.hormone] }}
          >
            {t(lang, "regulationSeeMore")}
          </button>
        </div>
      )}
    </div>
  );
}
