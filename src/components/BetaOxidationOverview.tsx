import type { Lang } from "../store/useAppStore";

// One-page overview shown before step 1 of beta oxidation: activation plus
// the four-reaction cycle, with a per-round vs. per-palmitate yield table
// (mirroring the TCA overview's per-turn / per-glucose pattern) since this
// cycle also runs multiple times on a single starting molecule.

interface StepRow {
  n: number;
  enzyme: string;
  from: string;
  to: string;
  atp: number;
  nadh: number;
  fadh2: number;
}

const STEPS: Record<Lang, StepRow[]> = {
  en: [
    { n: 1, enzyme: "Fatty acyl-CoA synthetase (thiokinase)", from: "Palmitate", to: "Palmitoyl-CoA", atp: -2, nadh: 0, fadh2: 0 },
    { n: 2, enzyme: "Carnitine palmitoyltransferase I (CPT1)", from: "Palmitoyl-CoA", to: "Palmitoylcarnitine", atp: 0, nadh: 0, fadh2: 0 },
    { n: 3, enzyme: "Carnitine–acylcarnitine translocase", from: "Palmitoylcarnitine (outside)", to: "Palmitoylcarnitine (matrix)", atp: 0, nadh: 0, fadh2: 0 },
    { n: 4, enzyme: "Carnitine palmitoyltransferase II (CPT2)", from: "Palmitoylcarnitine", to: "Palmitoyl-CoA (matrix)", atp: 0, nadh: 0, fadh2: 0 },
    { n: 5, enzyme: "Acyl-CoA dehydrogenase", from: "Acyl-CoA", to: "trans-Δ²-Enoyl-CoA", atp: 0, nadh: 0, fadh2: 1 },
    { n: 6, enzyme: "Enoyl-CoA hydratase", from: "Enoyl-CoA", to: "3-Hydroxyacyl-CoA", atp: 0, nadh: 0, fadh2: 0 },
    { n: 7, enzyme: "3-Hydroxyacyl-CoA dehydrogenase", from: "3-Hydroxyacyl-CoA", to: "3-Ketoacyl-CoA", atp: 0, nadh: 1, fadh2: 0 },
    { n: 8, enzyme: "Thiolase", from: "3-Ketoacyl-CoA", to: "Acetyl-CoA + shorter Acyl-CoA", atp: 0, nadh: 0, fadh2: 0 },
  ],
  es: [
    { n: 1, enzyme: "Acil-CoA sintetasa (tioquinasa)", from: "Palmitato", to: "Palmitoil-CoA", atp: -2, nadh: 0, fadh2: 0 },
    { n: 2, enzyme: "Carnitina palmitoiltransferasa I (CPT1)", from: "Palmitoil-CoA", to: "Palmitoilcarnitina", atp: 0, nadh: 0, fadh2: 0 },
    { n: 3, enzyme: "Carnitina–acilcarnitina translocasa", from: "Palmitoilcarnitina (afuera)", to: "Palmitoilcarnitina (matriz)", atp: 0, nadh: 0, fadh2: 0 },
    { n: 4, enzyme: "Carnitina palmitoiltransferasa II (CPT2)", from: "Palmitoilcarnitina", to: "Palmitoil-CoA (matriz)", atp: 0, nadh: 0, fadh2: 0 },
    { n: 5, enzyme: "Acil-CoA deshidrogenasa", from: "Acil-CoA", to: "trans-Δ²-Enoil-CoA", atp: 0, nadh: 0, fadh2: 1 },
    { n: 6, enzyme: "Enoil-CoA hidratasa", from: "Enoil-CoA", to: "3-Hidroxiacil-CoA", atp: 0, nadh: 0, fadh2: 0 },
    { n: 7, enzyme: "3-Hidroxiacil-CoA deshidrogenasa", from: "3-Hidroxiacil-CoA", to: "3-Cetoacil-CoA", atp: 0, nadh: 1, fadh2: 0 },
    { n: 8, enzyme: "Tiolasa", from: "3-Cetoacil-CoA", to: "Acetil-CoA + Acil-CoA más corto", atp: 0, nadh: 0, fadh2: 0 },
  ],
};

