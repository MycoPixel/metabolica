import type { Lang } from "../store/useAppStore";

// One-page, whole-pathway overview shown before step 1 of the TCA cycle:
// all eight reactions with their enzymes, the three irreversible/regulated
// steps, and the per-turn energy yield — plus what that comes to once the
// cycle has turned twice (one turn per acetyl-CoA, two acetyl-CoA per
// glucose).

interface StepRow {
  n: number;
  enzyme: string;
  from: string;
  to: string;
  irreversible: boolean;
  atp: number;
  nadh: number;
  fadh2: number;
}

const STEPS: Record<Lang, StepRow[]> = {
  en: [
    { n: 1, enzyme: "Citrate synthase", from: "OAA + Acetyl-CoA", to: "Citrate", irreversible: true, atp: 0, nadh: 0, fadh2: 0 },
    { n: 2, enzyme: "Aconitase", from: "Citrate", to: "Isocitrate", irreversible: false, atp: 0, nadh: 0, fadh2: 0 },
    { n: 3, enzyme: "Isocitrate dehydrogenase", from: "Isocitrate", to: "α-Ketoglutarate + CO₂", irreversible: true, atp: 0, nadh: 1, fadh2: 0 },
    { n: 4, enzyme: "α-Ketoglutarate dehydrogenase", from: "α-Ketoglutarate", to: "Succinyl-CoA + CO₂", irreversible: true, atp: 0, nadh: 1, fadh2: 0 },
    { n: 5, enzyme: "Succinyl-CoA synthetase", from: "Succinyl-CoA", to: "Succinate", irreversible: false, atp: 1, nadh: 0, fadh2: 0 },
    { n: 6, enzyme: "Succinate dehydrogenase", from: "Succinate", to: "Fumarate", irreversible: false, atp: 0, nadh: 0, fadh2: 1 },
    { n: 7, enzyme: "Fumarase", from: "Fumarate", to: "Malate", irreversible: false, atp: 0, nadh: 0, fadh2: 0 },
    { n: 8, enzyme: "Malate dehydrogenase", from: "Malate", to: "Oxaloacetate", irreversible: false, atp: 0, nadh: 1, fadh2: 0 },
  ],
  es: [
    { n: 1, enzyme: "Citrato sintasa", from: "OAA + Acetil-CoA", to: "Citrato", irreversible: true, atp: 0, nadh: 0, fadh2: 0 },
    { n: 2, enzyme: "Aconitasa", from: "Citrato", to: "Isocitrato", irreversible: false, atp: 0, nadh: 0, fadh2: 0 },
    { n: 3, enzyme: "Isocitrato deshidrogenasa", from: "Isocitrato", to: "α-Cetoglutarato + CO₂", irreversible: true, atp: 0, nadh: 1, fadh2: 0 },
    { n: 4, enzyme: "α-Cetoglutarato deshidrogenasa", from: "α-Cetoglutarato", to: "Succinil-CoA + CO₂", irreversible: true, atp: 0, nadh: 1, fadh2: 0 },
    { n: 5, enzyme: "Succinil-CoA sintetasa", from: "Succinil-CoA", to: "Succinato", irreversible: false, atp: 1, nadh: 0, fadh2: 0 },
    { n: 6, enzyme: "Succinato deshidrogenasa", from: "Succinato", to: "Fumarato", irreversible: false, atp: 0, nadh: 0, fadh2: 1 },
    { n: 7, enzyme: "Fumarasa", from: "Fumarato", to: "Malato", irreversible: false, atp: 0, nadh: 0, fadh2: 0 },
    { n: 8, enzyme: "Malato deshidrogenasa", from: "Malato", to: "Oxaloacetato", irreversible: false, atp: 0, nadh: 1, fadh2: 0 },
  ],
};

