import type { Lang } from "../store/useAppStore";

// One-page, whole-pathway overview shown before step 1 of gluconeogenesis:
// all eleven reactions with their enzymes, which four enzymes make up the
// three bypass reactions around glycolysis's irreversible steps, and where
// the ATP/NADH cost falls. Unlike glycolysis, gluconeogenesis has no payoff
// side — it's a pure investment, so the tally at the bottom is cost-only.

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
    { n: 1, enzyme: "Pyruvate carboxylase", from: "Pyruvate (×2)", to: "Oxaloacetate (×2)", bypass: true, atp: -2, nadh: 0 },
    { n: 2, enzyme: "Malate dehydrogenase (mitochondrial)", from: "Oxaloacetate (×2)", to: "Malate (×2)", bypass: false, atp: 0, nadh: -2 },
    { n: 3, enzyme: "Malate carrier (matrix → cytosol)", from: "Malate (×2)", to: "Malate (×2)", bypass: false, atp: 0, nadh: 0 },
    { n: 4, enzyme: "Malate dehydrogenase (cytosolic)", from: "Malate (×2)", to: "Oxaloacetate (×2)", bypass: false, atp: 0, nadh: 2 },
    { n: 5, enzyme: "PEP carboxykinase (PEPCK)", from: "Oxaloacetate (×2)", to: "PEP (×2)", bypass: true, atp: -2, nadh: 0 },
    { n: 6, enzyme: "Enolase (reversed)", from: "PEP (×2)", to: "2-PG (×2)", bypass: false, atp: 0, nadh: 0 },
    { n: 7, enzyme: "Phosphoglycerate mutase (reversed)", from: "2-PG (×2)", to: "3-PG (×2)", bypass: false, atp: 0, nadh: 0 },
    { n: 8, enzyme: "Phosphoglycerate kinase (reversed)", from: "3-PG (×2)", to: "1,3-BPG (×2)", bypass: false, atp: -2, nadh: 0 },
    { n: 9, enzyme: "GAPDH (reversed)", from: "1,3-BPG (×2)", to: "G3P (×2)", bypass: false, atp: 0, nadh: -2 },
    { n: 10, enzyme: "Triose phosphate isomerase (reversed)", from: "G3P", to: "DHAP", bypass: false, atp: 0, nadh: 0 },
    { n: 11, enzyme: "Aldolase (condensation)", from: "DHAP + G3P", to: "Fructose-1,6-BP", bypass: false, atp: 0, nadh: 0 },
    { n: 12, enzyme: "Fructose-1,6-bisphosphatase", from: "Fructose-1,6-BP", to: "Fructose-6-P", bypass: true, atp: 0, nadh: 0 },
    { n: 13, enzyme: "Phosphoglucose isomerase (reversed)", from: "Fructose-6-P", to: "Glucose-6-P", bypass: false, atp: 0, nadh: 0 },
    { n: 14, enzyme: "Glucose-6-phosphatase", from: "Glucose-6-P", to: "Glucose", bypass: true, atp: 0, nadh: 0 },
  ],
  es: [
    { n: 1, enzyme: "Piruvato carboxilasa", from: "Piruvato (×2)", to: "Oxaloacetato (×2)", bypass: true, atp: -2, nadh: 0 },
    { n: 2, enzyme: "Malato deshidrogenasa (mitocondrial)", from: "Oxaloacetato (×2)", to: "Malato (×2)", bypass: false, atp: 0, nadh: -2 },
    { n: 3, enzyme: "Transportador de malato (matriz → citosol)", from: "Malato (×2)", to: "Malato (×2)", bypass: false, atp: 0, nadh: 0 },
    { n: 4, enzyme: "Malato deshidrogenasa (citosólica)", from: "Malato (×2)", to: "Oxaloacetato (×2)", bypass: false, atp: 0, nadh: 2 },
    { n: 5, enzyme: "PEP carboxiquinasa (PEPCK)", from: "Oxaloacetato (×2)", to: "PEP (×2)", bypass: true, atp: -2, nadh: 0 },
    { n: 6, enzyme: "Enolasa (en reversa)", from: "PEP (×2)", to: "2-PG (×2)", bypass: false, atp: 0, nadh: 0 },
    { n: 7, enzyme: "Fosfoglicerato mutasa (en reversa)", from: "2-PG (×2)", to: "3-PG (×2)", bypass: false, atp: 0, nadh: 0 },
    { n: 8, enzyme: "Fosfoglicerato quinasa (en reversa)", from: "3-PG (×2)", to: "1,3-BPG (×2)", bypass: false, atp: -2, nadh: 0 },
    { n: 9, enzyme: "GAPDH (en reversa)", from: "1,3-BPG (×2)", to: "G3P (×2)", bypass: false, atp: 0, nadh: -2 },
    { n: 10, enzyme: "Triosa fosfato isomerasa (en reversa)", from: "G3P", to: "DHAP", bypass: false, atp: 0, nadh: 0 },
    { n: 11, enzyme: "Aldolasa (condensación)", from: "DHAP + G3P", to: "Fructosa-1,6-BP", bypass: false, atp: 0, nadh: 0 },
    { n: 12, enzyme: "Fructosa-1,6-bisfosfatasa", from: "Fructosa-1,6-BP", to: "Fructosa-6-P", bypass: true, atp: 0, nadh: 0 },
    { n: 13, enzyme: "Fosfoglucosa isomerasa (en reversa)", from: "Fructosa-6-P", to: "Glucosa-6-P", bypass: false, atp: 0, nadh: 0 },
    { n: 14, enzyme: "Glucosa-6-fosfatasa", from: "Glucosa-6-P", to: "Glucosa", bypass: true, atp: 0, nadh: 0 },
  ],
};

