import type { Lang } from "../store/useAppStore";

// One-page, whole-pathway overview shown before step 1 of glycolysis: all
// ten reactions with their enzymes, which three are irreversible/regulated,
// how the pathway splits into an investment phase (steps 1-5, spends ATP)
// and a payoff phase (steps 6-10, produces ATP and NADH), and a net tally.
// Purely descriptive — no molecule structures — so it reads as a single
// reference table rather than another reaction card.

interface StepRow {
  n: number;
  enzyme: string;
  from: string;
  to: string;
  irreversible: boolean;
  atp: number; // net ATP for this step, per glucose (already doubled where the payoff phase acts on both trioses)
  nadh: number;
}

const STEPS: Record<Lang, StepRow[]> = {
  en: [
    { n: 1, enzyme: "Hexokinase", from: "Glucose", to: "Glucose-6-P", irreversible: true, atp: -1, nadh: 0 },
    { n: 2, enzyme: "Phosphoglucose isomerase", from: "Glucose-6-P", to: "Fructose-6-P", irreversible: false, atp: 0, nadh: 0 },
    { n: 3, enzyme: "Phosphofructokinase-1 (PFK-1)", from: "Fructose-6-P", to: "Fructose-1,6-BP", irreversible: true, atp: -1, nadh: 0 },
    { n: 4, enzyme: "Aldolase", from: "Fructose-1,6-BP", to: "DHAP + G3P", irreversible: false, atp: 0, nadh: 0 },
    { n: 5, enzyme: "Triose phosphate isomerase", from: "DHAP", to: "G3P", irreversible: false, atp: 0, nadh: 0 },
    { n: 6, enzyme: "G3P dehydrogenase", from: "G3P (×2)", to: "1,3-BPG (×2)", irreversible: false, atp: 0, nadh: 2 },
    { n: 7, enzyme: "Phosphoglycerate kinase", from: "1,3-BPG (×2)", to: "3-PG (×2)", irreversible: false, atp: 2, nadh: 0 },
    { n: 8, enzyme: "Phosphoglycerate mutase", from: "3-PG", to: "2-PG", irreversible: false, atp: 0, nadh: 0 },
    { n: 9, enzyme: "Enolase", from: "2-PG", to: "PEP", irreversible: false, atp: 0, nadh: 0 },
    { n: 10, enzyme: "Pyruvate kinase", from: "PEP (×2)", to: "Pyruvate (×2)", irreversible: true, atp: 2, nadh: 0 },
  ],
  es: [
    { n: 1, enzyme: "Hexoquinasa", from: "Glucosa", to: "Glucosa-6-P", irreversible: true, atp: -1, nadh: 0 },
    { n: 2, enzyme: "Fosfoglucosa isomerasa", from: "Glucosa-6-P", to: "Fructosa-6-P", irreversible: false, atp: 0, nadh: 0 },
    { n: 3, enzyme: "Fosfofructoquinasa-1 (PFK-1)", from: "Fructosa-6-P", to: "Fructosa-1,6-BP", irreversible: true, atp: -1, nadh: 0 },
    { n: 4, enzyme: "Aldolasa", from: "Fructosa-1,6-BP", to: "DHAP + G3P", irreversible: false, atp: 0, nadh: 0 },
    { n: 5, enzyme: "Triosa fosfato isomerasa", from: "DHAP", to: "G3P", irreversible: false, atp: 0, nadh: 0 },
    { n: 6, enzyme: "G3P deshidrogenasa", from: "G3P (×2)", to: "1,3-BPG (×2)", irreversible: false, atp: 0, nadh: 2 },
    { n: 7, enzyme: "Fosfoglicerato quinasa", from: "1,3-BPG (×2)", to: "3-PG (×2)", irreversible: false, atp: 2, nadh: 0 },
    { n: 8, enzyme: "Fosfoglicerato mutasa", from: "3-PG", to: "2-PG", irreversible: false, atp: 0, nadh: 0 },
    { n: 9, enzyme: "Enolasa", from: "2-PG", to: "PEP", irreversible: false, atp: 0, nadh: 0 },
    { n: 10, enzyme: "Piruvato quinasa", from: "PEP (×2)", to: "Piruvato (×2)", irreversible: true, atp: 2, nadh: 0 },
  ],
};

const TXT: Record<Lang, Record<string, string>> = {
  en: {
    investmentPhase: "Investment phase — steps 1–5",
    investmentNote: "Spends ATP to prime glucose for splitting",
    payoffPhase: "Payoff phase — steps 6–10",
    payoffNote: "Runs twice per glucose (one turn per 3-carbon half); produces ATP and NADH",
    irreversibleTag: "Irreversible",
    netHeading: "Net, per glucose",
    netAtpInvested: "ATP invested (steps 1 & 3)",
    netAtpProduced: "ATP produced (steps 7 & 10)",
    netAtp: "Net ATP",
    netNadh: "Net NADH",
    netPyruvate: "Pyruvate produced",
    footnote: "The three irreversible steps — hexokinase, PFK-1, and pyruvate kinase — are also glycolysis's three regulatory control points.",
  },
  es: {
    investmentPhase: "Fase de inversión — pasos 1–5",
    investmentNote: "Gasta ATP para preparar la glucosa antes de dividirla",
    payoffPhase: "Fase de beneficio — pasos 6–10",
    payoffNote: "Ocurre dos veces por glucosa (una vuelta por cada mitad de 3 carbonos); produce ATP y NADH",
    irreversibleTag: "Irreversible",
    netHeading: "Neto, por glucosa",
    netAtpInvested: "ATP invertido (pasos 1 y 3)",
    netAtpProduced: "ATP producido (pasos 7 y 10)",
    netAtp: "ATP neto",
    netNadh: "NADH neto",
    netPyruvate: "Piruvato producido",
    footnote: "Los tres pasos irreversibles — hexoquinasa, PFK-1 y piruvato quinasa — son también los tres puntos de control regulatorio de la glucólisis.",
  },
};

