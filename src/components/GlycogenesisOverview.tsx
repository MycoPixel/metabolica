import type { Lang } from "../store/useAppStore";

// One-page, whole-pathway overview shown before step 1 of glycogenesis:
// all five enzymes, which step is irreversible/regulated, and a net tally
// per glucose unit added to the chain. Mirrors GlycolysisOverview.tsx.

interface StepRow {
  n: number;
  enzyme: string;
  from: string;
  to: string;
  irreversible: boolean;
  atp: number;
}

const STEPS: Record<Lang, StepRow[]> = {
  en: [
    { n: 1, enzyme: "Phosphoglucomutase", from: "Glucose-6-P", to: "Glucose-1-P", irreversible: false, atp: 0 },
    { n: 2, enzyme: "UDP-glucose pyrophosphorylase", from: "Glucose-1-P", to: "UDP-glucose", irreversible: true, atp: -1 },
    { n: 3, enzyme: "Glycogenin", from: "UDP-glucose + Glycogenin", to: "Primer (~8 glucose)", irreversible: false, atp: 0 },
    { n: 4, enzyme: "Glycogen synthase", from: "UDP-glucose + Glycogen(n)", to: "Glycogen(n+1)", irreversible: true, atp: 0 },
    { n: 5, enzyme: "Branching enzyme", from: "Glycogen (linear)", to: "Glycogen (branched)", irreversible: false, atp: 0 },
  ],
  es: [
    { n: 1, enzyme: "Fosfoglucomutasa", from: "Glucosa-6-P", to: "Glucosa-1-P", irreversible: false, atp: 0 },
    { n: 2, enzyme: "UDP-glucosa pirofosforilasa", from: "Glucosa-1-P", to: "UDP-glucosa", irreversible: true, atp: -1 },
    { n: 3, enzyme: "Glucogenina", from: "UDP-glucosa + Glucogenina", to: "Cebador (~8 glucosas)", irreversible: false, atp: 0 },
    { n: 4, enzyme: "Glucógeno sintasa", from: "UDP-glucosa + Glucógeno(n)", to: "Glucógeno(n+1)", irreversible: true, atp: 0 },
    { n: 5, enzyme: "Enzima ramificadora", from: "Glucógeno (lineal)", to: "Glucógeno (ramificado)", irreversible: false, atp: 0 },
  ],
};

const TXT: Record<Lang, Record<string, string>> = {
  en: {
    heading: "Five enzymes, repeated thousands of times",
    note: "Steps 1, 2 and 4 repeat once per glucose added; glycogenin (step 3) primes each new granule once; step 5 fires periodically to carve out new branch points",
    irreversibleTag: "Irreversible",
    netHeading: "Net, per glucose added to the chain",
    netAtp: "ATP-equivalent spent",
    netAtpValue: "1 (as UTP)",
    netBond: "Bond formed",
    netBondValue: "α-1,4 (or α-1,6 at branch points)",
    footnote: "Glycogen synthase is the pathway's committed step and its main regulatory target — switched on by insulin, switched off by glucagon and epinephrine. Branching, done separately by the branching enzyme, is what lets glycogen release glucose from many ends at once during glycogenolysis.",
  },
  es: {
    heading: "Cinco enzimas, repetidas miles de veces",
    note: "Los pasos 1, 2 y 4 se repiten una vez por cada glucosa añadida; la glucogenina (paso 3) inicia cada gránulo nuevo una sola vez; el paso 5 actúa periódicamente para tallar nuevos puntos de ramificación",
    irreversibleTag: "Irreversible",
    netHeading: "Neto, por glucosa añadida a la cadena",
    netAtp: "Equivalente de ATP gastado",
    netAtpValue: "1 (como UTP)",
    netBond: "Enlace formado",
    netBondValue: "α-1,4 (o α-1,6 en los puntos de ramificación)",
    footnote: "La glucógeno sintasa es el paso comprometido de la vía y su principal blanco regulatorio — se activa con la insulina y se inactiva con el glucagón y la epinefrina. La ramificación, realizada por separado por la enzima ramificadora, es lo que permite que el glucógeno libere glucosa desde muchos extremos a la vez durante la glucogenólisis.",
  },
};

function EnergyBadge({ atp }: { atp: number }) {
  if (atp === 0) return null;
  return (
    <div className="flex items-center gap-1.5 shrink-0">
      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-atp/10 dark:bg-atp-dark/10 text-atp dark:text-atp-dark">
        {atp > 0 ? `+${atp}` : atp} ATP
      </span>
    </div>
  );
}

function StepRowView({ row, irreversibleTag }: { row: StepRow; irreversibleTag: string }) {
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
      <EnergyBadge atp={row.atp} />
    </div>
  );
}

export default function GlycogenesisOverview({ lang }: { lang: Lang }) {
  const rows = STEPS[lang];
  const txt = TXT[lang];

  return (
    <div className="rounded-2xl p-5 mb-4 border bg-parchment-surface border-parchment-border dark:bg-chalkboard-surface dark:border-chalkboard-border">
      <div className="mb-2">
        <div className="text-[0.68rem] uppercase tracking-wider font-mono font-bold text-substrate dark:text-substrate-dark">
          {txt.heading}
        </div>
        <div className="text-xs mt-0.5 mb-3 text-parchment-soft dark:text-chalkboard-soft">{txt.note}</div>
        <div className="flex flex-col gap-2">
          {rows.map((row) => (
            <StepRowView key={row.n} row={row} irreversibleTag={txt.irreversibleTag} />
          ))}
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-parchment-border dark:border-chalkboard-border">
        <div className="text-[0.68rem] uppercase tracking-wider font-mono mb-3 text-parchment-soft dark:text-chalkboard-soft">
          {txt.netHeading}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="px-3 py-3 rounded-xl border-2 border-atp dark:border-atp-dark">
            <div className="text-[0.65rem] text-parchment-soft dark:text-chalkboard-soft">{txt.netAtp}</div>
            <div className="font-mono text-lg font-bold text-atp dark:text-atp-dark">{txt.netAtpValue}</div>
          </div>
          <div className="px-3 py-3 rounded-xl border-2 border-parchment-border dark:border-chalkboard-border">
            <div className="text-[0.65rem] text-parchment-soft dark:text-chalkboard-soft">{txt.netBond}</div>
            <div className="text-sm font-bold text-parchment-ink dark:text-chalkboard-ink">{txt.netBondValue}</div>
          </div>
        </div>
      </div>

      <p className="text-[0.72rem] italic mt-3 text-parchment-soft dark:text-chalkboard-soft">{txt.footnote}</p>
    </div>
  );
}
