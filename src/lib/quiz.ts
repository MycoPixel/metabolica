import type { Pathway, PathwayStep } from "../types/pathway";
import type { Lang } from "../store/useAppStore";
import { ALLOSTERIC_FACTS } from "../data/allosteric";
import { EXTRA_QUIZ } from "../data/quizExtra";
import { PATHWAYS } from "../data/pathways";
import { COMPARTMENTS, COMPARTMENT_KEYS } from "./compartments";
import { lEnzyme } from "./localize";

// Builds the extra, degree-level multiple-choice questions shown in quiz mode.
// Most are generated from step metadata (compartment, cofactor, allosteric
// control) so they stay in sync with the data; a few hand-written ones live in
// data/quizExtra.ts (poisons, deficiencies).

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: { label: string; correct: boolean }[];
  explanation?: string;
}

// Fisher–Yates
function shuffle<T>(items: readonly T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function uniqueLabels(correct: string, pool: string[], n: number): string[] {
  const seen = new Set([correct]);
  const out: string[] = [];
  for (const label of shuffle(pool)) {
    if (seen.has(label)) continue;
    seen.add(label);
    out.push(label);
    if (out.length === n) break;
  }
  return out;
}

function build(id: string, prompt: string, correct: string, distractors: string[], explanation?: string): QuizQuestion | null {
  if (distractors.length < 2) return null;
  const options = shuffle([{ label: correct, correct: true }, ...distractors.map((label) => ({ label, correct: false }))]);
  return { id, prompt, options, explanation };
}

export function buildExtraQuestions(step: PathwayStep, pathway: Pathway, lang: Lang): QuizQuestion[] {
  if (step.specialContent) return [];
  const es = lang === "es";
  const enzyme = lEnzyme(step, lang);
  const out: (QuizQuestion | null)[] = [];

  // 1. Compartment
  if (step.compartment) {
    const correct = COMPARTMENTS[step.compartment][lang];
    // Keep distractors plausible: the rarer compartments only appear when they are the answer.
    const RARE = ["er_lumen", "er_membrane", "lipid_droplet", "peroxisome"];
    const pool = COMPARTMENT_KEYS.filter((k) => k !== step.compartment && (RARE.includes(step.compartment!) || !RARE.includes(k))).map(
      (k) => COMPARTMENTS[k][lang]
    );
    out.push(
      build(
        `${pathway.id}:${step.id}:compartment`,
        es ? `¿En qué compartimento celular ocurre este paso (${enzyme})?` : `In which cellular compartment does this step (${enzyme}) take place?`,
        correct,
        uniqueLabels(correct, pool, 3)
      )
    );
  }

  // 2. Cofactor
  const own = step.cofactors ?? [];
  if (own.length > 0) {
    const name = (c: { name: string; name_es: string }) => (es ? c.name_es : c.name);
    const ownLabels = new Set(own.map(name));
    const pool = PATHWAYS.flatMap((p) => p.steps ?? []).flatMap((s) => s.cofactors ?? []).map(name).filter((l) => !ownLabels.has(l));
    const correct = name(own[0]);
    out.push(
      build(
        `${pathway.id}:${step.id}:cofactor`,
        es ? `¿Cuál de estos es un cofactor de ${enzyme}?` : `Which of these is a cofactor of ${enzyme}?`,
        correct,
        uniqueLabels(correct, pool, 3),
        es
          ? `Cofactores de este paso: ${own.map(name).join(", ")}.`
          : `Cofactors of this step: ${own.map(name).join(", ")}.`
      )
    );
  }

  // 3. Allosteric / energy-charge control
  const facts = ALLOSTERIC_FACTS.filter((f) => f.pathwayId === pathway.id && f.stepIds?.includes(step.id));
  if (facts.length > 0) {
    const fact = shuffle(facts)[0];
    const reg = (f: { regulator: string; regulator_es: string }) => (es ? f.regulator_es : f.regulator);
    // A label like "ATP, NADH" must not be offered as a wrong answer when one of its
    // molecules really does act in the asked direction on this enzyme.
    const tokens = (l: string) =>
      l.toLowerCase().replace(/\(.*?\)/g, "").split(/[,;/]/).map((x) => x.trim()).filter(Boolean);
    const sameEffectTokens = new Set(facts.filter((f) => f.effect === fact.effect).flatMap((f) => tokens(reg(f))));
    const sameStepOpposite = facts.filter((f) => f.effect !== fact.effect).map(reg);
    const sameStepSameEffect = new Set(facts.filter((f) => f.effect === fact.effect).map(reg));
    const others = ALLOSTERIC_FACTS.map(reg).filter((l) => !sameStepSameEffect.has(l));
    const correct = reg(fact);
    // Put the opposite-effect regulators of this very enzyme first: they are the real trap.
    const seen = new Set([correct]);
    const distractors: string[] = [];
    for (const l of [...shuffle(sameStepOpposite), ...shuffle(others)]) {
      if (seen.has(l) || sameStepSameEffect.has(l) || tokens(l).some((tk) => sameEffectTokens.has(tk))) continue;
      seen.add(l);
      distractors.push(l);
      if (distractors.length === 3) break;
    }
    const verb = fact.effect === "activates" ? (es ? "activa" : "activates") : es ? "inhibe" : "inhibits";
    out.push(
      build(
        `${pathway.id}:${step.id}:allosteric`,
        es ? `¿Cuál de estos ${verb} a ${es ? fact.enzyme_es : fact.enzyme}?` : `Which of these ${verb} ${fact.enzyme}?`,
        correct,
        distractors,
        es ? fact.mechanism_es : fact.mechanism
      )
    );
  }

  // 4. Hand-written conceptual questions
  for (const q of EXTRA_QUIZ.filter((x) => x.pathwayId === pathway.id && x.stepIds.includes(step.id))) {
    out.push(
      build(q.id, es ? q.question_es : q.question, q.correct[lang], q.distractors.map((d) => d[lang]), es ? q.explanation_es : q.explanation)
    );
  }

  return out.filter((q): q is QuizQuestion => q !== null);
}

// ---------------------------------------------------------------------------------------------------------
// Review-mode question: name the enzyme. Shown only in the spaced-review flow, never in the pathway
// explorer, because there the step title and enzyme chip already give the answer away.
// ---------------------------------------------------------------------------------------------------------

/** Enzyme names compared without parenthetical aliases, so "Hexokinase (HK)" and "Hexokinase" count as one. */
export const enzymeKey = (label: string) => label.toLowerCase().replace(/\(.*?\)/g, "").replace(/\s+/g, " ").trim();

const ecList = (s: PathwayStep): string[] => (s.ec === undefined ? [] : Array.isArray(s.ec) ? s.ec : [s.ec]);

export function buildEnzymeQuestion(step: PathwayStep, pathway: Pathway, lang: Lang): QuizQuestion | null {
  if (step.specialContent || step.transport) return null;
  const es = lang === "es";
  const correct = lEnzyme(step, lang);
  const correctKey = enzymeKey(correct);
  const correctEc = new Set(ecList(step));

  const fromPathway = (p: Pathway) => (p.steps ?? []).filter((s) => !s.specialContent && !s.transport && s !== step);
  // Same-pathway enzymes first (plausible neighbours), then the rest of the app.
  const candidates = [
    ...shuffle(fromPathway(pathway)),
    ...shuffle(PATHWAYS.filter((p) => p.id !== pathway.id).flatMap(fromPathway)),
  ];

  const seen = new Set([correctKey]);
  const distractors: string[] = [];
  for (const c of candidates) {
    const label = lEnzyme(c, lang);
    const key = enzymeKey(label);
    // Skip another name for the same enzyme: same normalised name or a shared EC number.
    if (seen.has(key) || ecList(c).some((e) => correctEc.has(e))) continue;
    seen.add(key);
    distractors.push(label);
    if (distractors.length === 3) break;
  }

  const side = (ms: PathwayStep["substrates"]) => ms.map((m) => (es && m.name_es ? m.name_es : m.name)).join(" + ");
  const flow = `${side(step.substrates)} → ${side(step.products)}`;
  const ec = ecList(step).join(", ");
  return build(
    `${pathway.id}:${step.id}:enzyme`,
    es ? `¿Qué enzima cataliza esta reacción?  ${flow}` : `Which enzyme catalyses this reaction?  ${flow}`,
    correct,
    distractors,
    ec ? `${correct} (EC ${ec}).` : undefined
  );
}
