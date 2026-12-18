import type { Lang } from "../store/useAppStore";

// One-page overview shown before step 1 of the urea cycle: all six
// reactions, their enzymes, the one committed/rate-limiting step, and the
// ATP cost of disposing of two waste nitrogens as one urea molecule.

interface StepRow {
  n: number;
  enzyme: string;
  from: string;
  to: string;
  committed: boolean;
  atp: number;
}

const STEPS: Record<Lang, StepRow[]> = {
  en: [
    { n: 1, enzyme: "Carbamoyl phosphate synthetase I", from: "NH₄⁺ + HCO₃⁻", to: "Carbamoyl phosphate", committed: true, atp: -2 },
    { n: 2, enzyme: "Ornithine transcarbamylase", from: "Carbamoyl-P + Ornithine", to: "Citrulline", committed: false, atp: 0 },
    { n: 3, enzyme: "Ornithine–citrulline carrier (ORNT1)", from: "Citrulline (matrix) ⇄ Ornithine (cytosol)", to: "Citrulline (cytosol) + Ornithine (matrix)", committed: false, atp: 0 },
    { n: 4, enzyme: "Argininosuccinate synthetase", from: "Citrulline + Aspartate", to: "Argininosuccinate", committed: false, atp: -2 },
    { n: 5, enzyme: "Argininosuccinate lyase", from: "Argininosuccinate", to: "Arginine + Fumarate", committed: false, atp: 0 },
    { n: 6, enzyme: "Arginase", from: "Arginine", to: "Urea + Ornithine", committed: false, atp: 0 },
  ],
  es: [
    { n: 1, enzyme: "Carbamoil fosfato sintetasa I", from: "NH₄⁺ + HCO₃⁻", to: "Carbamoil fosfato", committed: true, atp: -2 },
    { n: 2, enzyme: "Ornitina transcarbamilasa", from: "Carbamoil-P + Ornitina", to: "Citrulina", committed: false, atp: 0 },
    { n: 3, enzyme: "Transportador ornitina–citrulina (ORNT1)", from: "Citrulina (matriz) ⇄ Ornitina (citosol)", to: "Citrulina (citosol) + Ornitina (matriz)", committed: false, atp: 0 },
    { n: 4, enzyme: "Argininosuccinato sintetasa", from: "Citrulina + Aspartato", to: "Argininosuccinato", committed: false, atp: -2 },
    { n: 5, enzyme: "Argininosuccinato liasa", from: "Argininosuccinato", to: "Arginina + Fumarato", committed: false, atp: 0 },
    { n: 6, enzyme: "Arginasa", from: "Arginina", to: "Urea + Ornitina", committed: false, atp: 0 },
  ],
};

const TXT: Record<Lang, Record<string, string>> = {
  en: {
    heading: "NH₃ to urea, all six steps",
    note: "The first two steps happen in the mitochondrial matrix; the ornithine–citrulline carrier (step 3) moves citrulline out to the cytosol for the rest",
    committedTag: "Committed",
    costHeading: "Total cost, per urea",
    atpSpent: "ATP spent (steps 1 & 4)",
    nitrogenIn: "Nitrogen atoms incorporated",
    footnote: "CPS I is the cycle's single committed, rate-limiting step. The fumarate released in step 5 isn't a dead end — it feeds directly into the TCA cycle, one of the direct physical links between these two pathways. Ornithine regenerated in step 6 returns to the mitochondrion through the carrier in step 3 to start the cycle again.",
  },
  es: {
    heading: "De NH₃ a urea, los seis pasos",
    note: "Los dos primeros pasos ocurren en la matriz mitocondrial; el transportador ornitina–citrulina (paso 3) lleva la citrulina al citosol para el resto",
    committedTag: "Comprometido",
    costHeading: "Costo total, por urea",
    atpSpent: "ATP gastado (pasos 1 y 4)",
    nitrogenIn: "Átomos de nitrógeno incorporados",
    footnote: "La CPS I es el único paso comprometido y limitante de la velocidad del ciclo. El fumarato liberado en el paso 5 no es un callejón sin salida — se reincorpora directamente al ciclo de Krebs, uno de los enlaces físicos directos entre estas dos vías. La ornitina regenerada en el paso 6 regresa a la mitocondria por el transportador del paso 3 para reiniciar el ciclo.",
  },
};

function EnergyBadge({ atp }: { atp: number }) {
  if (atp === 0) return null;
  return (
    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-full shrink-0 bg-atp/10 dark:bg-atp-dark/10 text-atp dark:text-atp-dark">
      {atp} ATP
    </span>
  );
}

function StepRowView({ row, committedTag }: { row: StepRow; committedTag: string }) {
  return (
    <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-parchment-alt dark:bg-chalkboard-alt">
      <div className="flex items-center justify-center w-6 h-6 rounded-full text-[0.68rem] font-mono font-bold shrink-0 bg-parchment-surface dark:bg-chalkboard-surface text-parchment-soft dark:text-chalkboard-soft border border-parchment-border dark:border-chalkboard-border">
        {row.n}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-semibold text-parchment-ink dark:text-chalkboard-ink">{row.enzyme}</span>
          {row.committed && (
            <span className="text-[0.62rem] uppercase tracking-wider font-mono font-bold px-1.5 py-0.5 rounded border border-fadh2 dark:border-fadh2-dark text-fadh2 dark:text-fadh2-dark">
              {committedTag}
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

export default function UreaOverview({ lang }: { lang: Lang }) {
  const rows = STEPS[lang];
  const txt = TXT[lang];
  const atpSpent = rows.reduce((s, r) => s + (r.atp < 0 ? -r.atp : 0), 0);

  return (
    <div className="rounded-2xl p-5 mb-4 border bg-parchment-surface border-parchment-border dark:bg-chalkboard-surface dark:border-chalkboard-border">
      <div className="mb-2">
        <div className="text-[0.68rem] uppercase tracking-wider font-mono font-bold text-substrate dark:text-substrate-dark">
          {txt.heading}
        </div>
        <div className="text-xs mt-0.5 mb-3 text-parchment-soft dark:text-chalkboard-soft">{txt.note}</div>
        <div className="flex flex-col gap-2">
          {rows.map((row) => (
            <StepRowView key={row.n} row={row} committedTag={txt.committedTag} />
          ))}
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-parchment-border dark:border-chalkboard-border">
        <div className="text-[0.68rem] uppercase tracking-wider font-mono mb-3 text-parchment-soft dark:text-chalkboard-soft">
          {txt.costHeading}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="px-3 py-3 rounded-xl border-2 border-atp dark:border-atp-dark">
            <div className="text-[0.65rem] text-parchment-soft dark:text-chalkboard-soft">{txt.atpSpent}</div>
            <div className="font-mono text-lg font-bold text-atp dark:text-atp-dark">−{atpSpent} ATP</div>
          </div>
          <div className="px-3 py-3 rounded-xl border-2 border-substrate dark:border-substrate-dark">
            <div className="text-[0.65rem] text-parchment-soft dark:text-chalkboard-soft">{txt.nitrogenIn}</div>
            <div className="font-mono text-lg font-bold text-substrate dark:text-substrate-dark">2</div>
          </div>
        </div>
      </div>

      <p className="text-[0.72rem] italic mt-3 text-parchment-soft dark:text-chalkboard-soft">{txt.footnote}</p>
    </div>
  );
}
