import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Molecule } from "../types/pathway";
import type { Lang } from "../store/useAppStore";
import { t } from "../lib/i18n";
import MoleculeStructure from "./MoleculeStructure";

interface Props {
  molecule: Molecule;
  name: string;
  color: string;
  isDark: boolean;
  lang: Lang;
  carbonLabels?: string[];
  /** Very small molecules are drawn smaller so their letters do not become giant. */
  tiny: boolean;
  onClose: () => void;
}

const fit = () => Math.max(240, Math.min(640, window.innerWidth - 72, window.innerHeight - 200));

/** The structure on its own, as large as the screen allows. A native dialog: Esc closes, focus stays inside. */
export default function MoleculeZoom({ molecule, name, color, isDark, lang, carbonLabels, tiny, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [size, setSize] = useState(fit);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    const resize = () => setSize(fit());
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  const drawing = tiny ? Math.round(size * 0.65) : size;

  return (
    <dialog
      ref={ref}
      aria-label={name}
      onClose={onClose}
      // A click on the backdrop reaches the dialog element itself.
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      className="rounded-2xl p-0 border max-w-[calc(100vw-1rem)] backdrop:bg-black/60 bg-parchment-surface border-parchment-border text-parchment-ink dark:bg-chalkboard-surface dark:border-chalkboard-border dark:text-chalkboard-ink"
    >
      <div className="flex flex-col items-center gap-3 p-4">
        <div className="flex w-full items-start justify-between gap-3">
          <div className="text-base font-semibold leading-tight" style={{ color, maxWidth: size - 48 }}>
            {name}
            {typeof molecule.carbons === "number" && (
              <span className="font-mono text-sm opacity-70">
                {" "}
                ({molecule.carbons}C{molecule.approximateCarbons ? "*" : ""})
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            aria-label={t(lang, "close")}
            className="shrink-0 p-1.5 rounded-full bg-parchment-alt dark:bg-chalkboard-alt"
          >
            <X size={18} />
          </button>
        </div>
        <div className="flex items-center justify-center" style={{ width: size, height: size }}>
          <MoleculeStructure
            key={drawing}
            smiles={molecule.smiles}
            isDark={isDark}
            size={drawing}
            ariaLabel={`${t(lang, "structureOf")} ${name}`}
            groupLabel={molecule.groupLabel}
            carbonLabels={carbonLabels}
            forceSvg
          />
        </div>
      </div>
    </dialog>
  );
}
