import type { Lang } from "../store/useAppStore";

interface Row {
  label: string;
  detail: string;
  atp: string;
  colorClass: string;
}

const ROWS: Record<Lang, Row[]> = {
  en: [
    {
      label: "Substrate-level ATP",
      detail: "2 from glycolysis + 2 from the TCA cycle (×2 turns per glucose)",
      atp: "4",
      colorClass: "text-atp dark:text-atp-dark",
    },
    {
      label: "From NADH",
      detail: "10 NADH total (2 glycolysis + 2 pyruvate → acetyl-CoA + 6 TCA) × ~2.5 ATP each",
      atp: "~25",
      colorClass: "text-nadh dark:text-nadh-dark",
    },
    {
      label: "From FADH₂",
      detail: "2 FADH₂ from the TCA cycle (×2 turns) × ~1.5 ATP each",
      atp: "~3",
      colorClass: "text-fadh2 dark:text-fadh2-dark",
    },
  ],
  es: [
    {
      label: "ATP a nivel de sustrato",
      detail: "2 de la glucólisis + 2 del ciclo de Krebs (×2 vueltas por glucosa)",
      atp: "4",
      colorClass: "text-atp dark:text-atp-dark",
    },
    {
      label: "Del NADH",
      detail: "10 NADH en total (2 de la glucólisis + 2 de piruvato → acetil-CoA + 6 del ciclo de Krebs) × ~2.5 ATP cada uno",
      atp: "~25",
      colorClass: "text-nadh dark:text-nadh-dark",
    },
    {
      label: "Del FADH₂",
      detail: "2 FADH₂ del ciclo de Krebs (×2 vueltas) × ~1.5 ATP cada uno",
      atp: "~3",
      colorClass: "text-fadh2 dark:text-fadh2-dark",
    },
  ],
};

const HEADING: Record<Lang, string> = {
  en: "Per glucose, all pathways combined",
  es: "Por glucosa, todas las vías combinadas",
};

const TOTAL_LABEL: Record<Lang, string> = {
  en: "≈ Total ATP per glucose",
  es: "≈ ATP total por glucosa",
};

const FOOTNOTE: Record<Lang, string> = {
  en: 'Some textbooks cite ~30 instead of ~32: glycolysis\'s 2 NADH are made in the cytosol, and shuttling their electrons into the mitochondrion costs a bit of efficiency in some tissues. Either way, this is why NADH and FADH₂ can\'t share one flat "ATP per carrier" number.',
  es: 'Algunos libros de texto citan ~30 en lugar de ~32: los 2 NADH de la glucólisis se producen en el citosol, y transportar sus electrones hacia la mitocondria cuesta algo de eficiencia en algunos tejidos. De cualquier forma, por eso el NADH y el FADH₂ no pueden compartir un único número fijo de "ATP por transportador".',
};

export default function ATPYieldSummary({ lang }: { lang: Lang }) {
  return (
    <div className="rounded-2xl p-5 mb-4 border bg-parchment-surface border-parchment-border dark:bg-chalkboard-surface dark:border-chalkboard-border">
      <div className="text-[0.68rem] uppercase tracking-wider font-mono mb-4 text-parchment-soft dark:text-chalkboard-soft">
        {HEADING[lang]}
      </div>

      <div className="flex flex-col gap-3">
        {ROWS[lang].map((row) => (
          <div
            key={row.label}
            className="flex items-center justify-between gap-4 px-4 py-3 rounded-xl bg-parchment-alt dark:bg-chalkboard-alt"
          >
            <div>
              <div className="text-sm font-semibold text-parchment-ink dark:text-chalkboard-ink">{row.label}</div>
              <div className="text-xs mt-0.5 text-parchment-soft dark:text-chalkboard-soft">{row.detail}</div>
            </div>
            <div className={`font-mono text-lg font-bold shrink-0 ${row.colorClass}`}>{row.atp}</div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between gap-4 px-4 py-4 mt-3 rounded-xl border-2 border-substrate dark:border-substrate-dark">
        <div className="text-sm font-bold text-parchment-ink dark:text-chalkboard-ink">{TOTAL_LABEL[lang]}</div>
        <div className="font-mono text-2xl font-bold text-substrate dark:text-substrate-dark">~32</div>
      </div>

      <p className="text-[0.72rem] italic mt-3 text-parchment-soft dark:text-chalkboard-soft">{FOOTNOTE[lang]}</p>
    </div>
  );
}
