import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, ExternalLink, RotateCcw } from "lucide-react";
import { useAppStore } from "../store/useAppStore";
import { useProgressStore } from "../store/useProgressStore";
import { buildSession, dueKeys, MASTERED_BOX, parseKey } from "../lib/progress";
import { allReviewableKeys, lookupStep } from "../lib/review";
import { buildEnzymeQuestion, buildExtraQuestions, type QuizQuestion } from "../lib/quiz";
import { t, tf } from "../lib/i18n";
import { lPathwayName, lStepName } from "../lib/localize";
import ExtraQuiz from "./ExtraQuiz";
import { useActiveList, useListsStore } from "../store/useListsStore";

interface Card {
  key: string;
  title: string;
  questions: QuizQuestion[];
  open: () => void;
}

export default function ReviewScreen() {
  const lang = useAppStore((s) => s.lang);
  const openPathwayAtStep = useAppStore((s) => s.openPathwayAtStep);
  const records = useProgressStore((s) => s.records);
  const answer = useProgressStore((s) => s.answer);
  const endSitting = useProgressStore((s) => s.endSitting);
  const reset = useProgressStore((s) => s.reset);

  const list = useActiveList();
  const selectList = useListsStore((s) => s.select);
  const all = useMemo(() => allReviewableKeys(list?.pathways), [list]);
  const [deck, setDeck] = useState<string[] | null>(null);
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<Record<string, boolean>>({});

  const stats = useMemo(() => {
    const now = Date.now();
    const valid = new Set(all);
    return {
      due: dueKeys(records, now).filter((k) => valid.has(k)).length,
      fresh: all.filter((k) => !records[k]).length,
      mastered: all.filter((k) => (records[k]?.box ?? 0) >= MASTERED_BOX).length,
    };
  }, [records, all]);

  // Built when a session starts (and rebuilt in the other language if the student switches it).
  const cards: Card[] = useMemo(() => {
    if (!deck) return [];
    return deck.flatMap((key): Card[] => {
      const found = lookupStep(key);
      if (!found) return [];
      const { pathway, step } = found;
      const enzymeQ = buildEnzymeQuestion(step, pathway, lang);
      const questions = [...(enzymeQ ? [enzymeQ] : []), ...buildExtraQuestions(step, pathway, lang)];
      if (questions.length === 0) return [];
      const index = (pathway.steps ?? []).findIndex((s) => s.id === step.id);
      return [
        {
          key,
          title: `${lPathwayName(pathway, lang)} · ${lStepName(step, lang)}`,
          questions,
          open: () => openPathwayAtStep(pathway.id, index),
        },
      ];
    });
  }, [deck, lang, openPathwayAtStep]);

  useEffect(() => {
    endSitting();
  }, [index, deck, endSitting]);

  const start = () => {
    setDeck(buildSession(useProgressStore.getState().records, all, Date.now()));
    setIndex(0);
    setResults({});
  };

  const card = deck ? cards[index] : undefined;
  const finished = deck !== null && index >= cards.length;
  const correctCards = Object.values(results).filter(Boolean).length;

  return (
    <div className="px-4 sm:px-8 py-8 max-w-2xl mx-auto">
      <h1 className="font-display text-2xl mb-1 text-parchment-ink dark:text-chalkboard-ink">{t(lang, "reviewTitle")}</h1>
      <p className="text-sm mb-6 text-parchment-soft dark:text-chalkboard-soft">{t(lang, "reviewSubtitle")}</p>

      {deck === null && (
        <>
          {list && (
            <p className="text-sm mb-3 text-parchment-ink dark:text-chalkboard-ink">
              {tf(lang, "reviewOnlyList", { name: list.name })}{" "}
              <button type="button" onClick={() => selectList(null)} className="underline text-parchment-soft dark:text-chalkboard-soft">
                {t(lang, "reviewAllInstead")}
              </button>
            </p>
          )}
          <dl className="grid grid-cols-3 gap-3 mb-6">
            {(
              [
                ["reviewDue", stats.due],
                ["reviewNew", stats.fresh],
                ["reviewMastered", stats.mastered],
              ] as const
            ).map(([k, n]) => (
              <div key={k} className="rounded-xl p-3 text-center bg-parchment-alt dark:bg-chalkboard-alt">
                <dd className="font-display text-2xl text-parchment-ink dark:text-chalkboard-ink">{n}</dd>
                <dt className="text-xs text-parchment-soft dark:text-chalkboard-soft">{t(lang, k)}</dt>
              </div>
            ))}
          </dl>
          <button
            onClick={start}
            className="px-4 py-2 rounded-full text-sm font-semibold text-white bg-substrate dark:bg-substrate-dark dark:text-chalkboard-bg"
          >
            {t(lang, "reviewStart")}
          </button>
          <p className="mt-6 text-xs leading-relaxed text-parchment-soft dark:text-chalkboard-soft">{t(lang, "reviewHow")}</p>
          <p className="mt-2 text-xs text-parchment-soft dark:text-chalkboard-soft">{t(lang, "reviewStorageNote")}</p>
          {Object.keys(records).length > 0 && (
            <button
              onClick={() => window.confirm(t(lang, "reviewResetConfirm")) && reset()}
              className="mt-4 inline-flex items-center gap-1 text-xs underline text-parchment-soft dark:text-chalkboard-soft"
            >
              <RotateCcw size={12} /> {t(lang, "reviewReset")}
            </button>
          )}
        </>
      )}

      {card && (
        <section aria-live="polite">
          <div className="text-xs font-mono mb-1 text-parchment-soft dark:text-chalkboard-soft">
            {tf(lang, "reviewCardOf", { n: index + 1, total: cards.length })}
          </div>
          <div className="text-sm font-bold mb-3 text-parchment-ink dark:text-chalkboard-ink">{card.title}</div>
          <ExtraQuiz
            key={`${card.key}:${lang}`}
            questions={card.questions}
            lang={lang}
            onAnswer={(_, ok) => {
              answer(parseKey(card.key)!.pathwayId, parseKey(card.key)!.stepId, ok);
              setResults((r) => ({ ...r, [card.key]: (r[card.key] ?? true) && ok }));
            }}
          >
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => setIndex((i) => i + 1)}
                className="px-4 py-2 rounded-full text-sm font-semibold text-white bg-substrate dark:bg-substrate-dark dark:text-chalkboard-bg"
              >
                {index + 1 < cards.length ? t(lang, "reviewNextCard") : t(lang, "reviewFinish")}
              </button>
              <button onClick={card.open} className="inline-flex items-center gap-1 text-xs underline text-parchment-soft dark:text-chalkboard-soft">
                <ExternalLink size={12} /> {t(lang, "reviewOpenStep")}
              </button>
            </div>
          </ExtraQuiz>
        </section>
      )}

      {finished && (
        <section role="status" className="rounded-xl p-5 bg-parchment-alt dark:bg-chalkboard-alt">
          <div className="flex items-center gap-2 font-display text-lg mb-1 text-parchment-ink dark:text-chalkboard-ink">
            <CheckCircle2 size={18} /> {t(lang, "reviewDoneTitle")}
          </div>
          <p className="text-sm mb-4 text-parchment-soft dark:text-chalkboard-soft">
            {tf(lang, "reviewDoneScore", { n: correctCards, total: cards.length })}
          </p>
          <div className="flex gap-3">
            <button
              onClick={start}
              className="px-4 py-2 rounded-full text-sm font-semibold text-white bg-substrate dark:bg-substrate-dark dark:text-chalkboard-bg"
            >
              {t(lang, "reviewAnother")}
            </button>
            <button onClick={() => setDeck(null)} className="text-xs underline text-parchment-soft dark:text-chalkboard-soft">
              {t(lang, "reviewTitle")}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
