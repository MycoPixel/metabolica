import type { Molecule } from "../types/pathway";
import type { Lang } from "../store/useAppStore";
import { lMoleculeName } from "../lib/localize";
import MoleculeStructure from "./MoleculeStructure";
import { useAppStore } from "../store/useAppStore";
import { t } from "../lib/i18n";

interface Props {
  molecule: Molecule;
  color: string;
  isDark: boolean;
  lang: Lang;
}

export default function MoleculeCard({ molecule, color, isDark, lang }: Props) {
  const showCarbons = useAppStore((s) => s.showCarbons);
  const presentMode = useAppStore((s) => s.presentMode);
  const name = lMoleculeName(molecule, lang);
  return (
    <div
      className="flex flex-col items-center gap-2 rounded-xl border px-3 py-3"
      style={{ borderColor: `${color}44`, background: `${color}0d` }}
    >
      <div className="relative">
        <MoleculeStructure
          smiles={molecule.smiles}
          isDark={isDark}
          size={presentMode ? 240 : 176}
          ariaLabel={`${t(lang, "structureOf")} ${name}`}
          groupLabel={molecule.groupLabel}
          carbonLabels={showCarbons ? molecule.carbonLabels : undefined}
        />
        {molecule.multiplier && molecule.multiplier > 1 && (
          <span
            className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono font-bold text-white"
            style={{ background: color }}
          >
            ×{molecule.multiplier}
          </span>
        )}
      </div>
      <div className="text-sm font-medium text-center leading-tight max-w-[170px]" style={{ color }}>
        {lMoleculeName(molecule, lang)}
        {typeof molecule.carbons === "number" && (
          <>
            {" "}
            <span className="font-mono text-[0.8em] opacity-70">
              ({molecule.carbons}C{molecule.approximateCarbons ? "*" : ""})
            </span>
          </>
        )}
      </div>
    </div>
  );
}
