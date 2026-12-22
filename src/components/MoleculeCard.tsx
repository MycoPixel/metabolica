import type { Molecule } from "../types/pathway";
import type { Lang } from "../store/useAppStore";
import { lMoleculeName } from "../lib/localize";
import MoleculeStructure from "./MoleculeStructure";
import MoleculeZoom from "./MoleculeZoom";
import { useState } from "react";
import { useAppStore } from "../store/useAppStore";
import { t } from "../lib/i18n";

interface Props {
  molecule: Molecule;
  color: string;
  isDark: boolean;
  lang: Lang;
  /** Drawing size chosen by the one-line reaction row; the default size otherwise. */
  size?: number;
}

export default function MoleculeCard({ molecule, color, isDark, lang, size }: Props) {
  const showCarbons = useAppStore((s) => s.showCarbons);
  const presentMode = useAppStore((s) => s.presentMode);
  const [zoomed, setZoomed] = useState(false);
  const name = lMoleculeName(molecule, lang);
  const boxSize = size ?? (presentMode ? 240 : 176);
  // The drawer enlarges a molecule to fill its box, which turns CO₂ or water into giant letters:
  // draw the very small ones smaller, inside a box of the same size.
  const tiny = (molecule.smiles.match(/Cl|Br|[BCNOPSFIbcnops]/g)?.length ?? 0) <= 3;
  const drawingSize = tiny ? Math.round(boxSize * 0.65) : boxSize;
  return (
    <div
      className="flex flex-col items-center gap-2 rounded-xl border px-3 py-3"
      style={{ borderColor: `${color}44`, background: `${color}0d` }}
    >
      <button
        type="button"
        onClick={() => setZoomed(true)}
        aria-label={`${t(lang, "enlarge")}: ${name}`}
        title={t(lang, "enlarge")}
        className="relative flex items-center justify-center rounded-lg cursor-zoom-in"
        style={{ width: boxSize, height: boxSize }}
      >
        <MoleculeStructure
          key={drawingSize}
          smiles={molecule.smiles}
          isDark={isDark}
          size={drawingSize}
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
      </button>
      {zoomed && (
        <MoleculeZoom
          molecule={molecule}
          name={name}
          color={color}
          isDark={isDark}
          lang={lang}
          carbonLabels={showCarbons ? molecule.carbonLabels : undefined}
          tiny={tiny}
          onClose={() => setZoomed(false)}
        />
      )}
      <div
        className="text-sm font-medium text-center leading-tight [overflow-wrap:anywhere]"
        style={{ color, maxWidth: size ?? 170 }}
      >
        {name}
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