const TXT: Record<Lang, Record<string, string>> = {
  en: {
    heading: "One turn of the cycle — steps 1–8",
    note: "Oxaloacetate is regenerated at the end, ready to accept the next acetyl-CoA",
    irreversibleTag: "Irreversible",
    yieldHeading: "Yield",
    perTurn: "Per turn",
    perGlucose: "Per glucose (×2 turns)",
    nadhLabel: "NADH",
    fadh2Label: "FADH₂",
    atpLabel: "ATP (via GTP)",
    co2Label: "CO₂ released",
    footnote: "Citrate synthase, isocitrate dehydrogenase, and α-ketoglutarate dehydrogenase are the cycle's three irreversible, regulated steps — the TCA equivalents of glycolysis's hexokinase, PFK-1, and pyruvate kinase. The cycle turns once per acetyl-CoA, and one glucose yields two acetyl-CoA, so everything here happens twice per glucose.",
  },
  es: {
    heading: "Una vuelta del ciclo — pasos 1–8",
    note: "El oxaloacetato se regenera al final, listo para aceptar la siguiente acetil-CoA",
    irreversibleTag: "Irreversible",
    yieldHeading: "Rendimiento",
    perTurn: "Por vuelta",
    perGlucose: "Por glucosa (×2 vueltas)",
    nadhLabel: "NADH",
    fadh2Label: "FADH₂",
    atpLabel: "ATP (vía GTP)",
    co2Label: "CO₂ liberado",
    footnote: "La citrato sintasa, la isocitrato deshidrogenasa y la α-cetoglutarato deshidrogenasa son los tres pasos irreversibles y regulados del ciclo — los equivalentes, en el ciclo de Krebs, de la hexoquinasa, la PFK-1 y la piruvato quinasa de la glucólisis. El ciclo da una vuelta por cada acetil-CoA, y una glucosa produce dos acetil-CoA, así que todo esto ocurre dos veces por glucosa.",
  },
};

function EnergyBadge({ atp, nadh, fadh2 }: { atp: number; nadh: number; fadh2: number }) {
  if (atp === 0 && nadh === 0 && fadh2 === 0) return null;
  return (
    <div className="flex items-center gap-1.5 shrink-0">
      {atp !== 0 && (
        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-atp/10 dark:bg-atp-dark/10 text-atp dark:text-atp-dark">
          +{atp} ATP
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
      <EnergyBadge atp={row.atp} nadh={row.nadh} fadh2={row.fadh2} />
    </div>
  );
}

export default function TCAOverview({ lang }: { lang: Lang }) {
  const rows = STEPS[lang];
  const txt = TXT[lang];

  const nadhPerTurn = rows.reduce((s, r) => s + r.nadh, 0);
  const fadh2PerTurn = rows.reduce((s, r) => s + r.fadh2, 0);
  const atpPerTurn = rows.reduce((s, r) => s + r.atp, 0);
  const co2PerTurn = 2;

  const yieldRows = [
    { label: txt.nadhLabel, perTurn: nadhPerTurn, colorClass: "text-nadh dark:text-nadh-dark" },
    { label: txt.fadh2Label, perTurn: fadh2PerTurn, colorClass: "text-fadh2 dark:text-fadh2-dark" },
    { label: txt.atpLabel, perTurn: atpPerTurn, colorClass: "text-atp dark:text-atp-dark" },
    { label: txt.co2Label, perTurn: co2PerTurn, colorClass: "text-parchment-ink dark:text-chalkboard-ink" },
  ];

  return (
    <div className="rounded-2xl p-5 mb-4 border bg-parchment-surface border-parchment-border dark:bg-chalkboard-surface dark:border-chalkboard-border">
      <div className="mb-2">
        <div className="text-[0.68rem] uppercase tracking-wider font-mono font-bold text-substrate dark:text-substrate-dark">
          {txt.heading}
        </div>
        <div className="text-xs mt-0.5 mb-3 text-parchment-soft dark:text-chalkboard-soft">{txt.note}</div>
        <div className="flex flex-col gap-2">
          {rows.map((row) => (
            <StepRowView key={row.n} row={row} irreversibleTag={txt.irreversibleTag} />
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
            <span className="text-right">{txt.perTurn}</span>
            <span className="text-right">{txt.perGlucose}</span>
          </div>
          {yieldRows.map((row) => (
            <div
              key={row.label}
              className="grid grid-cols-3 gap-2 items-center px-3 py-2 rounded-xl bg-parchment-alt dark:bg-chalkboard-alt"
            >
              <span className="text-sm font-semibold text-parchment-ink dark:text-chalkboard-ink">{row.label}</span>
              <span className={`text-right font-mono text-sm font-bold ${row.colorClass}`}>{row.perTurn}</span>
              <span className={`text-right font-mono text-sm font-bold ${row.colorClass}`}>{row.perTurn * 2}</span>
            </div>
          ))}
        </div>
      </div>

      <p className="text-[0.72rem] italic mt-3 text-parchment-soft dark:text-chalkboard-soft">{txt.footnote}</p>
    </div>
  );
}
