import type { Lang } from "../store/useAppStore";

// One-page overview shown before step 1 of ketolysis: the three reactions
// from D-β-hydroxybutyrate back to acetyl-CoA, plus the liver-vs-periphery
// contrast that explains why the liver can't use its own ketone bodies.

interface StepRow {
  n: number;
  enzyme: string;
  from: string;
  to: string;
}

const STEPS: Record<Lang, StepRow[]> = {
  en: [
    { n: 1, enzyme: "D-β-Hydroxybutyrate dehydrogenase", from: "D-β-Hydroxybutyrate", to: "Acetoacetate" },
    { n: 2, enzyme: "SCOT (thiophorase)", from: "Acetoacetate + Succinyl-CoA", to: "Acetoacetyl-CoA + Succinate" },
    { n: 3, enzyme: "Thiolase", from: "Acetoacetyl-CoA", to: "2 Acetyl-CoA" },
  ],
  es: [
    { n: 1, enzyme: "D-β-Hidroxibutirato deshidrogenasa", from: "D-β-Hidroxibutirato", to: "Acetoacetato" },
    { n: 2, enzyme: "SCOT (tioforasa)", from: "Acetoacetato + Succinil-CoA", to: "Acetoacetil-CoA + Succinato" },
    { n: 3, enzyme: "Tiolasa", from: "Acetoacetil-CoA", to: "2 Acetil-CoA" },
  ],
};

const TXT: Record<Lang, Record<string, string>> = {
  en: {
    heading: "Three reactions, everywhere except the liver",
    note: "Brain, heart, skeletal muscle, and kidney all run this; liver mitochondria cannot",
    netHeading: "Net, per D-β-hydroxybutyrate consumed",
    netNadh: "NADH produced",
    netNadhValue: "+1",
    netAcetyl: "Acetyl-CoA produced",
    netAcetylValue: "2 — ready for the TCA cycle",
    forkHeading: "Liver vs. everywhere else",
    forkLiver: "Liver",
    forkLiverValue: "No SCOT — makes ketones, can't use them; exports instead",
    forkPeriphery: "Brain, heart, muscle, kidney",
    forkPeripheryValue: "Have SCOT — import and oxidize ketones for fuel",
    footnote: "During prolonged fasting or a ketogenic diet, the brain can shift to covering a large share of its energy needs with ketone bodies — sparing the muscle protein that would otherwise be broken down to fuel gluconeogenesis.",
  },
  es: {
    heading: "Tres reacciones, en todos lados excepto el hígado",
    note: "El cerebro, el corazón, el músculo esquelético y el riñón lo hacen; las mitocondrias hepáticas no pueden",
    netHeading: "Neto, por D-β-hidroxibutirato consumido",
    netNadh: "NADH producido",
    netNadhValue: "+1",
    netAcetyl: "Acetil-CoA producido",
    netAcetylValue: "2 — listo para el ciclo de Krebs",
    forkHeading: "Hígado vs. el resto",
    forkLiver: "Hígado",
    forkLiverValue: "Sin SCOT — fabrica cetonas, no puede usarlas; las exporta",
    forkPeriphery: "Cerebro, corazón, músculo, riñón",
    forkPeripheryValue: "Tienen SCOT — importan y oxidan cetonas como combustible",
    footnote: "Durante el ayuno prolongado o una dieta cetogénica, el cerebro puede llegar a cubrir una gran parte de sus necesidades energéticas con cuerpos cetónicos — ahorrando la proteína muscular que de otro modo se degradaría para alimentar la gluconeogénesis.",
  },
};

function StepRowView({ row }: { row: StepRow }) {
  return (
    <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-parchment-alt dark:bg-chalkboard-alt">
      <div className="flex items-center justify-center w-6 h-6 rounded-full text-[0.68rem] font-mono font-bold shrink-0 bg-parchment-surface dark:bg-chalkboard-surface text-parchment-soft dark:text-chalkboard-soft border border-parchment-border dark:border-chalkboard-border">
        {row.n}
      </div>
      <div className="min-w-0 flex-1">
        <span className="text-sm font-semibold text-parchment-ink dark:text-chalkboard-ink">{row.enzyme}</span>
        <div className="text-xs mt-0.5 text-parchment-soft dark:text-chalkboard-soft truncate">
          {row.from} → {row.to}
        </div>
      </div>
    </div>
  );
}

export default function KetolysisOverview({ lang }: { lang: Lang }) {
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
            <StepRowView key={row.n} row={row} />
          ))}
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-parchment-border dark:border-chalkboard-border">
        <div className="text-[0.68rem] uppercase tracking-wider font-mono mb-3 text-parchment-soft dark:text-chalkboard-soft">
          {txt.netHeading}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="px-3 py-3 rounded-xl border-2 border-nadh dark:border-nadh-dark">
            <div className="text-[0.65rem] text-parchment-soft dark:text-chalkboard-soft">{txt.netNadh}</div>
            <div className="font-mono text-lg font-bold text-nadh dark:text-nadh-dark">{txt.netNadhValue} NADH</div>
          </div>
          <div className="px-3 py-3 rounded-xl border-2 border-substrate dark:border-substrate-dark">
            <div className="text-[0.65rem] text-parchment-soft dark:text-chalkboard-soft">{txt.netAcetyl}</div>
            <div className="text-sm font-bold text-substrate dark:text-substrate-dark">{txt.netAcetylValue}</div>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-parchment-border dark:border-chalkboard-border">
        <div className="text-[0.68rem] uppercase tracking-wider font-mono mb-3 text-parchment-soft dark:text-chalkboard-soft">
          {txt.forkHeading}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="px-3 py-3 rounded-xl border-2 border-parchment-border dark:border-chalkboard-border">
            <div className="text-[0.65rem] font-bold text-parchment-ink dark:text-chalkboard-ink">{txt.forkLiver}</div>
            <div className="text-xs mt-0.5 text-parchment-ink dark:text-chalkboard-ink">{txt.forkLiverValue}</div>
          </div>
          <div className="px-3 py-3 rounded-xl border-2 border-substrate dark:border-substrate-dark">
            <div className="text-[0.65rem] font-bold text-substrate dark:text-substrate-dark">{txt.forkPeriphery}</div>
            <div className="text-xs mt-0.5 text-parchment-ink dark:text-chalkboard-ink">{txt.forkPeripheryValue}</div>
          </div>
        </div>
      </div>

      <p className="text-[0.72rem] italic mt-3 text-parchment-soft dark:text-chalkboard-soft">{txt.footnote}</p>
    </div>
  );
}
