import type { Lang } from "../store/useAppStore";
import type { StepFlow } from "../types/pathway";

// "Electron and proton flow" view of one reaction step: the electron carriers in order across a
// membrane band, and how many protons are pumped across, taken up for the chemistry, or flow back.
// Everything is per pair of electrons (one NADH, one succinate). Data lives in the step's `flow`.

const TXT: Record<Lang, Record<string, string>> = {
  en: {
    heading: "Electron and proton flow",
    perPair: "Per pair of electrons",
    electrons: "2 e⁻",
    pumped: "pumped across",
    consumed: "taken up for the chemistry",
    returned: "flow back",
    none: "No protons are pumped in this step.",
    membrane: "Membrane",
    aria: "Electron and proton flow of this step",
  },
  es: {
    heading: "Flujo de electrones y protones",
    perPair: "Por par de electrones",
    electrons: "2 e⁻",
    pumped: "bombeados a través",
    consumed: "captados para la química",
    returned: "regresan",
    none: "En este paso no se bombean protones.",
    membrane: "Membrana",
    aria: "Flujo de electrones y protones de este paso",
  },
};

function Hplus({ n, text }: { n: number; text: string }) {
  return (
    <>
      {n} H
      <tspan dy={-4} fontSize={8}>
        +
      </tspan>
      <tspan dy={4}> {text}</tspan>
    </>
  );
}

export default function FlowPanel({ flow, lang }: { flow: StepFlow; lang: Lang }) {
  const s = TXT[lang];
  const es = lang === "es";
  const carriers = flow.carriers.map((c) => (es ? c.es : c.en));
  const n = carriers.length;
  const pillW = Math.min(112, 460 / Math.max(n, 1) - 12);
  const step = n > 1 ? (460 - pillW) / (n - 1) : 0;
  const maxLen = Math.max(1, ...carriers.map((c) => c.length));
  const pillFont = Math.min(11, (pillW - 10) / (maxLen * 0.62));
  const x0 = 20;
  const pumped = flow.pumped ?? 0;
  const consumed = flow.consumed ?? 0;
  const returned = flow.returned ?? 0;
  const anyProtons = pumped + consumed + returned > 0;

  return (
    <div className="rounded-2xl p-4 mb-4 border bg-parchment-surface border-parchment-border dark:bg-chalkboard-surface dark:border-chalkboard-border" data-testid="flow-panel">
      <div className="text-[0.68rem] uppercase tracking-wider font-mono mb-2 text-parchment-soft dark:text-chalkboard-soft">
        {s.heading} · {s.perPair}
      </div>
      <svg viewBox="0 0 640 250" className="w-full h-auto" role="img" aria-label={s.aria}>
        <defs>
          <marker id="flow-arrow" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={9} markerHeight={9} orient="auto-start-reverse">
            <path d="M2 1L8 5L2 9" fill="none" stroke="context-stroke" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
          </marker>
        </defs>
        {/* compartments and membrane */}
        <rect x={0} y={0} width={640} height={80} rx={8} className="fill-parchment-alt dark:fill-chalkboard-alt" opacity={0.7} />
        <rect x={0} y={170} width={640} height={80} rx={8} className="fill-parchment-alt dark:fill-chalkboard-alt" opacity={0.7} />
        <rect x={0} y={80} width={640} height={90} className="fill-parchment-surface stroke-parchment-border dark:fill-chalkboard-surface dark:stroke-chalkboard-border" strokeWidth={1} strokeDasharray="4 3" />
        <text x={12} y={20} fontSize={12} className="fill-parchment-soft dark:fill-chalkboard-soft font-mono">
          {es ? flow.top_es : flow.top}
        </text>
        <text x={12} y={238} fontSize={12} className="fill-parchment-soft dark:fill-chalkboard-soft font-mono">
          {es ? flow.bottom_es : flow.bottom}
        </text>
        <text x={12} y={96} fontSize={10} className="fill-parchment-soft dark:fill-chalkboard-soft font-mono">
          {s.membrane}
        </text>

        {/* electron carriers */}
        {carriers.map((c, i) => {
          const x = x0 + i * step;
          return (
            <g key={`${c}-${i}`}>
              <rect x={x} y={112} width={pillW} height={30} rx={15} className="fill-parchment-surface stroke-nadh dark:fill-chalkboard-surface dark:stroke-nadh-dark" strokeWidth={1.6} />
              <text x={x + pillW / 2} y={127} textAnchor="middle" dominantBaseline="central" fontSize={pillFont} className="fill-parchment-ink dark:fill-chalkboard-ink font-mono">
                {c}
              </text>
              {i < n - 1 && (
                <line x1={x + pillW + 2} y1={127} x2={x + step - 2} y2={127} className="stroke-nadh dark:stroke-nadh-dark" strokeWidth={1.8} markerEnd="url(#flow-arrow)" />
              )}
            </g>
          );
        })}
        {n > 1 && (
          <text x={x0 + pillW + (step - pillW) / 2} y={104} textAnchor="middle" fontSize={11} className="fill-nadh dark:fill-nadh-dark font-mono">
            {s.electrons}
          </text>
        )}

        {/* proton channel on the right */}
        {pumped > 0 && (
          <g>
            <line x1={575} y1={200} x2={575} y2={36} className="stroke-fadh2 dark:stroke-fadh2-dark" strokeWidth={3} markerEnd="url(#flow-arrow)" />
            <text x={562} y={60} textAnchor="end" fontSize={12} className="fill-fadh2 dark:fill-fadh2-dark font-mono">
              <Hplus n={pumped} text={s.pumped} />
            </text>
          </g>
        )}
        {returned > 0 && (
          <g>
            <line x1={615} y1={36} x2={615} y2={200} className="stroke-atp dark:stroke-atp-dark" strokeWidth={3} markerEnd="url(#flow-arrow)" />
            <text x={602} y={60} textAnchor="end" fontSize={12} className="fill-atp dark:fill-atp-dark font-mono">
              <Hplus n={returned} text={s.returned} />
            </text>
          </g>
        )}
        {consumed > 0 && (
          <g>
            <line x1={530} y1={228} x2={530} y2={150} className="stroke-substrate dark:stroke-substrate-dark" strokeWidth={2} strokeDasharray="5 3" markerEnd="url(#flow-arrow)" />
            <text x={520} y={206} textAnchor="end" fontSize={11} className="fill-substrate dark:fill-substrate-dark font-mono">
              <Hplus n={consumed} text={s.consumed} />
            </text>
          </g>
        )}
        {!anyProtons && (
          <text x={630} y={60} textAnchor="end" fontSize={12} className="fill-parchment-soft dark:fill-chalkboard-soft font-mono">
            {s.none}
          </text>
        )}
      </svg>
      <p className="text-sm mt-2 text-parchment-ink dark:text-chalkboard-ink">{es ? flow.note_es : flow.note}</p>
    </div>
  );
}
