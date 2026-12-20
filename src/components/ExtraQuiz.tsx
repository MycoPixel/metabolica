import { useState } from "react";
import type { ReactNode } from "react";
import { CheckCircle2, XCircle, GraduationCap } from "lucide-react";
import type { QuizQuestion } from "../lib/quiz";
import type { Lang } from "../store/useAppStore";
import { t } from "../lib/i18n";

// Degree-level questions shown in quiz mode in place of the step's metadata
// (EC, compartment, cofactors, regulation chips), because those would give the
// answers away. `children` is that metadata: it appears once every question has
// been answered, or when the student skips.

export default function ExtraQuiz({
  questions,
  lang,
  children,
  onAnswer,
}: {
  questions: QuizQuestion[];
  lang: Lang;
  children?: ReactNode;
  /** Called once per question, the first time the student picks an option. */
  onAnswer?: (questionId: string, correct: boolean) => void;
}) {
  const [chosen, setChosen] = useState<Record<string, number>>({});
  const [skipped, setSkipped] = useState(false);
  const allAnswered = questions.every((q) => chosen[q.id] !== undefined);

  return (
    <>
      <div className="mb-4 flex flex-col gap-3">
        <div className="flex items-center gap-1.5 text-[0.68rem] uppercase tracking-wider font-mono font-bold text-parchment-soft dark:text-chalkboard-soft">
          <GraduationCap size={13} />
          {t(lang, "quizAdvanced")}
        </div>
        {questions.map((q) => {
          const pick = chosen[q.id];
          const answered = pick !== undefined;
          return (
            <div key={q.id} className="rounded-xl p-3 bg-parchment-alt dark:bg-chalkboard-alt">
              <p className="text-sm font-semibold mb-2 text-parchment-ink dark:text-chalkboard-ink">{q.prompt}</p>
              <div className="flex flex-col gap-1.5">
                {q.options.map((o, i) => {
                  const isPick = pick === i;
                  const show = answered && (o.correct || isPick);
                  return (
                    <button
                      key={o.label}
                      disabled={answered}
                      onClick={() => {
                        setChosen((c) => ({ ...c, [q.id]: i }));
                        onAnswer?.(q.id, o.correct);
                      }}
                      className={`text-left text-xs px-3 py-2 rounded-lg border transition-colors ${
                        show
                          ? o.correct
                            ? "border-green-600 text-green-700 dark:text-green-400 bg-green-600/10"
                            : "border-red-600 text-red-700 dark:text-red-400 bg-red-600/10"
                          : "border-parchment-border dark:border-chalkboard-border text-parchment-ink dark:text-chalkboard-ink bg-parchment-surface dark:bg-chalkboard-surface"
                      }`}
                    >
                      {o.label}
                    </button>
                  );
                })}
              </div>
              {answered && (
                <div className="mt-2 text-xs leading-relaxed text-parchment-soft dark:text-chalkboard-soft">
                  <span className="inline-flex items-center gap-1 font-semibold mr-1.5">
                    {q.options[pick].correct ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
                    {q.options[pick].correct ? t(lang, "correct") : t(lang, "incorrect")}
                  </span>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
        {!allAnswered && !skipped && (
          <button
            onClick={() => setSkipped(true)}
            className="self-start text-xs font-mono font-bold text-parchment-soft dark:text-chalkboard-soft underline"
          >
            {t(lang, "quizSkip")}
          </button>
        )}
      </div>
      {(allAnswered || skipped) && children}
    </>
  );
}
