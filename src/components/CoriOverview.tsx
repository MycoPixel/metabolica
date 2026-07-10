import type { Lang } from "../store/useAppStore";

// One-page overview shown before step 1 of the Cori cycle: all eight
// reactions grouped by which organ they happen in, the three bypass
// reactions that mirror gluconeogenesis, and where the ATP/NADH goes —
// including the fact that the NADH spent in muscle and the NADH
// regenerated in liver are separate cellular pools, not a shared currency.

interface StepRow {
  n: number;
  enzyme: string;
  from: string;
  to: string;
  bypass: boolean;
  atp: number;
  nadh: number;
}

const STEPS: Record<Lang, StepRow[]> = {
  en: [
    { n: 1, enzyme: "Lactate dehydrogenase (muscle)", from: "Pyruvate (×2)", to: "Lactate (×2)", bypass: false, atp: 0, nadh: -2 },
    { n: 2, enzyme: "Lactate dehydrogenase (liver)", from: "Lactate (×2)", to: "Pyruvate (×2)", bypass: false, atp: 0, nadh: 2 },
    { n: 3, enzyme: "Pyruvate carboxylase", from: "Pyruvate (×2)", to: "Oxaloacetate (×2)", bypass: true, atp: -2, nadh: 0 },
    { n: 4, enzyme: "PEP carboxykinase (PEPCK)", from: "Oxaloacetate (×2)", to: "PEP (×2)", bypass: true, atp: -2, nadh: 0 },
    { n: 5, enzyme: "Enolase, PGM, PGK, GAPDH, TPI, aldolase (reversed)", from: "PEP (×2)", to: "Fructose-1,6-BP", bypass: false, atp: -2, nadh: -2 },
    { n: 6, enzyme: "Fructose-1,6-bisphosphatase", from: "Fructose-1,6-BP", to: "Fructose-6-P", bypass: true, atp: 0, nadh: 0 },
    { n: 7, enzyme: "Phosphoglucose isomerase (reversed)", from: "Fructose-6-P", to: "Glucose-6-P", bypass: false, atp: 0, nadh: 0 },
    { n: 8, enzyme: "Glucose-6-phosphatase", from: "Glucose-6-P", to: "Glucose", bypass: true, atp: 0, nadh: 0 },
  ],
  es: [
    { n: 1, enzyme: "Lactato deshidrogenasa (músculo)", from: "Piruvato (×2)", to: "Lactato (×2)", bypass: false, atp: 0, nadh: -2 },
    { n: 2, enzyme: "Lactato deshidrogenasa (hígado)", from: "Lactato (×2)", to: "Piruvato (×2)", bypass: false, atp: 0, nadh: 2 },
    { n: 3, enzyme: "Piruvato carboxilasa", from: "Piruvato (×2)", to: "Oxaloacetato (×2)", bypass: true, atp: -2, nadh: 0 },
    { n: 4, enzyme: "PEP carboxiquinasa (PEPCK)", from: "Oxaloacetato (×2)", to: "PEP (×2)", bypass: true, atp: -2, nadh: 0 },
    { n: 5, enzyme: "Enolasa, PGM, PGK, GAPDH, TPI, aldolasa (en reversa)", from: "PEP (×2)", to: "Fructosa-1,6-BP", bypass: false, atp: -2, nadh: -2 },
    { n: 6, enzyme: "Fructosa-1,6-bisfosfatasa", from: "Fructosa-1,6-BP", to: "Fructosa-6-P", bypass: true, atp: 0, nadh: 0 },
    { n: 7, enzyme: "Fosfoglucosa isomerasa (en reversa)", from: "Fructosa-6-P", to: "Glucosa-6-P", bypass: false, atp: 0, nadh: 0 },
    { n: 8, enzyme: "Glucosa-6-fosfatasa", from: "Glucosa-6-P", to: "Glucosa", bypass: true, atp: 0, nadh: 0 },
  ],
};

const TXT: Record<Lang, Record<string, string>> = {
  en: {
    segmentA: "In muscle — step 1",
    segmentANote: "Pyruvate is reduced to lactate to regenerate NAD+, letting glycolysis keep running without oxygen",
    segmentB: "In liver — steps 2–8",
    segmentBNote: "Lactate is oxidized back to pyruvate, then gluconeogenesis rebuilds it into glucose through the same three bypass reactions used elsewhere in this app",
    bypassTag: "Bypass",
    costHeading: "Per glucose regenerated",
    atpSpentLiver: "ATP spent, liver only (steps 3, 4 & 5)",
    nadhNote: "NADH: muscle spends 2 / liver regenerates 2",
    footnote: "The NADH numbers cancel out on paper, but they're not the same molecules — muscle's NADH never leaves the muscle cell, and liver regenerates its own separately. What actually crosses the bloodstream is lactate on the way out and glucose on the way back, closing the loop. The liver foots the entire 6 ATP-equivalent bill so muscle can keep making quick ATP without oxygen.",
  },
  es: {
    segmentA: "En el músculo — paso 1",
    segmentANote: "El piruvato se reduce a lactato para regenerar NAD+, permitiendo que la glucólisis siga funcionando sin oxígeno",
    segmentB: "En el hígado — pasos 2–8",
    segmentBNote: "El lactato se oxida de nuevo a piruvato, y luego la gluconeogénesis lo reconstruye en glucosa mediante las mismas tres reacciones de bypass usadas en otras partes de esta aplicación",
    bypassTag: "Bypass",
    costHeading: "Por glucosa regenerada",
    atpSpentLiver: "ATP gastado, solo en el hígado (pasos 3, 4 y 5)",
    nadhNote: "NADH: el músculo gasta 2 / el hígado regenera 2",
    footnote: "Las cifras de NADH se cancelan en el papel, pero no son las mismas moléculas — el NADH del músculo nunca sale de la célula muscular, y el hígado regenera el suyo por separado. Lo que realmente cruza el torrente sanguíneo es el lactato al salir y la glucosa al regresar, cerrando el ciclo. El hígado paga toda la cuenta de 6 equivalentes de ATP para que el músculo pueda seguir produciendo ATP rápido sin oxígeno.",
  },
};

