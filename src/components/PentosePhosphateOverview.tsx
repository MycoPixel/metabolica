import type { Lang } from "../store/useAppStore";

// One-page, whole-pathway overview shown before step 1 of the pentose
// phosphate pathway: the oxidative phase (irreversible, produces NADPH +
// CO2) and the non-oxidative phase (reversible, reshuffles carbon
// skeletons), plus a net tally per glucose-6-phosphate. Mirrors the shape
// of GlycolysisOverview.tsx but swaps ATP for NADPH, since that — not
// energy — is this pathway's currency.

interface StepRow {
  n: number;
  enzyme: string;
  from: string;
  to: string;
  irreversible: boolean;
  nadph: number;
  co2: boolean;
}

const OXIDATIVE: Record<Lang, StepRow[]> = {
  en: [
    { n: 1, enzyme: "Glucose-6-P dehydrogenase", from: "Glucose-6-P", to: "6-Phosphogluconolactone", irreversible: true, nadph: 1, co2: false },
    { n: 2, enzyme: "6-Phosphogluconolactonase", from: "6-Phosphogluconolactone", to: "6-Phosphogluconate", irreversible: false, nadph: 0, co2: false },
    { n: 3, enzyme: "6-Phosphogluconate dehydrogenase", from: "6-Phosphogluconate", to: "Ribulose-5-P", irreversible: true, nadph: 1, co2: true },
  ],
  es: [
    { n: 1, enzyme: "Glucosa-6-P deshidrogenasa", from: "Glucosa-6-P", to: "6-Fosfogluconolactona", irreversible: true, nadph: 1, co2: false },
    { n: 2, enzyme: "6-Fosfogluconolactonasa", from: "6-Fosfogluconolactona", to: "6-Fosfogluconato", irreversible: false, nadph: 0, co2: false },
    { n: 3, enzyme: "6-Fosfogluconato deshidrogenasa", from: "6-Fosfogluconato", to: "Ribulosa-5-P", irreversible: true, nadph: 1, co2: true },
  ],
};

const NONOXIDATIVE: Record<Lang, { enzyme: string; from: string; to: string }[]> = {
  en: [
    { enzyme: "Ribulose-5-P isomerase", from: "Ribulose-5-P", to: "Ribose-5-P" },
    { enzyme: "Ribulose-5-P epimerase", from: "Ribulose-5-P", to: "Xylulose-5-P" },
    { enzyme: "Transketolase", from: "Xylulose-5-P + Ribose-5-P", to: "Sedoheptulose-7-P + G3P" },
    { enzyme: "Transaldolase", from: "Sedoheptulose-7-P + G3P", to: "Erythrose-4-P + Fructose-6-P" },
    { enzyme: "Transketolase", from: "Xylulose-5-P + Erythrose-4-P", to: "Fructose-6-P + G3P" },
  ],
  es: [
    { enzyme: "Ribulosa-5-P isomerasa", from: "Ribulosa-5-P", to: "Ribosa-5-P" },
    { enzyme: "Ribulosa-5-P epimerasa", from: "Ribulosa-5-P", to: "Xilulosa-5-P" },
    { enzyme: "Transcetolasa", from: "Xilulosa-5-P + Ribosa-5-P", to: "Sedoheptulosa-7-P + G3P" },
    { enzyme: "Transaldolasa", from: "Sedoheptulosa-7-P + G3P", to: "Eritrosa-4-P + Fructosa-6-P" },
    { enzyme: "Transcetolasa", from: "Xilulosa-5-P + Eritrosa-4-P", to: "Fructosa-6-P + G3P" },
  ],
};

const TXT: Record<Lang, Record<string, string>> = {
  en: {
    oxidativePhase: "Oxidative phase — irreversible",
    oxidativeNote: "Produces NADPH and releases one CO₂ per glucose-6-P; committed at step 1",
    nonoxidativePhase: "Non-oxidative phase — reversible",
    nonoxidativeNote: "Reshuffles carbon skeletons between pentoses and glycolytic intermediates; runs in either direction depending on the cell's needs",
    irreversibleTag: "Irreversible",
    netHeading: "Net, per glucose-6-phosphate",
    netNadph: "NADPH produced",
    netCo2: "CO₂ released",
    netFate: "Non-oxidative fate",
    netFateValue: "Ribose-5-P for nucleotides, or recycled to F6P + G3P for glycolysis",
    footnote: "Glucose-6-P dehydrogenase is the pathway's rate-limiting, regulated step — the equivalent of PFK-1 in glycolysis. Because the non-oxidative phase is reversible, the cell can produce far more NADPH than ribose (or vice versa) by running these five steps forward or backward as needed.",
  },
  es: {
    oxidativePhase: "Fase oxidativa — irreversible",
    oxidativeNote: "Produce NADPH y libera un CO₂ por cada glucosa-6-P; comprometida en el paso 1",
    nonoxidativePhase: "Fase no oxidativa — reversible",
    nonoxidativeNote: "Reorganiza esqueletos de carbono entre pentosas e intermediarios glucolíticos; funciona en cualquier dirección según las necesidades de la célula",
    irreversibleTag: "Irreversible",
    netHeading: "Neto, por glucosa-6-fosfato",
    netNadph: "NADPH producido",
    netCo2: "CO₂ liberado",
    netFate: "Destino no oxidativo",
    netFateValue: "Ribosa-5-P para nucleótidos, o reciclado a F6P + G3P para la glucólisis",
    footnote: "La glucosa-6-P deshidrogenasa es el paso limitante y regulado de la vía — el equivalente a la PFK-1 en la glucólisis. Como la fase no oxidativa es reversible, la célula puede producir mucho más NADPH que ribosa (o viceversa) ejecutando estos cinco pasos hacia adelante o hacia atrás según lo necesite.",
  },
};

