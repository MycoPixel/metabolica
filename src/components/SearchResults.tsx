import type { SearchResult } from "../lib/search";
import { getPathway } from "../data/pathways";
import { useAppStore } from "../store/useAppStore";
import type { Lang } from "../store/useAppStore";
import { t } from "../lib/i18n";
import { lStepName, lEnzyme, lPathwayName } from "../lib/localize";

function ResultRow({ result, lang }: { result: SearchResult; lang: Lang }) {
  const openPathwayAtStep = useAppStore((s) => s.openPathwayAtStep);
  const pathway = getPathway(result.entry.pathwayId);
  if (!pathway || !pathway.steps) return null;
  const step = pathway.steps[result.entry.stepIndex];
  if (!step) return null;

  const displayName = lStepName(step, lang);
  const enzymeName = lEnzyme(step, lang);
  // Only show the matched term separately if it isn't already visible in the localized name/enzyme shown above.
  const alreadyShown = [displayName, enzymeName].some((s) => s.toLowerCase() === result.matchedTerm.toLowerCase());

  return (
    <button
      onClick={() => openPathwayAtStep(pathway.id, result.entry.stepIndex)}
      className="w-full text-left flex items-center gap-3 px-3.5 py-3 rounded-xl bg-parchment-alt dark:bg-chalkboard-alt"
    >
      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: pathway.color }} />
      <div className="min-w-0 flex-1">
        <div className="text-sm font-semibold text-parchment-ink dark:text-chalkboard-ink truncate">
          {displayName}
        </div>
        <div className="text-xs mt-0.5 text-parchment-soft dark:text-chalkboard-soft truncate">
          {lPathwayName(pathway, lang)} · {enzymeName}
        </div>
      </div>
      {!alreadyShown && (
        <span
          className="shrink-0 text-[0.68rem] font-mono px-2 py-1 rounded-full border-parchment-border dark:border-chalkboard-border border text-parchment-soft dark:text-chalkboard-soft"
        >
          {result.matchedTerm}
        </span>
      )}
    </button>
  );
}

export default function SearchResults({ results, lang }: { results: SearchResult[]; lang: Lang }) {
  if (results.length === 0) {
    return <p className="text-sm text-parchment-soft dark:text-chalkboard-soft">{t(lang, "searchNoResults")}</p>;
  }

  return (
    <div className="flex flex-col gap-2 mb-6">
      {results.map((r) => (
        <ResultRow key={`${r.entry.pathwayId}-${r.entry.stepId}`} result={r} lang={lang} />
      ))}
    </div>
  );
}
