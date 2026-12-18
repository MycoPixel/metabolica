import type { Lang } from "../store/useAppStore";

// One-page overview shown before step 1 of fatty acid synthesis: the
// committed carboxylation step, the loading/condensation/reduction cycle
// (mirroring beta oxidation's structure but forward, and on NADPH instead
// of NADH), and the termination step. This pathway hides the normal
// ATP/NADH/FADH2 tracker (see hideEnergyTracker in fatty-acid-synthesis.json)
// because it runs on NADPH, which that tracker doesn't represent — so
// energy notes here are plain text rather than colored ATP/NADH badges.

interface StepRow {
  n: number;
  enzyme: string;
  from: string;
  to: string;
  committed: boolean;
  note?: string;
}

const STEPS: Record<Lang, StepRow[]> = {
  en: [
    { n: 1, enzyme: "Mitochondrial citrate carrier", from: "Citrate (matrix)", to: "Citrate (cytosol)", committed: false },
    { n: 2, enzyme: "ATP-citrate lyase (ACLY)", from: "Citrate", to: "Acetyl-CoA + Oxaloacetate", committed: false, note: "−1 ATP" },
    { n: 3, enzyme: "Acetyl-CoA carboxylase (ACC)", from: "Acetyl-CoA + HCO₃⁻", to: "Malonyl-CoA", committed: true, note: "−1 ATP" },
    { n: 4, enzyme: "Acetyl-CoA-ACP transacylase", from: "Acetyl-CoA", to: "Acetyl-ACP", committed: false },
    { n: 5, enzyme: "Malonyl-CoA-ACP transacylase", from: "Malonyl-CoA", to: "Malonyl-ACP", committed: false },
    { n: 6, enzyme: "β-Ketoacyl-ACP synthase (KS)", from: "Acetyl-ACP + Malonyl-ACP", to: "Acetoacetyl-ACP + CO₂", committed: false },
    { n: 7, enzyme: "β-Ketoacyl-ACP reductase", from: "Acetoacetyl-ACP", to: "D-3-Hydroxybutyryl-ACP", committed: false, note: "uses NADPH" },
    { n: 8, enzyme: "β-Hydroxyacyl-ACP dehydratase", from: "D-3-Hydroxybutyryl-ACP", to: "Crotonyl-ACP", committed: false },
    { n: 9, enzyme: "Enoyl-ACP reductase", from: "Crotonyl-ACP", to: "Butyryl-ACP", committed: false, note: "uses NADPH" },
    { n: 10, enzyme: "Thioesterase (TE)", from: "Palmitoyl-ACP", to: "Palmitate", committed: false },
  ],
  es: [
    { n: 1, enzyme: "Transportador mitocondrial de citrato", from: "Citrato (matriz)", to: "Citrato (citosol)", committed: false },
    { n: 2, enzyme: "ATP-citrato liasa (ACLY)", from: "Citrato", to: "Acetil-CoA + Oxalacetato", committed: false, note: "−1 ATP" },
    { n: 3, enzyme: "Acetil-CoA carboxilasa (ACC)", from: "Acetil-CoA + HCO₃⁻", to: "Malonil-CoA", committed: true, note: "−1 ATP" },
    { n: 4, enzyme: "Acetil-CoA-ACP transacilasa", from: "Acetil-CoA", to: "Acetil-ACP", committed: false },
    { n: 5, enzyme: "Malonil-CoA-ACP transacilasa", from: "Malonil-CoA", to: "Malonil-ACP", committed: false },
    { n: 6, enzyme: "β-Cetoacil-ACP sintasa (KS)", from: "Acetil-ACP + Malonil-ACP", to: "Acetoacetil-ACP + CO₂", committed: false },
    { n: 7, enzyme: "β-Cetoacil-ACP reductasa", from: "Acetoacetil-ACP", to: "D-3-Hidroxibutiril-ACP", committed: false, note: "usa NADPH" },
    { n: 8, enzyme: "β-Hidroxiacil-ACP deshidratasa", from: "D-3-Hidroxibutiril-ACP", to: "Crotonil-ACP", committed: false },
    { n: 9, enzyme: "Enoil-ACP reductasa", from: "Crotonil-ACP", to: "Butiril-ACP", committed: false, note: "usa NADPH" },
    { n: 10, enzyme: "Tioesterasa (TE)", from: "Palmitoil-ACP", to: "Palmitato", committed: false },
  ],
};

