import { useMemo } from "react";
import { PATHWAYS } from "../data/pathways";
import { REFERENCES } from "../data/references";
import traces from "../data/shared/canonicalTraces.json";
import { useAppStore, type Lang } from "../store/useAppStore";
import { t } from "../lib/i18n";
import { lPathwayName } from "../lib/localize";

// What the content rests on, and what has not been verified. Written to be read by a student or an
// instructor deciding how far to trust the app, so it states limits plainly instead of vouching for it.

const N_TRACES = traces.facts.length;
const N_PATHWAYS = PATHWAYS.length;
const N_NUMBERED = PATHWAYS.filter((p) => p.carbonNumbering).length;

const NOTES: Record<Lang, { title: string; text: string }[]> = {
  en: [
    {
      title: "Reactions, enzymes and compartments",
      text: "Entered by hand from textbooks. EC numbers are checked for format by the build but not looked up automatically in a database.",
    },
    {
      title: "Atom balance",
      text: "Every reaction step is checked automatically with RDKit: atoms and charge must balance. Four steps are listed as known exceptions, each with its reason: ATP synthase (a yield per electron pair, not a stoichiometry) and three glycogen steps (glycogen is drawn as a single simplified residue). Two further steps take inorganic phosphate as a true substrate and are handled explicitly.",
    },
    {
      title: "Free-energy values (ΔG°′)",
      text: "Copied from textbook tables (Lehninger, 8th ed., chapters 14–16), at pH 7, 25 °C and 1 M. They have not been recomputed or cross-checked with a calculator such as eQuilibrator. Real cells differ: the in-cell ΔG is given only where a source reports one.",
    },
    {
      title: "Carbon numbering",
      text: `Worked out by hand for ${N_NUMBERED} of the ${N_PATHWAYS} pathways. The build checks that each product carbon carries a label from a substrate and that the counts agree, and it also checks ${N_TRACES} specific facts about where carbons go (for example, that the methyl of pyruvate comes from glucose C1 and C6). Those facts were written by the same author as the labels, so a shared misunderstanding would not be caught: treat the numbering as a teaching aid and report anything that looks wrong.`,
    },
    {
      title: "Clinical notes and quiz questions",
      text: "Short summaries for orientation, not a clinical reference. Quiz questions combine generated ones (from step data) with hand-written ones.",
    },
    {
      title: "Your progress",
      text: "Spaced-review progress is stored only in this browser on this device. It is not sent anywhere.",
    },
  ],
  es: [
    {
      title: "Reacciones, enzimas y compartimentos",
      text: "Ingresados a mano a partir de libros de texto. El formato de los números EC se comprueba al compilar, pero no se consultan automáticamente en una base de datos.",
    },
    {
      title: "Balance de átomos",
      text: "Cada reacción se comprueba automáticamente con RDKit: los átomos y la carga deben balancear. Cuatro pasos figuran como excepciones conocidas, cada una con su motivo: la ATP sintasa (un rendimiento por par de electrones, no una estequiometría) y tres pasos del glucógeno (el glucógeno se dibuja como un único residuo simplificado). Otros dos pasos toman fosfato inorgánico como sustrato real y se tratan de forma explícita.",
    },
    {
      title: "Valores de energía libre (ΔG°′)",
      text: "Copiados de tablas de libros de texto (Lehninger, 8.ª ed., capítulos 14–16), a pH 7, 25 °C y 1 M. No se han recalculado ni contrastado con una calculadora como eQuilibrator. Las células reales difieren: el ΔG intracelular se indica solo cuando una fuente lo da.",
    },
    {
      title: "Numeración de carbonos",
      text: `Deducida a mano en ${N_NUMBERED} de las ${N_PATHWAYS} vías. La compilación comprueba que cada carbono de un producto lleva una etiqueta de un sustrato y que las cuentas coinciden, y además comprueba ${N_TRACES} hechos concretos sobre adónde va cada carbono (por ejemplo, que el metilo del piruvato procede de los C1 y C6 de la glucosa). Esos hechos los escribió el mismo autor que las etiquetas, así que un malentendido compartido no se detectaría: usa la numeración como ayuda didáctica e informa de cualquier cosa que parezca errónea.`,
    },
    {
      title: "Notas clínicas y preguntas",
      text: "Resúmenes breves de orientación, no una referencia clínica. Las preguntas combinan generadas (a partir de los datos del paso) y escritas a mano.",
    },
    {
      title: "Tu progreso",
      text: "El progreso del repaso espaciado se guarda solo en este navegador, en este dispositivo. No se envía a ninguna parte.",
    },
  ],
};

export default function SourcesScreen() {
  const lang = useAppStore((s) => s.lang);

  const byPathway = useMemo(
    () =>
      PATHWAYS.filter((p) => p.active).map((p) => {
        const keys = new Set<string>();
        for (const s of p.steps ?? []) for (const k of s.refs ?? p.refs ?? []) keys.add(k);
        for (const k of p.refs ?? []) keys.add(k);
        return { pathway: p, keys: [...keys].filter((k) => REFERENCES[k]).sort() };
      }),
    []
  );

  return (
    <div className="px-4 sm:px-8 py-8 max-w-3xl mx-auto">
      <h1 className="font-display text-2xl mb-1 text-parchment-ink dark:text-chalkboard-ink">{t(lang, "sourcesTitle")}</h1>
      <p className="text-sm mb-6 text-parchment-soft dark:text-chalkboard-soft">{t(lang, "sourcesSubtitle")}</p>

      <h2 className="font-display text-lg mb-2 text-parchment-ink dark:text-chalkboard-ink">{t(lang, "sourcesNotes")}</h2>
      <dl className="mb-8 flex flex-col gap-3">
        {NOTES[lang].map((n) => (
          <div key={n.title} className="rounded-xl p-3 bg-parchment-alt dark:bg-chalkboard-alt">
            <dt className="text-sm font-bold text-parchment-ink dark:text-chalkboard-ink">{n.title}</dt>
            <dd className="text-sm leading-relaxed text-parchment-soft dark:text-chalkboard-soft">{n.text}</dd>
          </div>
        ))}
      </dl>

      <h2 className="font-display text-lg mb-2 text-parchment-ink dark:text-chalkboard-ink">{t(lang, "sourcesByPathway")}</h2>
      <ul className="mb-8 flex flex-col gap-2 text-sm">
        {byPathway.map(({ pathway, keys }) => (
          <li key={pathway.id}>
            <span className="font-semibold text-parchment-ink dark:text-chalkboard-ink">{lPathwayName(pathway, lang)}</span>
            <span className="text-parchment-soft dark:text-chalkboard-soft">
              {" — "}
              {keys.length > 0 ? keys.map((k) => REFERENCES[k].short).join("; ") : "—"}
            </span>
          </li>
        ))}
      </ul>
      <ul className="mb-8 flex flex-col gap-1 text-xs text-parchment-soft dark:text-chalkboard-soft">
        {Object.entries(REFERENCES).map(([k, r]) => (
          <li key={k}>
            <b>{r.short}:</b> {r.full}
          </li>
        ))}
      </ul>

      <h2 className="font-display text-lg mb-2 text-parchment-ink dark:text-chalkboard-ink">{t(lang, "sourcesBuild")}</h2>
      <p className="text-sm font-mono text-parchment-soft dark:text-chalkboard-soft">
        {t(lang, "sourcesVersion")} {__APP_VERSION__} · {t(lang, "sourcesBuilt")} {__APP_BUILT__} · {t(lang, "sourcesCommit")} {__APP_COMMIT__}
      </p>
    </div>
  );
}