function NadphBadge({ nadph, co2 }: { nadph: number; co2: boolean }) {
  if (nadph === 0 && !co2) return null;
  return (
    <div className="flex items-center gap-1.5 shrink-0">
      {nadph !== 0 && (
        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-nadph/10 dark:bg-nadph-dark/10 text-nadph dark:text-nadph-dark">
          +{nadph} NADPH
        </span>
      )}
      {co2 && (
        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-parchment-alt dark:bg-chalkboard-alt text-parchment-soft dark:text-chalkboard-soft">
          +CO₂
        </span>
      )}
    </div>
  );
}

function OxidativeRow({ row, irreversibleTag }: { row: StepRow; irreversibleTag: string }) {
  return (
    <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-parchment-alt dark:bg-chalkboard-alt">
      <div className="flex items-center justify-center w-6 h-6 rounded-full text-[0.68rem] font-mono font-bold shrink-0 bg-parchment-surface dark:bg-chalkboard-surface text-parchment-soft dark:text-chalkboard-soft border border-parchment-border dark:border-chalkboard-border">
        {row.n}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-semibold text-parchment-ink dark:text-chalkboard-ink">{row.enzyme}</span>
          {row.irreversible && (
            <span className="text-[0.62rem] uppercase tracking-wider font-mono font-bold px-1.5 py-0.5 rounded border border-fadh2 dark:border-fadh2-dark text-fadh2 dark:text-fadh2-dark">
              {irreversibleTag}
            </span>
          )}
        </div>
        <div className="text-xs mt-0.5 text-parchment-soft dark:text-chalkboard-soft truncate">
          {row.from} → {row.to}
        </div>
      </div>
      <NadphBadge nadph={row.nadph} co2={row.co2} />
    </div>
  );
}

function NonoxidativeRow({ row }: { row: { enzyme: string; from: string; to: string } }) {
  return (
    <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-parchment-alt dark:bg-chalkboard-alt">
      <div className="min-w-0 flex-1">
        <span className="text-sm font-semibold text-parchment-ink dark:text-chalkboard-ink">{row.enzyme}</span>
        <div className="text-xs mt-0.5 text-parchment-soft dark:text-chalkboard-soft truncate">
          {row.from} → {row.to}
        </div>
      </div>
    </div>
  );
}

export default function PentosePhosphateOverview({ lang }: { lang: Lang }) {
  const oxidative = OXIDATIVE[lang];
  const nonoxidative = NONOXIDATIVE[lang];
  const txt = TXT[lang];

  const netNadph = oxidative.reduce((s, r) => s + r.nadph, 0);
  const netCo2 = oxidative.filter((r) => r.co2).length;

  return (
    <div className="rounded-2xl p-5 mb-4 border bg-parchment-surface border-parchment-border dark:bg-chalkboard-surface dark:border-chalkboard-border">
      {/* Oxidative phase */}
      <div className="mb-2">
        <div className="text-[0.68rem] uppercase tracking-wider font-mono font-bold text-nadph dark:text-nadph-dark">
          {txt.oxidativePhase}
        </div>
        <div className="text-xs mt-0.5 mb-3 text-parchment-soft dark:text-chalkboard-soft">{txt.oxidativeNote}</div>
        <div className="flex flex-col gap-2">
          {oxidative.map((row) => (
            <OxidativeRow key={row.n} row={row} irreversibleTag={txt.irreversibleTag} />
          ))}
        </div>
      </div>

      <div className="my-4 border-t border-dashed border-parchment-border dark:border-chalkboard-border" />

      {/* Non-oxidative phase */}
      <div className="mb-2">
        <div className="text-[0.68rem] uppercase tracking-wider font-mono font-bold text-substrate dark:text-substrate-dark">
          {txt.nonoxidativePhase}
        </div>
        <div className="text-xs mt-0.5 mb-3 text-parchment-soft dark:text-chalkboard-soft">{txt.nonoxidativeNote}</div>
        <div className="flex flex-col gap-2">
          {nonoxidative.map((row, i) => (
            <NonoxidativeRow key={i} row={row} />
          ))}
        </div>
      </div>

      {/* Net tally */}
      <div className="mt-4 pt-4 border-t border-parchment-border dark:border-chalkboard-border">
        <div className="text-[0.68rem] uppercase tracking-wider font-mono mb-3 text-parchment-soft dark:text-chalkboard-soft">
          {txt.netHeading}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="px-3 py-3 rounded-xl border-2 border-nadph dark:border-nadph-dark">
            <div className="text-[0.65rem] text-parchment-soft dark:text-chalkboard-soft">{txt.netNadph}</div>
            <div className="font-mono text-lg font-bold text-nadph dark:text-nadph-dark">+{netNadph} NADPH</div>
          </div>
          <div className="px-3 py-3 rounded-xl border-2 border-parchment-border dark:border-chalkboard-border">
            <div className="text-[0.65rem] text-parchment-soft dark:text-chalkboard-soft">{txt.netCo2}</div>
            <div className="font-mono text-lg font-bold text-parchment-ink dark:text-chalkboard-ink">{netCo2} CO₂</div>
          </div>
          <div className="col-span-2 px-3 py-2 rounded-xl bg-parchment-alt dark:bg-chalkboard-alt">
            <div className="text-[0.65rem] text-parchment-soft dark:text-chalkboard-soft">{txt.netFate}</div>
            <div className="text-sm font-medium text-parchment-ink dark:text-chalkboard-ink">{txt.netFateValue}</div>
          </div>
        </div>
      </div>

      <p className="text-[0.72rem] italic mt-3 text-parchment-soft dark:text-chalkboard-soft">{txt.footnote}</p>
    </div>
  );
}
