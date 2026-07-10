import type { Lang } from "../store/useAppStore";

// Static overview of the electron transport chain: five respiratory
// complexes embedded in the inner mitochondrial membrane, electron flow
// via ubiquinone (Q) and cytochrome c, proton pumping into the
// intermembrane space, oxygen reduction at Complex IV, and ATP synthesis
// at Complex V. Colors reuse the app's existing energy-currency tokens:
// nadh (purple) for electron carriers, fadh2 (amber) for proton movement
// — the amber hue is reused here purely as "the other accent color", not
// as a literal reference to FADH2 — substrate (teal) for O2/H2O, and atp
// (orange) for ADP/ATP.

const TXT: Record<Lang, Record<string, string>> = {
  en: {
    heading: "The chain, end to end",
    a11yTitle: "Electron transport chain overview",
    a11yDesc:
      "Complexes I through V embedded in the inner mitochondrial membrane. Electrons flow from NADH and FADH2 through ubiquinone, Complex III, cytochrome c, and Complex IV to oxygen. Complexes I, III, and IV pump protons into the intermembrane space; those protons flow back through ATP synthase (Complex V) to make ATP.",
    intermembrane: "Intermembrane space",
    matrix: "Matrix",
    legendElectron: "Electron transfer",
    legendFreeIon: "libre",
    caption:
      "Complexes I, III, and IV pump protons across the membrane; that gradient drives ATP synthase (V) in reverse. Complex II feeds ubiquinone but pumps no protons of its own.",
  },
  es: {
    heading: "La cadena, de principio a fin",
    a11yTitle: "Resumen de la cadena de transporte de electrones",
    a11yDesc:
      "Los Complejos I a V están incrustados en la membrana mitocondrial interna. Los electrones fluyen desde el NADH y el FADH2 a través de la ubiquinona, el Complejo III, el citocromo c y el Complejo IV hasta el oxígeno. Los Complejos I, III y IV bombean protones hacia el espacio intermembrana; esos protones regresan a través de la ATP sintasa (Complejo V) para producir ATP.",
    intermembrane: "Espacio intermembrana",
    matrix: "Matriz",
    legendElectron: "Transferencia de electrones",
    legendFreeIon: "libre",
    caption:
      "Los Complejos I, III y IV bombean protones a través de la membrana; ese gradiente impulsa a la ATP sintasa (V) en sentido inverso. El Complejo II alimenta a la ubiquinona pero no bombea ningún protón por sí mismo.",
  },
};

function Box({ x, cx, label }: { x: number; cx: number; label: string }) {
  return (
    <g>
      <rect
        x={x}
        y={170}
        width={96}
        height={100}
        rx={8}
        className="fill-parchment-alt stroke-parchment-border dark:fill-chalkboard-alt dark:stroke-chalkboard-border"
        strokeWidth={1}
      />
      <text
        x={cx}
        y={222}
        textAnchor="middle"
        dominantBaseline="central"
        className="font-display font-bold fill-parchment-ink dark:fill-chalkboard-ink"
        fontSize={20}
      >
        {label}
      </text>
    </g>
  );
}

// Renders "H⁺" with the charge as a proper raised superscript, with
// optional leading/trailing text restored to the normal baseline — dy
// shifts are cumulative across sibling tspans, so surrounding text needs
// its own tspan with a compensating dy.
function HPlus({ fontSize = 11, leading = "", trailing = "" }: { fontSize?: number; leading?: string; trailing?: string }) {
  return (
    <>
      {leading}H
      <tspan dy={-fontSize * 0.35} fontSize={fontSize * 0.72}>
        +
      </tspan>
      <tspan dy={fontSize * 0.35}>{trailing}</tspan>
    </>
  );
}

