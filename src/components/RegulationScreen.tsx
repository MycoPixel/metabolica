import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { REGULATION_FACTS } from "../data/regulation";
import { ALLOSTERIC_FACTS } from "../data/allosteric";
import type { AllostericSignal, Hormone, PhysiologicalState } from "../types/regulation";
import { STATE_COLOR, HORMONE_COLOR, ALLOSTERIC_SIGNAL_COLOR } from "../lib/regulationColors";
import { getPathway } from "../data/pathways";
import { useAppStore } from "../store/useAppStore";
import type { Lang } from "../store/useAppStore";
import { t } from "../lib/i18n";
import { lPathwayName } from "../lib/localize";

// Cross-pathway view: not a reaction sequence like the pathway explorer,
// but a second lens on the same enzymes — grouped either by physiological
// state (what's on/off when fed, fasting, or exercising) or by hormone
// (what a single hormone touches everywhere). Both views read from the
// same REGULATION_FACTS list, filtered/grouped differently, so nothing
// has to be duplicated between them.

type ViewMode = "state" | "hormone" | "allosteric";

// The fields FactCard/FactGroup need; RegulationFact and AllostericFact both satisfy it.
interface CardFact {
  id: string;
  pathwayId: string;
  enzyme: string;
  enzyme_es: string;
  mechanism: string;
  mechanism_es: string;
  effect: "activates" | "inhibits";
  /** Only allosteric facts: the molecule or kinase doing the regulating. */
  regulator?: string;
  regulator_es?: string;
}

const SIGNALS: AllostericSignal[] = ["energy", "metabolite", "covalent"];

const STATES: PhysiologicalState[] = ["fed", "fasting", "exercise"];
const HORMONES: Hormone[] = ["insulin", "glucagon", "epinephrine", "cortisol"];

