import type { Lang } from "../store/useAppStore";

// One-page overview shown before step 1 of ketogenesis: the four
// reactions from acetyl-CoA to the two circulating ketone bodies, with a
// net-cost tally. Mirrors GlycolysisOverview.tsx's step-list shape.

interface StepRow {
  n: number;
  enzyme: string;
  from: string;
  to: string;
  committed: boolean;
}

const STEPS: Record<Lang, StepRow[]> = {
  en: [
    { n: 1, enzyme: "Thiolase", from: "2 Acetyl-CoA", to: "Acetoacetyl-CoA", committed: false },
    { n: 2, enzyme: "HMG-CoA synthase", from: "Acetoacetyl-CoA + Acetyl-CoA", to: "HMG-CoA", committed: true },
    { n: 3, enzyme: "HMG-CoA lyase", from: "HMG-CoA", to: "Acetoacetate + Acetyl-CoA", committed: false },
    { n: 4, enzyme: "D-β-Hydroxybutyrate dehydrogenase", from: "Acetoacetate", to: "D-β-Hydroxybutyrate", committed: false },
  ],
  es: [
    { n: 1, enzyme: "Tiolasa", from: "2 Acetil-CoA", to: "Acetoacetil-CoA", committed: false },
    { n: 2, enzyme: "HMG-CoA sintasa", from: "Acetoacetil-CoA + Acetil-CoA", to: "HMG-CoA", committed: true },
    { n: 3, enzyme: "HMG-CoA liasa", from: "HMG-CoA", to: "Acetoacetato + Acetil-CoA", committed: false },
    { n: 4, enzyme: "D-β-Hidroxibutirato deshidrogenasa", from: "Acetoacetato", to: "D-β-Hidroxibutirato", committed: false },
  ],
};

const TXT: Record<Lang, Record<string, string>> = {
  en: {
    heading: "Four reactions, liver mitochondria only",
    note: "Runs when acetyl-CoA outpaces the TCA cycle's capacity to absorb it",
    committedTag: "Rate-limiting",
    netHeading: "Net, per ketone body produced",
    netAcetylSpent: "Acetyl-CoA spent",
    netAcetylSpentValue: "2 (net, after 1 is released back)",
    netNadh: "NADH spent (final step)",
    netNadhValue: "1",
    netProducts: "Circulating ketone bodies",
    netProductsValue: "Acetoacetate and D-β-hydroxybutyrate (plus trace acetone)",
    footnote: "HMG-CoA synthase is the pathway's committed, rate-limiting step — and a mitochondria-only enzyme, distinct from the cytosolic HMG-CoA synthase that feeds cholesterol synthesis instead.",
  },
  es: {
    heading: "Cuatro reacciones, solo en mitocondrias hepáticas",
    note: "Funciona cuando el acetil-CoA supera la capacidad del ciclo de Krebs para absorberlo",
    committedTag: "Limitante",
    netHeading: "Neto, por cuerpo cetónico producido",
    netAcetylSpent: "Acetil-CoA gastado",
    netAcetylSpentValue: "2 (neto, tras liberarse 1 de vuelta)",
    netNadh: "NADH gastado (paso final)",
    netNadhValue: "1",
    netProducts: "Cuerpos cetónicos circulantes",
    netProductsValue: "Acetoacetato y D-β-hidroxibutirato (más trazas de acetona)",
    footnote: "La HMG-CoA sintasa es el paso comprometido y limitante de la velocidad de la vía — y una enzima exclusivamente mitocondrial, distinta de la HMG-CoA sintasa citosólica que alimenta en cambio la síntesis de colesterol.",
  },
};

function CommittedTag({ text }: { text: string }) {
  return (
    <span className="text-[0.62rem] uppercase tracking-wider font-mono font-bold px-1.5 py-0.5 rounded border border-fadh2 dark:border-fadh2-dark text-fadh2 dark:text-fadh2-dark">
      {text}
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
          {row.committed && <CommittedTag text={committedTag} />}
        </div>
        <div className="text-xs mt-0.5 text-parchment-soft dark:text-chalkboard-soft truncate">
          {row.from} → {row.to}
        </div>
      </div>
    </div>
  );
}

export default function KetogenesisOverview({ lang }: { lang: Lang }) {
  const rows = STEPS[lang];
  const txt = TXT[lang];

  return (
    <div className="rounded-2xl p-5 mb-4 border bg-parchment-surface border-parchment-border dark:bg-chalkboard-surface dark:border-chalkboard-border">
      <div className="mb-2">
        <div className="text-[0.68rem] uppercase tracking-wider font-mono font-bold text-nadph dark:text-nadph-dark">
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
          {txt.netHeading}
        </div>
        <div className="grid grid-cols-1 gap-2">
          <div className="px-3 py-2 rounded-xl bg-parchment-alt dark:bg-chalkboard-alt">
            <div className="text-[0.65rem] text-parchment-soft dark:text-chalkboard-soft">{txt.netAcetylSpent}</div>
            <div className="text-sm font-semibold text-parchment-ink dark:text-chalkboard-ink">{txt.netAcetylSpentValue}</div>
          </div>
          <div className="px-3 py-2 rounded-xl bg-parchment-alt dark:bg-chalkboard-alt">
            <div className="text-[0.65rem] text-parchment-soft dark:text-chalkboard-soft">{txt.netNadh}</div>
            <div className="text-sm font-semibold text-parchment-ink dark:text-chalkboard-ink">{txt.netNadhValue}</div>
          </div>
          <div className="px-3 py-2 rounded-xl border-2 border-nadph dark:border-nadph-dark">
            <div className="text-[0.65rem] text-parchment-soft dark:text-chalkboard-soft">{txt.netProducts}</div>
            <div className="text-sm font-bold text-nadph dark:text-nadph-dark">{txt.netProductsValue}</div>
          </div>
        </div>
      </div>

      <p className="text-[0.72rem] italic mt-3 text-parchment-soft dark:text-chalkboard-soft">{txt.footnote}</p>
    </div>
  );
}
