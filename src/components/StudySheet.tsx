import { useEffect, useMemo } from "react";
import type { Pathway, PathwayStep, Molecule } from "../types/pathway";
import type { Lang } from "../store/useAppStore";
import { useAppStore } from "../store/useAppStore";
import { REGULATION_FACTS } from "../data/regulation";
import { ALLOSTERIC_FACTS } from "../data/allosteric";
import { COMPARTMENTS } from "../lib/compartments";
import { getCofactorBadges } from "../lib/cofactors";
import { t } from "../lib/i18n";
import { lClinical, lEnzyme, lMoleculeName, lPathwayName, lPathwaySubtitle, lStepName } from "../lib/localize";
import MoleculeStructure from "./MoleculeStructure";

// A printable summary of one pathway: every reaction with its structures, enzyme, EC number, compartment,
// ΔG°′, regulation and clinical note. It is mounted only while printing (the toolbar button sets
// `printing`), waits for the structures to be drawn, calls window.print(), then unmounts. Print CSS in
// index.css hides the rest of the app and forces black on white regardless of the dark theme.

const HORMONES: Record<string, Record<Lang, string>> = {
  insulin: { en: "insulin", es: "insulina" },
  glucagon: { en: "glucagon", es: "glucagón" },
  epinephrine: { en: "epinephrine", es: "epinefrina" },
  cortisol: { en: "cortisol", es: "cortisol" },
};

const ecOf = (s: PathwayStep) => (s.ec === undefined ? [] : Array.isArray(s.ec) ? s.ec : [s.ec]);

function Side({ molecules, badges, lang, carbons }: { molecules: Molecule[]; badges: string[]; lang: Lang; carbons: boolean }) {
  return (
    <div className="flex items-end gap-2 flex-wrap">
      {molecules.map((m, i) => (
        <div key={m.name} className="flex items-end gap-2">
          {i > 0 && <span className="pb-6">+</span>}
          <figure className="text-center" style={{ width: 104 }}>
            <MoleculeStructure
              smiles={m.smiles}
              size={96}
              isDark={false}
              forceSvg
              groupLabel={m.groupLabel}
              carbonLabels={carbons ? m.carbonLabels : undefined}
              ariaLabel={lMoleculeName(m, lang)}
            />
            <figcaption className="text-[8pt] leading-tight">
              {(m.multiplier ?? 1) > 1 ? `${m.multiplier}× ` : ""}
              {lMoleculeName(m, lang)}
            </figcaption>
          </figure>
        </div>
      ))}
      {badges.length > 0 && <span className="pb-6 text-[9pt] font-semibold">{molecules.length > 0 ? "+ " : ""}{badges.join(" + ")}</span>}
    </div>
  );
}

export default function StudySheet({ pathway, lang }: { pathway: Pathway; lang: Lang }) {
  const setPrinting = useAppStore((s) => s.setPrinting);
  const showCarbons = useAppStore((s) => s.showCarbons);
  const steps = useMemo(() => (pathway.steps ?? []).filter((s) => !s.specialContent), [pathway]);

  // Wait until every structure has been drawn (they are SVGs, drawn synchronously on mount, so this is
  // normally one frame), then open the print dialog. A timeout stops a stuck drawing from blocking printing.
  useEffect(() => {
    const expected = document.querySelectorAll(".study-sheet figure").length;
    let cancelled = false;
    const started = Date.now();
    const tick = () => {
      if (cancelled) return;
      const drawn = document.querySelectorAll(".study-sheet svg[data-drawn]").length;
      if (drawn >= expected || Date.now() - started > 3000) {
        window.print();
        setPrinting(false);
      } else setTimeout(tick, 100);
    };
    const id = requestAnimationFrame(() => setTimeout(tick, 50));
    const done = () => setPrinting(false);
    window.addEventListener("afterprint", done);
    return () => {
      cancelled = true;
      cancelAnimationFrame(id);
      window.removeEventListener("afterprint", done);
    };
  }, [setPrinting]);

  const totals = steps.reduce(
    (a, s) => ({
      atp: a.atp + s.atp_change,
      nadh: a.nadh + s.nadh_change,
      fadh2: a.fadh2 + s.fadh2_change,
      nadph: a.nadph + (s.nadph_change ?? 0),
    }),
    { atp: 0, nadh: 0, fadh2: 0, nadph: 0 }
  );
  const fmt = (n: number) => (n > 0 ? `+${n}` : String(n));

  let n = 0;
  return (
    <div className="study-sheet" aria-hidden="true">
      <h1 className="text-[16pt] font-bold">{lPathwayName(pathway, lang)}</h1>
      <p className="text-[10pt] mb-3">
        {t(lang, "sheetSubtitle")} · {lPathwaySubtitle(pathway, lang)}
      </p>
      {steps.map((s) => {
        n++;
        const badges = getCofactorBadges(s);
        const label = (b: { label: string; multiplier: number }) => (b.multiplier > 1 ? `${b.multiplier}× ${b.label}` : b.label);
        const allo = ALLOSTERIC_FACTS.filter((f) => f.pathwayId === pathway.id && f.stepIds?.includes(s.id));
        const horm = REGULATION_FACTS.filter((f) => f.pathwayId === pathway.id && f.stepIds?.includes(s.id));
        const regulation = [
          ...allo.map((f) => `${lang === "es" ? f.regulator_es : f.regulator} (${f.effect === "activates" ? "+" : "−"})`),
          ...horm.map((f) => `${HORMONES[f.hormone][lang]} (${f.effect === "activates" ? "+" : "−"})`),
        ];
        const clinical = lClinical(s, lang);
        const ec = ecOf(s);
        return (
          <section key={s.id} className="sheet-step mb-3 pb-2 border-b border-neutral-300">
            <h2 className="text-[11pt] font-bold">
              {n}. {lStepName(s, lang)}
            </h2>
            <p className="text-[9pt] mb-1">
              {lEnzyme(s, lang)}
              {ec.length > 0 && ` · EC ${ec.join(", ")}`}
              {s.compartment && ` · ${COMPARTMENTS[s.compartment][lang]}`}
              {s.dG0prime !== undefined && ` · ΔG°′ ${s.dG0prime} kJ/mol`}
            </p>
            <div className="flex items-center gap-3 flex-wrap">
              <Side molecules={s.substrates} badges={badges.substrateBadges.map(label)} lang={lang} carbons={showCarbons} />
              <span className="text-[14pt] pb-6">→</span>
              <Side molecules={s.products} badges={badges.productBadges.map(label)} lang={lang} carbons={showCarbons} />
            </div>
            {regulation.length > 0 && (
              <p className="text-[9pt]">
                <b>{t(lang, "sheetRegulation")}:</b> {regulation.join("; ")}
              </p>
            )}
            {clinical && (
              <p className="text-[9pt]">
                <b>{t(lang, "sheetClinical")}:</b> {clinical}
              </p>
            )}
          </section>
        );
      })}
      <p className="text-[10pt] font-semibold mt-2">
        {t(lang, "sheetNet")}: ATP {fmt(totals.atp)} · NADH {fmt(totals.nadh)} · FADH₂ {fmt(totals.fadh2)}
        {totals.nadph !== 0 && ` · NADPH ${fmt(totals.nadph)}`}
      </p>
      <p className="text-[8pt] mt-3 text-neutral-600">Metabolica · {t(lang, "sheetFooter")}</p>
    </div>
  );
}
