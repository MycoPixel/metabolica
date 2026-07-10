import type { Lang } from "../store/useAppStore";

// One-page, whole-pathway overview shown before step 1 of glycogenolysis:
// the enzymes involved, and the liver-vs-muscle fork at the end that
// determines whether the released glucose reaches the bloodstream at all.

interface StepRow {
  n: number;
  enzyme: string;
  from: string;
  to: string;
  irreversible: boolean;
}

const STEPS: Record<Lang, StepRow[]> = {
  en: [
    { n: 1, enzyme: "Glycogen phosphorylase", from: "Glycogen(n) + Pi", to: "Glycogen(n−1) + Glucose-1-P", irreversible: true },
    { n: 2, enzyme: "Debranching enzyme", from: "Glycogen (at branch)", to: "Glycogen (debranched) + Glucose", irreversible: false },
    { n: 3, enzyme: "Phosphoglucomutase", from: "Glucose-1-P", to: "Glucose-6-P", irreversible: false },
  ],
  es: [
    { n: 1, enzyme: "Glucógeno fosforilasa", from: "Glucógeno(n) + Pi", to: "Glucógeno(n−1) + Glucosa-1-P", irreversible: true },
    { n: 2, enzyme: "Enzima desramificante", from: "Glucógeno (en ramificación)", to: "Glucógeno (desramificado) + Glucosa", irreversible: false },
    { n: 3, enzyme: "Fosfoglucomutasa", from: "Glucosa-1-P", to: "Glucosa-6-P", irreversible: false },
  ],
};

const TXT: Record<Lang, Record<string, string>> = {
  en: {
    heading: "Three enzymes, no ATP spent",
    note: "Phosphorolysis (not hydrolysis) means the released glucose is already phosphorylated for free",
    irreversibleTag: "Rate-limiting",
    yieldHeading: "Yield, per glucose released",
    yieldPhosphorylase: "Via phosphorylase (~90%)",
    yieldPhosphorylaseValue: "Glucose-1-P → Glucose-6-P",
    yieldDebranching: "Via debranching (~10%)",
    yieldDebranchingValue: "Free glucose (unphosphorylated)",
    forkHeading: "Then it depends on the tissue",
    forkLiver: "Liver",
    forkLiverValue: "Has glucose-6-phosphatase — releases free glucose into blood",
    forkMuscle: "Muscle",
    forkMuscleValue: "Lacks glucose-6-phosphatase — glucose-6-P stays in, feeds glycolysis",
    footnote: "Glycogen phosphorylase is the pathway's rate-limiting, hormonally regulated step — activated by glucagon and epinephrine, and in muscle also by AMP and Ca²⁺ during contraction. It's the mirror image of glycogen synthase's regulation, so the two are never both fully active at once.",
  },
  es: {
    heading: "Tres enzimas, sin gasto de ATP",
    note: "La fosforólisis (no la hidrólisis) hace que la glucosa liberada ya salga fosforilada, sin costo",
    irreversibleTag: "Limitante",
    yieldHeading: "Rendimiento, por glucosa liberada",
    yieldPhosphorylase: "Vía fosforilasa (~90%)",
    yieldPhosphorylaseValue: "Glucosa-1-P → Glucosa-6-P",
    yieldDebranching: "Vía desramificante (~10%)",
    yieldDebranchingValue: "Glucosa libre (sin fosforilar)",
    forkHeading: "Luego depende del tejido",
    forkLiver: "Hígado",
    forkLiverValue: "Tiene glucosa-6-fosfatasa — libera glucosa libre a la sangre",
    forkMuscle: "Músculo",
    forkMuscleValue: "Carece de glucosa-6-fosfatasa — la glucosa-6-P se queda dentro, alimenta la glucólisis",
    footnote: "La glucógeno fosforilasa es el paso limitante y regulado hormonalmente de la vía — se activa por el glucagón y la epinefrina, y en el músculo también por el AMP y el Ca²⁺ durante la contracción. Es la imagen especular de la regulación de la glucógeno sintasa, así que ambas nunca están totalmente activas al mismo tiempo.",
  },
};

function IrreversibleTag({ text }: { text: string }) {
  return (
    <span className="text-[0.62rem] uppercase tracking-wider font-mono font-bold px-1.5 py-0.5 rounded border border-fadh2 dark:border-fadh2-dark text-fadh2 dark:text-fadh2-dark">
      {text}
    </span>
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
          {row.irreversible && <IrreversibleTag text={irreversibleTag} />}
        </div>
        <div className="text-xs mt-0.5 text-parchment-soft dark:text-chalkboard-soft truncate">
          {row.from} → {row.to}
        </div>
      </div>
    </div>
  );
}

export default function GlycogenolysisOverview({ lang }: { lang: Lang }) {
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
            <StepRowView key={row.n} row={row} irreversibleTag={txt.irreversibleTag} />
          ))}
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-parchment-border dark:border-chalkboard-border">
        <div className="text-[0.68rem] uppercase tracking-wider font-mono mb-3 text-parchment-soft dark:text-chalkboard-soft">
          {txt.yieldHeading}
        </div>
        <div className="grid grid-cols-1 gap-2">
          <div className="px-3 py-2 rounded-xl bg-parchment-alt dark:bg-chalkboard-alt">
            <div className="text-[0.65rem] text-parchment-soft dark:text-chalkboard-soft">{txt.yieldPhosphorylase}</div>
            <div className="text-sm font-semibold text-parchment-ink dark:text-chalkboard-ink">{txt.yieldPhosphorylaseValue}</div>
          </div>
          <div className="px-3 py-2 rounded-xl bg-parchment-alt dark:bg-chalkboard-alt">
            <div className="text-[0.65rem] text-parchment-soft dark:text-chalkboard-soft">{txt.yieldDebranching}</div>
            <div className="text-sm font-semibold text-parchment-ink dark:text-chalkboard-ink">{txt.yieldDebranchingValue}</div>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-parchment-border dark:border-chalkboard-border">
        <div className="text-[0.68rem] uppercase tracking-wider font-mono mb-3 text-parchment-soft dark:text-chalkboard-soft">
          {txt.forkHeading}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="px-3 py-3 rounded-xl border-2 border-substrate dark:border-substrate-dark">
            <div className="text-[0.65rem] font-bold text-substrate dark:text-substrate-dark">{txt.forkLiver}</div>
            <div className="text-xs mt-0.5 text-parchment-ink dark:text-chalkboard-ink">{txt.forkLiverValue}</div>
          </div>
          <div className="px-3 py-3 rounded-xl border-2 border-parchment-border dark:border-chalkboard-border">
            <div className="text-[0.65rem] font-bold text-parchment-ink dark:text-chalkboard-ink">{txt.forkMuscle}</div>
            <div className="text-xs mt-0.5 text-parchment-ink dark:text-chalkboard-ink">{txt.forkMuscleValue}</div>
          </div>
        </div>
      </div>

      <p className="text-[0.72rem] italic mt-3 text-parchment-soft dark:text-chalkboard-soft">{txt.footnote}</p>
    </div>
  );
}