const TXT: Record<Lang, Record<string, string>> = {
  en: {
    segmentA: "Activation and carnitine shuttle, once — steps 1–4",
    segmentANote: "Costs 2 ATP-equivalents to attach CoA; then three steps carry the acyl group across the mitochondrial membranes as acylcarnitine so it can be broken down in the matrix",
    segmentB: "The four-step cycle, repeats seven times for palmitate — steps 5–8",
    segmentBNote: "Each round shortens the chain by two carbons; the shortened acyl-CoA from step 8 re-enters at step 5",
    yieldHeading: "Yield",
    perRound: "Per round",
    perPalmitate: "Palmitate total",
    fadh2Label: "FADH₂",
    nadhLabel: "NADH",
    acetylLabel: "Acetyl-CoA",
    footnote: "Activation happens once, so its −2 ATP isn't multiplied. Acetyl-CoA totals 8, not a clean 7×1 — the seventh round splits a four-carbon acyl-CoA straight into two acetyl-CoA instead of one plus a shortened chain. Every acetyl-CoA produced here still has to go through the TCA cycle and oxidative phosphorylation to cash out its full ATP value.",
  },
  es: {
    segmentA: "Activación y lanzadera de carnitina, una vez — pasos 1–4",
    segmentANote: "Cuesta 2 equivalentes de ATP unir la CoA; luego tres pasos llevan el grupo acilo a través de las membranas mitocondriales como acilcarnitina para que pueda degradarse en la matriz",
    segmentB: "El ciclo de cuatro pasos, se repite siete veces para el palmitato — pasos 5–8",
    segmentBNote: "Cada vuelta acorta la cadena en dos carbonos; el acil-CoA acortado del paso 8 reingresa en el paso 5",
    yieldHeading: "Rendimiento",
    perRound: "Por vuelta",
    perPalmitate: "Total del palmitato",
    fadh2Label: "FADH₂",
    nadhLabel: "NADH",
    acetylLabel: "Acetil-CoA",
    footnote: "La activación ocurre una sola vez, así que sus −2 ATP no se multiplican. El acetil-CoA totaliza 8, no un simple 7×1 — la séptima vuelta divide un acil-CoA de cuatro carbonos directamente en dos acetil-CoA, en lugar de uno más una cadena acortada. Cada acetil-CoA producido aquí todavía debe pasar por el ciclo de Krebs y la fosforilación oxidativa para cobrar todo su valor en ATP.",
  },
};

function EnergyBadge({ atp, nadh, fadh2 }: { atp: number; nadh: number; fadh2: number }) {
  if (atp === 0 && nadh === 0 && fadh2 === 0) return null;
  return (
    <div className="flex items-center gap-1.5 shrink-0">
      {atp !== 0 && (
        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-atp/10 dark:bg-atp-dark/10 text-atp dark:text-atp-dark">
          {atp} ATP
        </span>
      )}
      {nadh !== 0 && (
        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-nadh/10 dark:bg-nadh-dark/10 text-nadh dark:text-nadh-dark">
          +{nadh} NADH
        </span>
      )}
      {fadh2 !== 0 && (
        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-fadh2/10 dark:bg-fadh2-dark/10 text-fadh2 dark:text-fadh2-dark">
          +{fadh2} FADH₂
        </span>
      )}
    </div>
  );
}

function StepRowView({ row }: { row: StepRow }) {
  return (
    <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-parchment-alt dark:bg-chalkboard-alt">
      <div className="flex items-center justify-center w-6 h-6 rounded-full text-[0.68rem] font-mono font-bold shrink-0 bg-parchment-surface dark:bg-chalkboard-surface text-parchment-soft dark:text-chalkboard-soft border border-parchment-border dark:border-chalkboard-border">
        {row.n}
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-semibold text-parchment-ink dark:text-chalkboard-ink">{row.enzyme}</div>
        <div className="text-xs mt-0.5 text-parchment-soft dark:text-chalkboard-soft truncate">
          {row.from} → {row.to}
        </div>
      </div>
      <EnergyBadge atp={row.atp} nadh={row.nadh} fadh2={row.fadh2} />
    </div>
  );
}

