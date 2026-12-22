import { useMemo, useState } from "react";
import { PATHWAYS } from "../data/pathways";
import { Brain, Map as MapIcon } from "lucide-react";
import { useAppStore } from "../store/useAppStore";
import { useProgressStore } from "../store/useProgressStore";
import { dueKeys, pathwayStats } from "../lib/progress";
import { allReviewableKeys, reviewableStepIds } from "../lib/review";
import EntryBanner from "./EntryBanner";
import { t } from "../lib/i18n";
import { searchSteps } from "../lib/search";
import PathwayCard from "./PathwayCard";
import RegulationEntryBanner from "./RegulationEntryBanner";
import SearchBar from "./SearchBar";
import SearchResults from "./SearchResults";

export default function Home() {
  const openPathway = useAppStore((s) => s.openPathway);
  const openRegulation = useAppStore((s) => s.openRegulation);
  const openReview = useAppStore((s) => s.openReview);
  const openMap = useAppStore((s) => s.openMap);
  const openSources = useAppStore((s) => s.openSources);
  const lang = useAppStore((s) => s.lang);
  const records = useProgressStore((s) => s.records);
  const [query, setQuery] = useState("");

  const isSearching = query.trim().length >= 2;
  const results = useMemo(() => searchSteps(query), [query]);

  const review = useMemo(() => {
    const now = Date.now();
    const keys = allReviewableKeys();
    const valid = new Set(keys);
    return {
      due: dueKeys(records, now).filter((k) => valid.has(k)).length,
      fresh: keys.filter((k) => !records[k]).length,
      byPathway: new Map(PATHWAYS.map((p) => [p.id, pathwayStats(records, p.id, reviewableStepIds(p), now)])),
    };
  }, [records]);

  return (
    <div className="px-4 sm:px-8 py-8 max-w-4xl xl:max-w-6xl 2xl:max-w-7xl mx-auto">
      <p className="uppercase mb-2 text-[0.72rem] tracking-[0.12em] font-mono text-parchment-soft dark:text-chalkboard-soft">
        {t(lang, "tagline")}
      </p>
      <h1 className="font-display text-3xl leading-tight mb-8 max-w-md text-parchment-ink dark:text-chalkboard-ink">
        {t(lang, "heroTitle")}
      </h1>

      <SearchBar value={query} onChange={setQuery} lang={lang} />

      {isSearching ? (
        <SearchResults results={results} lang={lang} />
      ) : (
        <>
          <RegulationEntryBanner onOpen={openRegulation} lang={lang} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <EntryBanner
              icon={<Brain size={18} />}
              title={t(lang, "reviewTitle")}
              subtitle={`${review.due} ${t(lang, "reviewDue")} · ${review.fresh} ${t(lang, "reviewNew")}`}
              onOpen={openReview}
            />
            <EntryBanner icon={<MapIcon size={18} />} title={t(lang, "mapTitle")} subtitle={t(lang, "mapSubtitle")} onOpen={() => openMap()} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
            {PATHWAYS.map((p) => (
              <PathwayCard key={p.id} pathway={p} onOpen={() => openPathway(p.id)} lang={lang} stats={review.byPathway.get(p.id)} />
            ))}
          </div>

          <p className="mt-8 text-xs text-parchment-soft dark:text-chalkboard-soft">
            <button onClick={openSources} className="underline">
              {t(lang, "sourcesLink")}
            </button>
          </p>
        </>
      )}
    </div>
  );
}