function EnergyBadge({ atp, nadh }: { atp: number; nadh: number }) {
  if (atp === 0 && nadh === 0) return null;
  return (
    <div className="flex items-center gap-1.5 shrink-0">
      {atp !== 0 && (
        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-atp/10 dark:bg-atp-dark/10 text-atp dark:text-atp-dark">
          {atp} ATP
        </span>
      )}
      {nadh !== 0 && (
        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-nadh/10 dark:bg-nadh-dark/10 text-nadh dark:text-nadh-dark">
          {nadh > 0 ? `+${nadh}` : nadh} NADH
        </span>
      )}
    </div>
  );
}

function StepRowView({ row, bypassTag }: { row: StepRow; bypassTag: string }) {
  return (
    <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-parchment-alt dark:bg-chalkboard-alt">
      <div className="flex items-center justify-center w-6 h-6 rounded-full text-[0.68rem] font-mono font-bold shrink-0 bg-parchment-surface dark:bg-chalkboard-surface text-parchment-soft dark:text-chalkboard-soft border border-parchment-border dark:border-chalkboard-border">
        {row.n}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-semibold text-parchment-ink dark:text-chalkboard-ink">{row.enzyme}</span>
          {row.bypass && (
            <span className="text-[0.62rem] uppercase tracking-wider font-mono font-bold px-1.5 py-0.5 rounded border border-fadh2 dark:border-fadh2-dark text-fadh2 dark:text-fadh2-dark">
              {bypassTag}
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

export default function CoriOverview({ lang }: { lang: Lang }) {
  const rows = STEPS[lang];
  const muscle = rows.slice(0, 1);
  const liver = rows.slice(1, 8);
  const txt = TXT[lang];

  const atpSpentLiver = liver.reduce((s, r) => s + (r.atp < 0 ? -r.atp : 0), 0);

  return (
    <div className="rounded-2xl p-5 mb-4 border bg-parchment-surface border-parchment-border dark:bg-chalkboard-surface dark:border-chalkboard-border">
      {/* Muscle */}
      <div className="mb-2">
        <div className="text-[0.68rem] uppercase tracking-wider font-mono font-bold text-nadh dark:text-nadh-dark">
          {txt.segmentA}
        </div>
        <div className="text-xs mt-0.5 mb-3 text-parchment-soft dark:text-chalkboard-soft">{txt.segmentANote}</div>
        <div className="flex flex-col gap-2">
          {muscle.map((row) => (
            <StepRowView key={row.n} row={row} bypassTag={txt.bypassTag} />
          ))}
        </div>
      </div>

      <div className="my-4 border-t border-dashed border-parchment-border dark:border-chalkboard-border" />

      {/* Liver */}
      <div className="mb-2">
        <div className="text-[0.68rem] uppercase tracking-wider font-mono font-bold text-substrate dark:text-substrate-dark">
          {txt.segmentB}
        </div>
        <div className="text-xs mt-0.5 mb-3 text-parchment-soft dark:text-chalkboard-soft">{txt.segmentBNote}</div>
        <div className="flex flex-col gap-2">
          {liver.map((row) => (
            <StepRowView key={row.n} row={row} bypassTag={txt.bypassTag} />
          ))}
        </div>
      </div>

      {/* Tally */}
      <div className="mt-4 pt-4 border-t border-parchment-border dark:border-chalkboard-border">
        <div className="text-[0.68rem] uppercase tracking-wider font-mono mb-3 text-parchment-soft dark:text-chalkboard-soft">
          {txt.costHeading}
        </div>
        <div className="px-3 py-3 rounded-xl border-2 border-atp dark:border-atp-dark mb-2">
          <div className="text-[0.65rem] text-parchment-soft dark:text-chalkboard-soft">{txt.atpSpentLiver}</div>
          <div className="font-mono text-lg font-bold text-atp dark:text-atp-dark">−{atpSpentLiver} ATP</div>
        </div>
        <div className="px-3 py-2 rounded-xl bg-parchment-alt dark:bg-chalkboard-alt">
          <div className="text-xs text-parchment-soft dark:text-chalkboard-soft">{txt.nadhNote}</div>
        </div>
      </div>

      <p className="text-[0.72rem] italic mt-3 text-parchment-soft dark:text-chalkboard-soft">{txt.footnote}</p>
    </div>
  );
}
