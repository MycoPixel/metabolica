/** How the home screen groups the pathways. Every pathway belongs to exactly one group (tested). */
export const CATEGORIES: { id: string; name: string; name_es: string; pathwayIds: string[] }[] = [
  {
    id: "carbohydrates",
    name: "Carbohydrates",
    name_es: "Carbohidratos",
    pathwayIds: ["glycolysis", "gluconeogenesis", "glycogenesis", "glycogenolysis", "ppp", "cori", "polyol-pathway"],
  },
  {
    id: "central",
    name: "Central metabolism and energy",
    name_es: "Metabolismo central y energía",
    pathwayIds: ["pdh", "tca", "etc", "nadh-shuttles", "glyoxylate-cycle"],
  },
  {
    id: "lipids",
    name: "Lipids",
    name_es: "Lípidos",
    pathwayIds: ["lipolysis", "beta-oxidation", "fatty-acid-synthesis", "ketogenesis", "ketolysis", "cholesterol-synthesis"],
  },
  {
    id: "nitrogen",
    name: "Amino acids and nucleotides",
    name_es: "Aminoácidos y nucleótidos",
    pathwayIds: ["amino-acid-catabolism", "urea", "pyrimidine-synthesis", "purine-catabolism"],
  },
];