const TXT: Record<Lang, Record<string, string>> = {
  en: {
    segmentA: "Getting acetyl-CoA out and the committed step — steps 1–3",
    segmentANote: "ATP-citrate lyase spends 1 ATP per acetyl-CoA, and ACC spends 1 more per malonyl-CoA; ACC is regulated by citrate/insulin (on) and palmitoyl-CoA/glucagon (off)",
    segmentB: "One elongation round, repeats seven times — steps 4–9",
    segmentBNote: "Load, condense, and reduce twice with NADPH; butyryl-ACP from step 9 goes right back in as the acetyl-ACP for the next round",
    segmentC: "Termination — step 10",
    segmentCNote: "Once the chain hits 16 carbons it's cut free as palmitate",
    committedTag: "Committed",
    costHeading: "Total cost, per palmitate",
    atpSpent: "ATP spent (7 × step 3 + 8 × step 2)",
    nadphSpent: "NADPH spent (7 rounds × 2)",
    footnote: "This pathway runs on NADPH, not NADH — a separate reducing pool built mostly by the pentose phosphate pathway and malic enzyme — which is why the app's usual ATP/NADH/FADH₂ tracker is hidden here rather than showing misleading numbers.",
  },
  es: {
    segmentA: "Sacar el acetil-CoA y paso comprometido — pasos 1–3",
    segmentANote: "La ATP-citrato liasa gasta 1 ATP por acetil-CoA y la ACC gasta 1 más por malonil-CoA; la ACC se regula por citrato/insulina (activan) y palmitoil-CoA/glucagón (inactivan)",
    segmentB: "Una vuelta de elongación, se repite siete veces — pasos 4–9",
    segmentBNote: "Cargar, condensar y reducir dos veces con NADPH; el butiril-ACP del paso 9 regresa directamente como el acetil-ACP de la siguiente vuelta",
    segmentC: "Terminación — paso 10",
    segmentCNote: "Una vez que la cadena alcanza los 16 carbonos, se libera como palmitato",
    committedTag: "Comprometido",
    costHeading: "Costo total, por palmitato",
    atpSpent: "ATP gastado (7 × paso 3 + 8 × paso 2)",
    nadphSpent: "NADPH gastado (7 vueltas × 2)",
    footnote: "Esta vía funciona con NADPH, no con NADH — un depósito reductor separado, construido principalmente por la vía de las pentosas fosfato y la enzima málica — razón por la cual el rastreador habitual de ATP/NADH/FADH₂ de la aplicación está oculto aquí en lugar de mostrar cifras engañosas.",
  },
};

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
      {row.note && (
        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-full shrink-0 bg-fadh2/10 dark:bg-fadh2-dark/10 text-fadh2 dark:text-fadh2-dark">
          {row.note}
        </span>
      )}
    </div>
  );
}

export default function FattyAcidSynthesisOverview({ lang }: { lang: Lang }) {
  const rows = STEPS[lang];
  const committed = rows.slice(0, 3);
  const cycle = rows.slice(3, 9);
  const termination = rows.slice(9, 10);
  const txt = TXT[lang];

  return (
    <div className="rounded-2xl p-5 mb-4 border bg-parchment-surface border-parchment-border dark:bg-chalkboard-surface dark:border-chalkboard-border">
      {/* Committed step */}
      <div className="mb-2">
        <div className="text-[0.68rem] uppercase tracking-wider font-mono font-bold text-atp dark:text-atp-dark">
          {txt.segmentA}
        </div>
        <div className="text-xs mt-0.5 mb-3 text-parchment-soft dark:text-chalkboard-soft">{txt.segmentANote}</div>
        <div className="flex flex-col gap-2">
          {committed.map((row) => (
            <StepRowView key={row.n} row={row} committedTag={txt.committedTag} />
          ))}
        </div>
      </div>

      <div className="my-4 border-t border-dashed border-parchment-border dark:border-chalkboard-border" />

      {/* Elongation cycle */}
      <div className="mb-2">
        <div className="text-[0.68rem] uppercase tracking-wider font-mono font-bold text-substrate dark:text-substrate-dark">
          {txt.segmentB}
        </div>
        <div className="text-xs mt-0.5 mb-3 text-parchment-soft dark:text-chalkboard-soft">{txt.segmentBNote}</div>
        <div className="flex flex-col gap-2">
          {cycle.map((row) => (
            <StepRowView key={row.n} row={row} committedTag={txt.committedTag} />
          ))}
        </div>
      </div>

      <div className="my-4 border-t border-dashed border-parchment-border dark:border-chalkboard-border" />

      {/* Termination */}
      <div className="mb-2">
        <div className="text-[0.68rem] uppercase tracking-wider font-mono font-bold text-substrate dark:text-substrate-dark">
          {txt.segmentC}
        </div>
        <div className="text-xs mt-0.5 mb-3 text-parchment-soft dark:text-chalkboard-soft">{txt.segmentCNote}</div>
        <div className="flex flex-col gap-2">
          {termination.map((row) => (
            <StepRowView key={row.n} row={row} committedTag={txt.committedTag} />
          ))}
        </div>
      </div>

      {/* Cost tally */}
      <div className="mt-4 pt-4 border-t border-parchment-border dark:border-chalkboard-border">
        <div className="text-[0.68rem] uppercase tracking-wider font-mono mb-3 text-parchment-soft dark:text-chalkboard-soft">
          {txt.costHeading}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="px-3 py-3 rounded-xl border-2 border-atp dark:border-atp-dark">
            <div className="text-[0.65rem] text-parchment-soft dark:text-chalkboard-soft">{txt.atpSpent}</div>
            <div className="font-mono text-lg font-bold text-atp dark:text-atp-dark">−15 ATP</div>
          </div>
          <div className="px-3 py-3 rounded-xl border-2 border-fadh2 dark:border-fadh2-dark">
            <div className="text-[0.65rem] text-parchment-soft dark:text-chalkboard-soft">{txt.nadphSpent}</div>
            <div className="font-mono text-lg font-bold text-fadh2 dark:text-fadh2-dark">−14 NADPH</div>
          </div>
        </div>
      </div>

      <p className="text-[0.72rem] italic mt-3 text-parchment-soft dark:text-chalkboard-soft">{txt.footnote}</p>
    </div>
  );
}
