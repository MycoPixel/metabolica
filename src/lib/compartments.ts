import type { Compartment } from "../types/pathway";
import type { Lang } from "../store/useAppStore";

export const COMPARTMENTS: Record<Compartment, Record<Lang, string>> = {
  cytosol: { en: "Cytosol", es: "Citosol" },
  matrix: { en: "Mitochondrial matrix", es: "Matriz mitocondrial" },
  inner_membrane: { en: "Inner mitochondrial membrane", es: "Membrana mitocondrial interna" },
  outer_membrane: { en: "Outer mitochondrial membrane", es: "Membrana mitocondrial externa" },
  intermembrane_space: { en: "Intermembrane space", es: "Espacio intermembrana" },
  er_lumen: { en: "ER lumen", es: "Lumen del RE" },
  er_membrane: { en: "ER membrane", es: "Membrana del RE" },
  lipid_droplet: { en: "Lipid droplet surface", es: "Superficie de la gota lipídica" },
  peroxisome: { en: "Peroxisome", es: "Peroxisoma" },
};

export const COMPARTMENT_KEYS = Object.keys(COMPARTMENTS) as Compartment[];
