import { MapPin, Hash, ArrowLeftRight, FlaskConical } from "lucide-react";
import type { PathwayStep } from "../types/pathway";
import type { Lang } from "../store/useAppStore";
import { COMPARTMENTS } from "../lib/compartments";
import { t } from "../lib/i18n";

// Chip row under the enzyme name: EC number(s), compartment and, for carrier
// steps, a "transport" tag. EC numbers link to ExPASy ENZYME.

const chip =
  "inline-flex items-center gap-1 text-[0.7rem] font-mono px-2 py-1 rounded-full border border-parchment-border dark:border-chalkboard-border text-parchment-soft dark:text-chalkboard-soft";

export default function StepMeta({ step, lang }: { step: PathwayStep; lang: Lang }) {
  const ecs = step.ec === undefined ? [] : Array.isArray(step.ec) ? step.ec : [step.ec];
  const cofactors = step.cofactors ?? [];
  if (ecs.length === 0 && !step.compartment && !step.transport && cofactors.length === 0) return null;

  return (
    <div className="flex items-center gap-1.5 flex-wrap mb-4">
      {ecs.map((ec) => (
        <a
          key={ec}
          href={`https://enzyme.expasy.org/EC/${ec}`}
          target="_blank"
          rel="noopener noreferrer"
          title={`${t(lang, "ecLabel")} ${ec} — ExPASy ENZYME`}
          className={`${chip} hover:text-parchment-ink dark:hover:text-chalkboard-ink`}
        >
          <Hash size={11} />
          {t(lang, "ecLabel")} {ec}
        </a>
      ))}
      {step.compartment && (
        <span className={chip} title={t(lang, "compartmentLabel")}>
          <MapPin size={11} />
          {COMPARTMENTS[step.compartment][lang]}
        </span>
      )}
      {cofactors.map((c) => (
        <span key={c.name} className={chip} title={t(lang, "cofactorLabel")}>
          <FlaskConical size={11} />
          {lang === "es" ? c.name_es : c.name}
          {c.vitamin ? ` (${c.vitamin})` : ""}
        </span>
      ))}
      {step.transport && (
        <span className={chip}>
          <ArrowLeftRight size={11} />
          {t(lang, "transportLabel")}
        </span>
      )}
    </div>
  );
}