export default function BetaOxidationOverview({ lang }: { lang: Lang }) {
  const rows = STEPS[lang];
  const activation = rows.slice(0, 4);
  const cycle = rows.slice(4, 8);
  const txt = TXT[lang];

  const fadh2PerRound = cycle.reduce((s, r) => s + r.fadh2, 0);
  const nadhPerRound = cycle.reduce((s, r) => s + r.nadh, 0);

  const yieldRows = [
    { label: txt.fadh2Label, perRound: fadh2PerRound, total: fadh2PerRound * 7, colorClass: "text-fadh2 dark:text-fadh2-dark" },
    { label: txt.nadhLabel, perRound: nadhPerRound, total: nadhPerRound * 7, colorClass: "text-nadh dark:text-nadh-dark" },
    // The 7th round splits a 4-carbon acyl-CoA directly into two acetyl-CoA
    // (no shortened chain left over), so the total is 8, not a clean ×7.
    { label: txt.acetylLabel, perRound: 1, total: 8, colorClass: "text-substrate dark:text-substrate-dark" },
  ];

  return (
    <div className="rounded-2xl p-5 mb-4 border bg-parchment-surface border-parchment-border dark:bg-chalkboard-surface dark:border-chalkboard-border">
      {/* Activation */}
      <div className="mb-2">
        <div className="text-[0.68rem] uppercase tracking-wider font-mono font-bold text-atp dark:text-atp-dark">
          {txt.segmentA}
        </div>
        <div className="text-xs mt-0.5 mb-3 text-parchment-soft dark:text-chalkboard-soft">{txt.segmentANote}</div>
        <div className="flex flex-col gap-2">
          {activation.map((row) => (
            <StepRowView key={row.n} row={row} />
          ))}
        </div>
      </div>

      <div className="my-4 border-t border-dashed border-parchment-border dark:border-chalkboard-border" />

      {/* Cycle */}
      <div className="mb-2">
        <div className="text-[0.68rem] uppercase tracking-wider font-mono font-bold text-substrate dark:text-substrate-dark">
          {txt.segmentB}
        </div>
        <div className="text-xs mt-0.5 mb-3 text-parchment-soft dark:text-chalkboard-soft">{txt.segmentBNote}</div>
        <div className="flex flex-col gap-2">
          {cycle.map((row) => (
            <StepRowView key={row.n} row={row} />
          ))}
        </div>
      </div>

      {/* Yield tally */}
      <div className="mt-4 pt-4 border-t border-parchment-border dark:border-chalkboard-border">
        <div className="text-[0.68rem] uppercase tracking-wider font-mono mb-3 text-parchment-soft dark:text-chalkboard-soft">
          {txt.yieldHeading}
        </div>
        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-3 gap-2 px-1 text-[0.62rem] uppercase tracking-wider font-mono text-parchment-soft dark:text-chalkboard-soft">
            <span />
            <span className="text-right">{txt.perRound}</span>
            <span className="text-right">{txt.perPalmitate}</span>
          </div>
          {yieldRows.map((row) => (
            <div
              key={row.label}
              className="grid grid-cols-3 gap-2 items-center px-3 py-2 rounded-xl bg-parchment-alt dark:bg-chalkboard-alt"
            >
              <span className="text-sm font-semibold text-parchment-ink dark:text-chalkboard-ink">{row.label}</span>
              <span className={`text-right font-mono text-sm font-bold ${row.colorClass}`}>{row.perRound}</span>
              <span className={`text-right font-mono text-sm font-bold ${row.colorClass}`}>{row.total}</span>
            </div>
          ))}
        </div>
      </div>

      <p className="text-[0.72rem] italic mt-3 text-parchment-soft dark:text-chalkboard-soft">{txt.footnote}</p>
    </div>
  );
}