export default function ElectronTransportDiagram({ lang }: { lang: Lang }) {
  const s = TXT[lang];

  return (
    <div className="rounded-2xl p-5 mb-4 border bg-parchment-surface border-parchment-border dark:bg-chalkboard-surface dark:border-chalkboard-border">
      <div className="text-[0.68rem] uppercase tracking-wider font-mono mb-3 text-parchment-soft dark:text-chalkboard-soft">
        {s.heading}
      </div>
      <svg viewBox="0 0 680 480" className="w-full h-auto" role="img">
        <title>{s.a11yTitle}</title>
        <desc>{s.a11yDesc}</desc>
        <defs>
          <marker
            id="etc-arrow"
            viewBox="0 0 10 10"
            refX={8}
            refY={5}
            markerWidth={9}
            markerHeight={9}
            orient="auto-start-reverse"
          >
            <path
              d="M2 1L8 5L2 9"
              fill="none"
              stroke="context-stroke"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </marker>
        </defs>

        {/* region labels */}
        <text x={48} y={50} className="fill-parchment-ink dark:fill-chalkboard-ink font-semibold" fontSize={14}>
          {s.intermembrane}
        </text>
        <text x={48} y={68} className="fill-parchment-soft dark:fill-chalkboard-soft" fontSize={12}>
          {lang === "es" ? (
            <>
              Alta concentración de <HPlus fontSize={12} />
            </>
          ) : (
            <HPlus fontSize={12} leading="High " trailing=" concentration" />
          )}
        </text>
        <text x={48} y={300} className="fill-parchment-ink dark:fill-chalkboard-ink font-semibold" fontSize={14}>
          {s.matrix}
        </text>

        {/* membrane */}
        <rect x={40} y={170} width={600} height={100} className="fill-parchment-border dark:fill-chalkboard-border" opacity={0.35} />
        <line x1={40} y1={170} x2={640} y2={170} className="stroke-parchment-border dark:stroke-chalkboard-border" strokeWidth={1} />
        <line x1={40} y1={270} x2={640} y2={270} className="stroke-parchment-border dark:stroke-chalkboard-border" strokeWidth={1} />

        {/* decorative H+ accumulation dots — dense in the intermembrane space (high concentration), sparse in the matrix (low concentration) */}
        {[
          [60, 95], [230, 95], [280, 100], [500, 95],
          [340, 50], [400, 60], [550, 55], [600, 80], [120, 110],
          [350, 95], [250, 60], [470, 50], [580, 105], [90, 100],
        ].map(([x, y]) => (
          <circle key={`im-${x}-${y}`} cx={x} cy={y} r={3} className="fill-fadh2 dark:fill-fadh2-dark" opacity={0.6} />
        ))}
        {[[170, 360], [300, 350], [360, 380], [518, 360]].map(([x, y]) => (
          <circle key={`mx-${x}-${y}`} cx={x} cy={y} r={3} className="fill-fadh2 dark:fill-fadh2-dark" opacity={0.35} />
        ))}

        {/* complexes */}
        <Box x={60} cx={108} label="I" />
        <Box x={176} cx={224} label="II" />
        <Box x={292} cx={340} label="III" />
        <Box x={408} cx={456} label="IV" />
        <Box x={524} cx={572} label="V" />

        {/* electron path: I → Q, II → Q, Q → III, III → cyt c, cyt c → IV */}
        <g className="stroke-nadh dark:stroke-nadh-dark" strokeWidth={2.2} strokeLinecap="round" fill="none">
          <line x1={136} y1={170} x2={166} y2={125} markerEnd="url(#etc-arrow)" />
          <line x1={200} y1={170} x2={166} y2={125} markerEnd="url(#etc-arrow)" />
          <line x1={166} y1={125} x2={308} y2={170} markerEnd="url(#etc-arrow)" />
          <line x1={372} y1={170} x2={430} y2={125} markerEnd="url(#etc-arrow)" />
          <line x1={430} y1={125} x2={424} y2={170} markerEnd="url(#etc-arrow)" />
        </g>

        {/* Q and cytochrome c carrier markers */}
        <g className="fill-parchment-surface dark:fill-chalkboard-surface stroke-nadh dark:stroke-nadh-dark" strokeWidth={1.2}>
          <circle cx={166} cy={125} r={16} />
          <circle cx={430} cy={125} r={20} />
        </g>
        <text x={166} y={126} textAnchor="middle" dominantBaseline="central" className="fill-nadh dark:fill-nadh-dark font-semibold" fontSize={12}>
          Q
        </text>
        <text x={430} y={126} textAnchor="middle" dominantBaseline="central" className="fill-nadh dark:fill-nadh-dark font-semibold" fontSize={11}>
          cyt c
        </text>

        {/* proton pumping: I, III, IV up; V down through the complex */}
        <g className="stroke-fadh2 dark:stroke-fadh2-dark" strokeWidth={2.4} strokeLinecap="round">
          <line x1={80} y1={170} x2={80} y2={140} markerEnd="url(#etc-arrow)" />
          <line x1={340} y1={170} x2={340} y2={140} markerEnd="url(#etc-arrow)" />
          <line x1={480} y1={170} x2={480} y2={140} markerEnd="url(#etc-arrow)" />
          <line x1={572} y1={140} x2={572} y2={170} markerEnd="url(#etc-arrow)" />
          <line x1={572} y1={270} x2={572} y2={300} markerEnd="url(#etc-arrow)" />
        </g>
        <text x={90} y={150} className="fill-fadh2 dark:fill-fadh2-dark" fontSize={11}>
          <HPlus fontSize={11} />
        </text>
        <text x={558} y={152} textAnchor="end" className="fill-fadh2 dark:fill-fadh2-dark" fontSize={11}>
          <HPlus fontSize={11} trailing={lang === "es" ? "" : " flow"} />
        </text>

        {/* substrates: NADH / FADH2 in */}
        <g className="stroke-nadh dark:stroke-nadh-dark" strokeWidth={2} strokeLinecap="round">
          <line x1={100} y1={315} x2={100} y2={272} markerEnd="url(#etc-arrow)" />
          <line x1={224} y1={315} x2={224} y2={272} markerEnd="url(#etc-arrow)" />
        </g>
        <text x={100} y={330} textAnchor="middle" className="fill-parchment-soft dark:fill-chalkboard-soft" fontSize={11}>
          NADH
        </text>
        <text x={224} y={330} textAnchor="middle" className="fill-parchment-soft dark:fill-chalkboard-soft" fontSize={11}>
          FADH₂
        </text>

        {/* O2 in / H2O out */}
        <g className="stroke-substrate dark:stroke-substrate-dark" strokeWidth={2} strokeLinecap="round">
          <line x1={432} y1={315} x2={432} y2={272} markerEnd="url(#etc-arrow)" />
          <line x1={480} y1={272} x2={480} y2={315} markerEnd="url(#etc-arrow)" />
        </g>
        <text x={432} y={330} textAnchor="middle" className="fill-parchment-soft dark:fill-chalkboard-soft" fontSize={11}>
          O₂
        </text>
        <text x={480} y={330} textAnchor="middle" className="fill-parchment-soft dark:fill-chalkboard-soft" fontSize={11}>
          2 H₂O
        </text>

        {/* ADP+Pi in / ATP out */}
        <g className="stroke-atp dark:stroke-atp-dark" strokeWidth={2} strokeLinecap="round">
          <line x1={540} y1={315} x2={540} y2={272} markerEnd="url(#etc-arrow)" />
          <line x1={604} y1={272} x2={604} y2={315} markerEnd="url(#etc-arrow)" />
        </g>
        <text x={540} y={330} textAnchor="middle" className="fill-parchment-soft dark:fill-chalkboard-soft" fontSize={11}>
          ADP+Pi
        </text>
        <text x={604} y={330} textAnchor="middle" className="fill-parchment-soft dark:fill-chalkboard-soft" fontSize={11}>
          ATP
        </text>

        {/* legend */}
        <line x1={60} y1={440} x2={90} y2={440} className="stroke-nadh dark:stroke-nadh-dark" strokeWidth={2} />
        <text x={98} y={444} className="fill-parchment-soft dark:fill-chalkboard-soft" fontSize={11}>
          {s.legendElectron}
        </text>
        <line x1={260} y1={440} x2={290} y2={440} className="stroke-fadh2 dark:stroke-fadh2-dark" strokeWidth={2} />
        <text x={298} y={444} className="fill-parchment-soft dark:fill-chalkboard-soft" fontSize={11}>
          {lang === "es" ? (
            <>
              Movimiento de protones (<HPlus fontSize={11} trailing=")" />
            </>
          ) : (
            <>
              Proton (<HPlus fontSize={11} trailing=") movement" />
            </>
          )}
        </text>
        <circle cx={475} cy={440} r={4} className="fill-fadh2 dark:fill-fadh2-dark" opacity={0.7} />
        <text x={487} y={444} className="fill-parchment-soft dark:fill-chalkboard-soft" fontSize={11}>
          {lang === "es" ? (
            <>
              <HPlus fontSize={11} /> {s.legendFreeIon}
            </>
          ) : (
            <HPlus fontSize={11} leading="Free " trailing=" ion" />
          )}
        </text>
      </svg>
      <p className="text-[0.72rem] italic mt-2 text-parchment-soft dark:text-chalkboard-soft">{s.caption}</p>
    </div>
  );
}