const TXT: Record<Lang, Record<string, string>> = {
  en: {
    tagline: "Cross-pathway · not a reaction sequence",
    heroTitle: "The same enzymes, controlled by very different signals.",
    intro:
      "Every pathway below has its own rate-limiting, tightly-controlled step — and just four hormones do most of the switching. This isn't a fifth pathway to trace start to finish; it's a second lens on the ones you've already seen: which enzymes light up together, and which signal is doing it.",
    byState: "By state",
    byHormone: "By hormone",
    byAllosteric: "Metabolic",
    signalEnergy: "Energy charge & redox",
    signalEnergyNote: "ATP, ADP, AMP, NADH, NADPH — the cell reading its own fuel gauge",
    signalMetabolite: "Feedback metabolites",
    signalMetaboliteNote: "Substrates, products and intermediates that tell an enzyme what the rest of the network is doing",
    signalCovalent: "Kinases & phosphatases",
    signalCovalentNote: "Reversible phosphorylation driven by metabolic sensors such as AMPK, PDK and PKA",
    regulatedBy: "Regulator",
    introMetabolic:
      "Hormones are the slow, whole-body signal. The controls here act within seconds, inside one cell: each enzyme senses ATP, AMP, NADH or a nearby metabolite directly, which is how a muscle or a liver cell adjusts flux without waiting for the endocrine system.",
    activated: "Activated",
    inhibited: "Inhibited",
    noFacts: "Nothing hormonally regulated at this specific step — see the pathway itself for its substrate-level controls.",
    stateFed: "Fed",
    stateFedNote: "Insulin dominant — after a meal",
    stateFasting: "Fasting",
    stateFastingNote: "Glucagon (and, over time, cortisol) dominant",
    stateExercise: "Exercise / Stress",
    stateExerciseNote: "Epinephrine dominant — acute demand",
    hormoneInsulin: "Insulin",
    hormoneInsulinNote: "Released when blood glucose rises — the storage signal",
    hormoneGlucagon: "Glucagon",
    hormoneGlucagonNote: "Released when blood glucose falls — the mobilization signal",
    hormoneEpinephrine: "Epinephrine",
    hormoneEpinephrineNote: "Released under acute stress or exertion — the fight-or-flight signal",
    hormoneCortisol: "Cortisol",
    hormoneCortisolNote: "Released under sustained stress or prolonged fasting — the slow-burn signal",
  },
  es: {
    tagline: "Entre vías · no es una secuencia de reacciones",
    heroTitle: "Las mismas enzimas, controladas por señales muy distintas.",
    intro:
      "Cada vía de abajo tiene su propio paso limitante y estrechamente controlado — y solo cuatro hormonas hacen la mayor parte de ese trabajo de encendido y apagado. Esto no es una quinta vía para recorrer de principio a fin; es una segunda mirada sobre las que ya viste: qué enzimas se activan juntas, y qué señal lo está haciendo.",
    byState: "Por estado",
    byHormone: "Por hormona",
    byAllosteric: "Metabólico",
    signalEnergy: "Carga energética y redox",
    signalEnergyNote: "ATP, ADP, AMP, NADH, NADPH — la célula leyendo su propio indicador de combustible",
    signalMetabolite: "Metabolitos de retroalimentación",
    signalMetaboliteNote: "Sustratos, productos e intermediarios que informan a una enzima de lo que hace el resto de la red",
    signalCovalent: "Quinasas y fosfatasas",
    signalCovalentNote: "Fosforilación reversible impulsada por sensores metabólicos como AMPK, PDK y PKA",
    regulatedBy: "Regulador",
    introMetabolic:
      "Las hormonas son la señal lenta de todo el cuerpo. Los controles de aquí actúan en segundos, dentro de una sola célula: cada enzima detecta directamente ATP, AMP, NADH o un metabolito cercano, y así un músculo o un hepatocito ajusta el flujo sin esperar al sistema endocrino.",
    activated: "Activado",
    inhibited: "Inhibido",
    noFacts: "Nada regulado hormonalmente en este paso específico — consulta la vía misma para sus controles a nivel de sustrato.",
    stateFed: "Alimentado",
    stateFedNote: "Predomina la insulina — después de comer",
    stateFasting: "Ayuno",
    stateFastingNote: "Predomina el glucagón (y, con el tiempo, el cortisol)",
    stateExercise: "Ejercicio / Estrés",
    stateExerciseNote: "Predomina la epinefrina — demanda aguda",
    hormoneInsulin: "Insulina",
    hormoneInsulinNote: "Se libera cuando sube la glucosa en sangre — la señal de almacenamiento",
    hormoneGlucagon: "Glucagón",
    hormoneGlucagonNote: "Se libera cuando baja la glucosa en sangre — la señal de movilización",
    hormoneEpinephrine: "Epinefrina",
    hormoneEpinephrineNote: "Se libera con estrés agudo o esfuerzo — la señal de lucha o huida",
    hormoneCortisol: "Cortisol",
    hormoneCortisolNote: "Se libera con estrés sostenido o ayuno prolongado — la señal de combustión lenta",
  },
};

const STATE_LABEL_KEY: Record<PhysiologicalState, string> = {
  fed: "stateFed",
  fasting: "stateFasting",
  exercise: "stateExercise",
};
const STATE_NOTE_KEY: Record<PhysiologicalState, string> = {
  fed: "stateFedNote",
  fasting: "stateFastingNote",
  exercise: "stateExerciseNote",
};
const SIGNAL_LABEL_KEY: Record<AllostericSignal, string> = {
  energy: "signalEnergy",
  metabolite: "signalMetabolite",
  covalent: "signalCovalent",
};
const SIGNAL_NOTE_KEY: Record<AllostericSignal, string> = {
  energy: "signalEnergyNote",
  metabolite: "signalMetaboliteNote",
  covalent: "signalCovalentNote",
};
const HORMONE_LABEL_KEY: Record<Hormone, string> = {
  insulin: "hormoneInsulin",
  glucagon: "hormoneGlucagon",
  epinephrine: "hormoneEpinephrine",
  cortisol: "hormoneCortisol",
};
const HORMONE_NOTE_KEY: Record<Hormone, string> = {
  insulin: "hormoneInsulinNote",
  glucagon: "hormoneGlucagonNote",
  epinephrine: "hormoneEpinephrineNote",
  cortisol: "hormoneCortisolNote",
};

