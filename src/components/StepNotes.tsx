import { Stethoscope } from "lucide-react";
import type { Pathway, PathwayStep } from "../types/pathway";
import type { Lang } from "../store/useAppStore";
import { lClinical } from "../lib/localize";
import { REFERENCES } from "../data/references";
import { t } from "../lib/i18n";

// Below the description: thermodynamics (when a source gives ΔG values), the
// clinical link for the enzyme, and the step's sources.

function fmt(n: number) {
  return `${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(n).toFixed(1)}`;
}

export default function StepNotes({ step, pathway, lang }: { step: PathwayStep; pathway: Pathway; lang: Lang }) {
  const clinical = lClinical(step, lang);
  const hasThermo = step.dG0prime !== undefined || step.dG_cell !== undefined;
  const refKeys = step.refs ?? pathway.refs ?? [];
  if (!clinical && !hasThermo && refKeys.length === 0) return null;

  const unit = t(lang, "unitKJ");

  return (
    <div className="mt-4 pt-4 border-t border-parchment-border dark:border-chalkboard-border flex flex-col gap-3">
      {hasThermo && (
        <div className="text-xs font-mono text-parchment-soft dark:text-chalkboard-soft">
          <span className="uppercase tracking-wider text-[0.65rem] mr-2">{t(lang, "thermoLabel")}</span>
          {step.dG0prime !== undefined && (
            <span className="mr-3">
              {t(lang, "dG0Label")} {fmt(step.dG0prime)} {unit}
            </span>
          )}
          {step.dG_cell !== undefined && (
            <span className="mr-3">
              {t(lang, "dGCellLabel")} {fmt(step.dG_cell)} {unit}
            </span>
          )}
          {step.dG_source && <span className="opacity-70">({step.dG_source})</span>}
        </div>
      )}

      {clinical && (
        <div className="flex gap-2 px-3 py-2.5 rounded-xl bg-parchment-alt dark:bg-chalkboard-alt">
          <Stethoscope size={15} className="mt-0.5 shrink-0 text-atp dark:text-atp-dark" />
          <div>
            <div className="text-[0.65rem] uppercase tracking-wider font-mono mb-0.5 text-parchment-soft dark:text-chalkboard-soft">
              {t(lang, "clinicalLabel")}
            </div>
            <p className="text-xs leading-relaxed text-parchment-soft dark:text-chalkboard-soft">{clinical}</p>
          </div>
        </div>
      )}

      {refKeys.length > 0 && (
        <p className="text-[0.7rem] text-parchment-soft dark:text-chalkboard-soft">
          <span className="uppercase tracking-wider font-mono text-[0.65rem] mr-1.5">{t(lang, "referencesLabel")}</span>
          {refKeys.map((k, i) => (
            <span key={k} title={REFERENCES[k]?.full}>
              {i > 0 && " · "}
              {REFERENCES[k]?.short ?? k}
            </span>
          ))}
        </p>
      )}
    </div>
  );
}
