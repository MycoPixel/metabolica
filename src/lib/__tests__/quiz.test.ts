import { describe, expect, it } from "vitest";
import { PATHWAYS } from "../../data/pathways";
import { EXTRA_QUIZ } from "../../data/quizExtra";
import { buildEnzymeQuestion, buildExtraQuestions, enzymeKey, type QuizQuestion } from "../quiz";
import { allReviewableKeys, isReviewable, lookupStep } from "../review";
import type { Lang } from "../../store/useAppStore";

const LANGS: Lang[] = ["en", "es"];

function expectWellFormed(q: QuizQuestion, where: string) {
  expect(q.prompt.trim().length, `${where}: empty prompt`).toBeGreaterThan(0);
  expect(q.options.filter((o) => o.correct), `${where}: needs exactly one correct option`).toHaveLength(1);
  const labels = q.options.map((o) => o.label.trim());
  expect(new Set(labels).size, `${where}: duplicate option labels`).toBe(labels.length);
  expect(labels.every(Boolean), `${where}: empty option label`).toBe(true);
  expect(q.options.length, `${where}: too few options`).toBeGreaterThanOrEqual(3);
}

describe("quiz generation", () => {
  it("builds well-formed questions for every reaction step, in both languages", () => {
    let count = 0;
    for (const p of PATHWAYS) {
      for (const s of p.steps ?? []) {
        for (const lang of LANGS) {
          for (const q of buildExtraQuestions(s, p, lang)) {
            expectWellFormed(q, `${p.id}:${s.id} ${lang} ${q.id}`);
            count++;
          }
        }
      }
    }
    expect(count).toBeGreaterThan(200);
  });

  it("never offers a second name for the same enzyme as a wrong answer", () => {
    for (const p of PATHWAYS) {
      for (const s of (p.steps ?? []).filter(isReviewable)) {
        for (const lang of LANGS) {
          const q = buildEnzymeQuestion(s, p, lang);
          expect(q, `${p.id}:${s.id} should have an enzyme question`).not.toBeNull();
          expectWellFormed(q!, `${p.id}:${s.id} ${lang} enzyme`);
          const keys = q!.options.map((o) => enzymeKey(o.label));
          expect(new Set(keys).size, `${p.id}:${s.id} ${lang}: two options name the same enzyme`).toBe(keys.length);
        }
      }
    }
  });

  it("builds no enzyme question for overview or transport steps", () => {
    for (const p of PATHWAYS) {
      for (const s of (p.steps ?? []).filter((x) => !isReviewable(x))) expect(buildEnzymeQuestion(s, p, "en")).toBeNull();
    }
  });

  it("enzymeKey ignores parenthetical aliases, case and spacing", () => {
    expect(enzymeKey("Hexokinase (HK)")).toBe(enzymeKey("hexokinase"));
    expect(enzymeKey("Pyruvate  kinase (PK)")).toBe("pyruvate kinase");
  });

  it("every hand-written integration question is reachable and has three distinct wrong answers", () => {
    for (const q of EXTRA_QUIZ) {
      expect(q.distractors, q.id).toHaveLength(3);
      for (const lang of LANGS) {
        const labels = [q.correct[lang], ...q.distractors.map((d) => d[lang])];
        expect(new Set(labels).size, `${q.id} ${lang}`).toBe(4);
      }
    }
  });

  it("review keys resolve back to a reaction step", () => {
    const keys = allReviewableKeys();
    expect(keys.length).toBeGreaterThan(100);
    for (const k of keys) expect(lookupStep(k), k).not.toBeNull();
    expect(lookupStep("nope:1")).toBeNull();
    expect(lookupStep("glycolysis:abc")).toBeNull();
  });
});