function Pill({
  label,
  active,
  color,
  onClick,
}: {
  label: string;
  active: boolean;
  color: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`shrink-0 px-3.5 py-2 rounded-full text-sm font-semibold border transition-colors ${
        active ? "" : "border-parchment-border dark:border-chalkboard-border text-parchment-soft dark:text-chalkboard-soft"
      }`}
      style={active ? { background: `${color}1a`, borderColor: color, color } : undefined}
    >
      {label}
    </button>
  );
}

function FactCard({ fact, lang }: { fact: CardFact; lang: Lang }) {
  const pathway = getPathway(fact.pathwayId);
  const openPathway = useAppStore((s) => s.openPathway);
  const enzymeName = lang === "es" ? fact.enzyme_es : fact.enzyme;
  const mechanism = lang === "es" ? fact.mechanism_es : fact.mechanism;

  return (
    <div className="rounded-xl p-4 bg-parchment-alt dark:bg-chalkboard-alt">
      <div className="flex items-center gap-2 min-w-0 mb-1.5">
        {pathway && <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: pathway.color }} />}
        <span className="text-sm font-semibold text-parchment-ink dark:text-chalkboard-ink truncate">{enzymeName}</span>
      </div>
      {fact.regulator && (
        <p className="text-xs mb-1.5 text-parchment-soft dark:text-chalkboard-soft">
          <span className="font-mono uppercase text-[0.62rem] tracking-wider mr-1">{TXT[lang].regulatedBy}:</span>
          <span className="font-semibold">{lang === "es" ? fact.regulator_es : fact.regulator}</span>
        </p>
      )}
      {pathway && (
        <button
          onClick={() => openPathway(pathway.id)}
          className="text-xs font-mono font-bold mb-2 block"
          style={{ color: pathway.color }}
        >
          {lPathwayName(pathway, lang)} · {t(lang, "viewPathway")}
        </button>
      )}
      <p className="text-xs leading-relaxed text-parchment-soft dark:text-chalkboard-soft">{mechanism}</p>
    </div>
  );
}

function FactGroup({
  title,
  icon,
  facts,
  lang,
  accentColor,
}: {
  title: string;
  icon: ReactNode;
  facts: CardFact[];
  lang: Lang;
  accentColor: string;
}) {
  if (facts.length === 0) return null;
  return (
    <div className="mb-4">
      <div
        className="flex items-center gap-1.5 mb-2 text-[0.68rem] uppercase tracking-wider font-mono font-bold"
        style={{ color: accentColor }}
      >
        {icon}
        {title}
      </div>
      <div className="flex flex-col gap-2">
        {facts.map((f) => (
          <FactCard key={f.id} fact={f} lang={lang} />
        ))}
      </div>
    </div>
  );
}

