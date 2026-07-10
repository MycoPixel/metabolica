import type { Lang } from "../store/useAppStore";

// One-page overview shown before step 1 of lipolysis: all three lipases,
// which two are hormonally regulated, and what comes off the glycerol
// backbone with each cut. No ATP/NADH/FADH2 are spent or made here —
// lipolysis is pure hydrolysis — so the tally is about products, not energy.

interface StepRow {
  n: number;
  enzyme: string;
  from: string;
  to: string;
  regulated: boolean;
}

const STEPS: Record<Lang, StepRow[]> = {
  en: [
    { n: 1, enzyme: "Adipose triglyceride lipase (ATGL)", from: "Triacylglycerol", to: "Diacylglycerol + Fatty acid", regulated: true },
    { n: 2, enzyme: "Hormone-sensitive lipase (HSL)", from: "Diacylglycerol", to: "Monoacylglycerol + Fatty acid", regulated: true },
    { n: 3, enzyme: "Monoacylglycerol lipase (MGL)", from: "Monoacylglycerol", to: "Glycerol + Fatty acid", regulated: false },
  ],
  es: [
    { n: 1, enzyme: "Lipasa de triglicéridos del adiposo (ATGL)", from: "Triacilglicerol", to: "Diacilglicerol + Ácido graso", regulated: true },
    { n: 2, enzyme: "Lipasa sensible a hormonas (HSL)", from: "Diacilglicerol", to: "Monoacilglicerol + Ácido graso", regulated: true },
    { n: 3, enzyme: "Monoacilglicerol lipasa (MGL)", from: "Monoacilglicerol", to: "Glicerol + Ácido graso", regulated: false },
  ],
};

const TXT: Record<Lang, Record<string, string>> = {
  en: {
    heading: "One fat, three cuts",
    note: "Each enzyme removes exactly one fatty acid, working its way down from three esters to none",
    regulatedTag: "Regulated",
    productsHeading: "Per triacylglycerol",
    fattyAcids: "Fatty acids released",
    glycerolLabel: "Glycerol released",
    footnote: "ATGL and HSL are the pathway's control points: glucagon and epinephrine activate them via PKA, insulin shuts them down. MGL just clears the last ester quickly and isn't itself regulated. No ATP, NADH, or FADH₂ changes hands — lipolysis is hydrolysis, not oxidation. The fatty acids head off to beta oxidation; the glycerol heads to the liver for gluconeogenesis.",
  },
  es: {
    heading: "Una grasa, tres cortes",
    note: "Cada enzima elimina exactamente un ácido graso, avanzando de tres ésteres hasta ninguno",
    regulatedTag: "Regulado",
    productsHeading: "Por triacilglicerol",
    fattyAcids: "Ácidos grasos liberados",
    glycerolLabel: "Glicerol liberado",
    footnote: "La ATGL y la HSL son los puntos de control de la vía: el glucagón y la epinefrina las activan mediante la PKA, y la insulina las detiene. La MGL simplemente elimina rápido el último éster y no está regulada en sí misma. No hay cambios de ATP, NADH ni FADH₂ — la lipólisis es hidrólisis, no oxidación. Los ácidos grasos se dirigen a la beta oxidación; el glicerol va al hígado para la gluconeogénesis.",
  },
};

function StepRowView({ row, regulatedTag }: { row: StepRow; regulatedTag: string }) {
  return (
    <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-parchment-alt dark:bg-chalkboard-alt">
      <div className="flex items-center justify-center w-6 h-6 rounded-full text-[0.68rem] font-mono font-bold shrink-0 bg-parchment-surface dark:bg-chalkboard-surface text-parchment-soft dark:text-chalkboard-soft border border-parchment-border dark:border-chalkboard-border">
        {row.n}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-semibold text-parchment-ink dark:text-chalkboard-ink">{row.enzyme}</span>
          {row.regulated && (
            <span className="text-[0.62rem] uppercase tracking-wider font-mono font-bold px-1.5 py-0.5 rounded border border-fadh2 dark:border-fadh2-dark text-fadh2 dark:text-fadh2-dark">
              {regulatedTag}
            </span>
          )}
        </div>
        <div className="text-xs mt-0.5 text-parchment-soft dark:text-chalkboard-soft truncate">
          {row.from} → {row.to}
        </div>
      </div>
    </div>
  );
}

export default function LipolysisOverview({ lang }: { lang: Lang }) {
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
            <StepRowView key={row.n} row={row} regulatedTag={txt.regulatedTag} />
          ))}
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-parchment-border dark:border-chalkboard-border">
        <div className="text-[0.68rem] uppercase tracking-wider font-mono mb-3 text-parchment-soft dark:text-chalkboard-soft">
          {txt.productsHeading}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="px-3 py-3 rounded-xl border-2 border-substrate dark:border-substrate-dark">
            <div className="text-[0.65rem] text-parchment-soft dark:text-chalkboard-soft">{txt.fattyAcids}</div>
            <div className="font-mono text-lg font-bold text-substrate dark:text-substrate-dark">3</div>
          </div>
          <div className="px-3 py-3 rounded-xl border-2 border-substrate dark:border-substrate-dark">
            <div className="text-[0.65rem] text-parchment-soft dark:text-chalkboard-soft">{txt.glycerolLabel}</div>
            <div className="font-mono text-lg font-bold text-substrate dark:text-substrate-dark">1</div>
          </div>
        </div>
      </div>

      <p className="text-[0.72rem] italic mt-3 text-parchment-soft dark:text-chalkboard-soft">{txt.footnote}</p>
    </div>
  );
}
