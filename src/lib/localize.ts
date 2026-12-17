import type { Lang } from "../store/useAppStore";
import type { Pathway, PathwayStep, Molecule } from "../types/pathway";

export function lPathwayName(p: Pathway, lang: Lang): string {
  return (lang === "es" && p.name_es) || p.name;
}

export function lPathwaySubtitle(p: Pathway, lang: Lang): string {
  return (lang === "es" && p.subtitle_es) || p.subtitle;
}

export function lStepName(s: PathwayStep, lang: Lang): string {
  return (lang === "es" && s.name_es) || s.name;
}

export function lEnzyme(s: PathwayStep, lang: Lang): string {
  return (lang === "es" && s.enzyme_es) || s.enzyme;
}

export function lDescription(s: PathwayStep, lang: Lang): string {
  return (lang === "es" && s.description_es) || s.description;
}

export function lMoleculeName(m: Molecule, lang: Lang): string {
  return (lang === "es" && m.name_es) || m.name;
}

export function lClinical(s: PathwayStep, lang: Lang): string | undefined {
  return (lang === "es" && s.clinical_es) || s.clinical;
}