export default function RegulationScreen() {
  const lang = useAppStore((s) => s.lang);
  const [viewMode, setViewMode] = useState<ViewMode>("state");
  const [selectedState, setSelectedState] = useState<PhysiologicalState>("fed");
  const [selectedHormone, setSelectedHormone] = useState<Hormone>("insulin");
  const [selectedSignal, setSelectedSignal] = useState<AllostericSignal>("energy");
  const txt = TXT[lang];

  const stateFacts = useMemo(() => REGULATION_FACTS.filter((f) => f.states.includes(selectedState)), [selectedState]);
  const hormoneFacts = useMemo(() => REGULATION_FACTS.filter((f) => f.hormone === selectedHormone), [selectedHormone]);

  const signalFacts = useMemo(() => ALLOSTERIC_FACTS.filter((f) => f.signal === selectedSignal), [selectedSignal]);

  const activeFacts: CardFact[] = viewMode === "state" ? stateFacts : viewMode === "hormone" ? hormoneFacts : signalFacts;
  const activated = activeFacts.filter((f) => f.effect === "activates");
  const inhibited = activeFacts.filter((f) => f.effect === "inhibits");

  const accentColor =
    viewMode === "state"
      ? STATE_COLOR[selectedState]
      : viewMode === "hormone"
        ? HORMONE_COLOR[selectedHormone]
        : ALLOSTERIC_SIGNAL_COLOR[selectedSignal];
  const noteText =
    viewMode === "state"
      ? txt[STATE_NOTE_KEY[selectedState]]
      : viewMode === "hormone"
        ? txt[HORMONE_NOTE_KEY[selectedHormone]]
        : txt[SIGNAL_NOTE_KEY[selectedSignal]];

  return (
    <div className="px-4 sm:px-8 py-8 max-w-4xl mx-auto">
      <p className="uppercase mb-2 text-[0.72rem] tracking-[0.12em] font-mono text-parchment-soft dark:text-chalkboard-soft">
        {txt.tagline}
      </p>
      <h1 className="font-display text-3xl leading-tight mb-4 max-w-lg text-parchment-ink dark:text-chalkboard-ink">
        {txt.heroTitle}
      </h1>
      <p className="text-sm leading-relaxed mb-6 max-w-xl text-parchment-soft dark:text-chalkboard-soft">
        {viewMode === "allosteric" ? txt.introMetabolic : txt.intro}
      </p>

      {/* State / hormone / metabolic toggle */}
      <div className="flex gap-2 mb-4">
        {(["state", "hormone", "allosteric"] as ViewMode[]).map((m) => (
          <button
            key={m}
            onClick={() => setViewMode(m)}
            className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold font-mono uppercase tracking-wide border transition-colors ${
              viewMode === m
                ? "bg-parchment-ink text-parchment-bg dark:bg-chalkboard-ink dark:text-chalkboard-bg border-transparent"
                : "border-parchment-border dark:border-chalkboard-border text-parchment-soft dark:text-chalkboard-soft"
            }`}
          >
            {m === "state" ? txt.byState : m === "hormone" ? txt.byHormone : txt.byAllosteric}
          </button>
        ))}
      </div>

      {/* Sub-tabs */}
      <div className="flex gap-2 mb-2 overflow-x-auto pb-1">
        {viewMode === "state"
          ? STATES.map((st) => (
              <Pill key={st} label={txt[STATE_LABEL_KEY[st]]} active={selectedState === st} color={STATE_COLOR[st]} onClick={() => setSelectedState(st)} />
            ))
          : viewMode === "hormone"
            ? HORMONES.map((h) => (
                <Pill key={h} label={txt[HORMONE_LABEL_KEY[h]]} active={selectedHormone === h} color={HORMONE_COLOR[h]} onClick={() => setSelectedHormone(h)} />
              ))
            : SIGNALS.map((sg) => (
                <Pill key={sg} label={txt[SIGNAL_LABEL_KEY[sg]]} active={selectedSignal === sg} color={ALLOSTERIC_SIGNAL_COLOR[sg]} onClick={() => setSelectedSignal(sg)} />
              ))}
      </div>

      <p className="text-xs mb-6" style={{ color: accentColor }}>
        {noteText}
      </p>

      {activeFacts.length === 0 ? (
        <p className="text-sm text-parchment-soft dark:text-chalkboard-soft">{txt.noFacts}</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
          <FactGroup title={txt.activated} icon={<ArrowUpRight size={13} />} facts={activated} lang={lang} accentColor="#15803D" />
          <FactGroup title={txt.inhibited} icon={<ArrowDownRight size={13} />} facts={inhibited} lang={lang} accentColor="#B91C1C" />
        </div>
      )}
    </div>
  );
}