function EnergyBadge({ atp, nadh }: { atp: number; nadh: number }) {
  if (atp === 0 && nadh === 0) return null;
  return (
    <div className="flex items-center gap-1.5 shrink-0">
      {atp !== 0 && (
        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-atp/10 dark:bg-atp-dark/10 text-atp dark:text-atp-dark">
          {atp > 0 ? `+${atp}` : atp} ATP
        </span>
      )}
      {nadh !== 0 && (
        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-nadh/10 dark:bg-nadh-dark/10 text-nadh dark:text-nadh-dark">
          +{nadh} NADH
        </span>
      )}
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
      <EnergyBadge atp={row.atp} nadh={row.nadh} />
    </div>
  );
}

export default function GlycolysisOverview({ lang }: { lang: Lang }) {
  const rows = STEPS[lang];
  const investment = rows.slice(0, 5);
  const payoff = rows.slice(5, 10);
  const txt = TXT[lang];

  const atpInvested = investment.reduce((s, r) => s + (r.atp < 0 ? -r.atp : 0), 0);
  const atpProduced = payoff.reduce((s, r) => s + (r.atp > 0 ? r.atp : 0), 0);
  const netAtp = atpProduced - atpInvested;
  const netNadh = payoff.reduce((s, r) => s + r.nadh, 0);

  return (
    <div className="rounded-2xl p-5 mb-4 border bg-parchment-surface border-parchment-border dark:bg-chalkboard-surface dark:border-chalkboard-border">
      {/* Investment phase */}
      <div className="mb-2">
        <div className="text-[0.68rem] uppercase tracking-wider font-mono font-bold text-atp dark:text-atp-dark">
          {txt.investmentPhase}
        </div>
        <div className="text-xs mt-0.5 mb-3 text-parchment-soft dark:text-chalkboard-soft">{txt.investmentNote}</div>
        <div className="flex flex-col gap-2">
          {investment.map((row) => (
            <StepRowView key={row.n} row={row} irreversibleTag={txt.irreversibleTag} />
          ))}
        </div>
      </div>

      <div className="my-4 border-t border-dashed border-parchment-border dark:border-chalkboard-border" />

      {/* Payoff phase */}
      <div className="mb-2">
        <div className="text-[0.68rem] uppercase tracking-wider font-mono font-bold text-substrate dark:text-substrate-dark">
          {txt.payoffPhase}
        </div>
        <div className="text-xs mt-0.5 mb-3 text-parchment-soft dark:text-chalkboard-soft">{txt.payoffNote}</div>
        <div className="flex flex-col gap-2">
          {payoff.map((row) => (
            <StepRowView key={row.n} row={row} irreversibleTag={txt.irreversibleTag} />
          ))}
        </div>
      </div>

      {/* Net tally */}
      <div className="mt-4 pt-4 border-t border-parchment-border dark:border-chalkboard-border">
        <div className="text-[0.68rem] uppercase tracking-wider font-mono mb-3 text-parchment-soft dark:text-chalkboard-soft">
          {txt.netHeading}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="px-3 py-2 rounded-xl bg-parchment-alt dark:bg-chalkboard-alt">
            <div className="text-[0.65rem] text-parchment-soft dark:text-chalkboard-soft">{txt.netAtpInvested}</div>
            <div className="font-mono text-sm font-bold text-atp dark:text-atp-dark">−{atpInvested} ATP</div>
          </div>
          <div className="px-3 py-2 rounded-xl bg-parchment-alt dark:bg-chalkboard-alt">
            <div className="text-[0.65rem] text-parchment-soft dark:text-chalkboard-soft">{txt.netAtpProduced}</div>
            <div className="font-mono text-sm font-bold text-atp dark:text-atp-dark">+{atpProduced} ATP</div>
          </div>
          <div className="px-3 py-3 rounded-xl border-2 border-substrate dark:border-substrate-dark">
            <div className="text-[0.65rem] text-parchment-soft dark:text-chalkboard-soft">{txt.netAtp}</div>
            <div className="font-mono text-lg font-bold text-substrate dark:text-substrate-dark">+{netAtp} ATP</div>
          </div>
          <div className="px-3 py-3 rounded-xl border-2 border-nadh dark:border-nadh-dark">
            <div className="text-[0.65rem] text-parchment-soft dark:text-chalkboard-soft">{txt.netNadh}</div>
            <div className="font-mono text-lg font-bold text-nadh dark:text-nadh-dark">+{netNadh} NADH</div>
          </div>
        </div>
      </div>

      <p className="text-[0.72rem] italic mt-3 text-parchment-soft dark:text-chalkboard-soft">{txt.footnote}</p>
    </div>
  );
}