const TXT: Record<Lang, Record<string, string>> = {
  en: {
    segmentA: "Two pyruvates, built up in parallel — steps 1–9",
    segmentANote: "Each pyruvate independently becomes oxaloacetate, leaves the mitochondrion as malate, returns to oxaloacetate and becomes PEP, then runs backward through glycolysis's reversible steps up to glyceraldehyde-3-phosphate",
    segmentB: "One triose flips, the halves merge — steps 10–14",
    segmentBNote: "One G3P isomerizes to DHAP so aldolase can join the pair into a six-carbon sugar; three more steps finish the glucose",
    bypassTag: "Bypass",
    costHeading: "Total cost, per glucose",
    atpSpent: "ATP spent (steps 1, 5 & 8)",
    nadhSpent: "NADH spent, net (step 9; step 4 pays back step 2)",
    footnote: "Four enzymes carry out three bypass reactions — pyruvate carboxylase + PEPCK together bypass pyruvate kinase, fructose-1,6-bisphosphatase bypasses PFK-1, and glucose-6-phosphatase bypasses hexokinase. Unlike glycolysis, there's no payoff side: gluconeogenesis is a pure investment of 6 ATP-equivalents and 2 NADH to keep blood glucose stable.",
  },
  es: {
    segmentA: "Dos piruvatos, construidos en paralelo — pasos 1–9",
    segmentANote: "Cada piruvato se convierte de forma independiente en oxaloacetato, sale de la mitocondria como malato, vuelve a oxaloacetato y pasa a PEP, y recorre en reversa los pasos reversibles de la glucólisis hasta el gliceraldehído-3-fosfato",
    segmentB: "Una triosa cambia, las mitades se unen — pasos 10–14",
    segmentBNote: "Un G3P se isomeriza a DHAP para que la aldolasa pueda unir el par en un azúcar de seis carbonos; tres pasos más completan la glucosa",
    bypassTag: "Bypass",
    costHeading: "Costo total, por glucosa",
    atpSpent: "ATP gastado (pasos 1, 5 y 8)",
    nadhSpent: "NADH gastado, neto (paso 9; el paso 4 compensa el paso 2)",
    footnote: "Cuatro enzimas realizan tres reacciones de bypass — la piruvato carboxilasa y la PEPCK juntas evitan la piruvato quinasa, la fructosa-1,6-bisfosfatasa evita la PFK-1, y la glucosa-6-fosfatasa evita la hexoquinasa. A diferencia de la glucólisis, no hay un lado de beneficio: la gluconeogénesis es una inversión pura de 6 equivalentes de ATP y 2 NADH para mantener estable la glucemia.",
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
          {nadh} NADH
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

export default function GluconeogenesisOverview({ lang }: { lang: Lang }) {
  const rows = STEPS[lang];
  const segmentA = rows.slice(0, 9);
  const segmentB = rows.slice(9, 14);
  const txt = TXT[lang];

  const atpSpent = rows.reduce((s, r) => s + (r.atp < 0 ? -r.atp : 0), 0);
  // Net: NADH used in the matrix (step 2) is repaid in the cytosol (step 4), so only GAPDH is a real cost.
  const nadhSpent = -rows.reduce((s, r) => s + r.nadh, 0);

  return (
    <div className="rounded-2xl p-5 mb-4 border bg-parchment-surface border-parchment-border dark:bg-chalkboard-surface dark:border-chalkboard-border">
      {/* Segment A */}
      <div className="mb-2">
        <div className="text-[0.68rem] uppercase tracking-wider font-mono font-bold text-atp dark:text-atp-dark">
          {txt.segmentA}
        </div>
        <div className="text-xs mt-0.5 mb-3 text-parchment-soft dark:text-chalkboard-soft">{txt.segmentANote}</div>
        <div className="flex flex-col gap-2">
          {segmentA.map((row) => (
            <StepRowView key={row.n} row={row} bypassTag={txt.bypassTag} />
          ))}
        </div>
      </div>

      <div className="my-4 border-t border-dashed border-parchment-border dark:border-chalkboard-border" />

      {/* Segment B */}
      <div className="mb-2">
        <div className="text-[0.68rem] uppercase tracking-wider font-mono font-bold text-substrate dark:text-substrate-dark">
          {txt.segmentB}
        </div>
        <div className="text-xs mt-0.5 mb-3 text-parchment-soft dark:text-chalkboard-soft">{txt.segmentBNote}</div>
        <div className="flex flex-col gap-2">
          {segmentB.map((row) => (
            <StepRowView key={row.n} row={row} bypassTag={txt.bypassTag} />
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
            <div className="font-mono text-lg font-bold text-atp dark:text-atp-dark">−{atpSpent} ATP</div>
          </div>
          <div className="px-3 py-3 rounded-xl border-2 border-nadh dark:border-nadh-dark">
            <div className="text-[0.65rem] text-parchment-soft dark:text-chalkboard-soft">{txt.nadhSpent}</div>
            <div className="font-mono text-lg font-bold text-nadh dark:text-nadh-dark">−{nadhSpent} NADH</div>
          </div>
        </div>
      </div>

      <p className="text-[0.72rem] italic mt-3 text-parchment-soft dark:text-chalkboard-soft">{txt.footnote}</p>
    </div>
  );
}
