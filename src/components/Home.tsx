import { useMemo, useState } from "react";
import { PATHWAYS, getPathway } from "../data/pathways";
import { CATEGORIES } from "../data/categories";
import { Brain, Map as MapIcon, Play } from "lucide-react";
import { readLastVisit } from "../lib/lastVisit";
import { lPathwayName, lStepName } from "../lib/localize";
import { useAppStore } from "../store/useAppStore";
import { useProgressStore } from "../store/useProgressStore";
import { dueKeys, pathwayStats } from "../lib/progress";
import { allReviewableKeys, reviewableStepIds } from "../lib/review";
import EntryBanner from "./EntryBanner";
import { t } from "../lib/i18n";
import { searchSteps } from "../lib/search";
import PathwayCard from "./PathwayCard";
import ListBar from "./lists/ListBar";
import { useActiveList } from "../store/useListsStore";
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
  const openPathwayAtStep = useAppStore((s) => s.openPathwayAtStep);
  const list = useActiveList();

  const last = useMemo(() => {
    const visit = readLastVisit();
    const pathway = visit && getPathway(visit.pathwayId);
    const index = pathway?.steps?.findIndex((s) => s.id === visit?.stepId) ?? -1;
    const step = pathway?.steps?.[index];
    return pathway && step ? { pathway, step, index } : null;
  }, []);

  const isSearching = query.trim().length >= 2;
  const results = useMemo(() => searchSteps(query), [query]);

  const review = useMemo(() => {
    const now = Date.now();
    const keys = allReviewableKeys(list?.pathways);
    const valid = new Set(keys);
    return {
      due: dueKeys(records, now).filter((k) => valid.has(k)).length,
      fresh: keys.filter((k) => !records[k]).length,
      byPathway: new Map(PATHWAYS.map((p) => [p.id, pathwayStats(records, p.id, reviewableStepIds(p), now)])),
    };
  }, [records, list]);

  return (
    <div className="px-4 sm:px-8 py-8 max-w-4xl xl:max-w-6xl 2xl:max-w-7xl mx-auto">
      <p className="uppercase mb-2 text-[0.72rem] tracking-[0.12em] font-mono text-parchment-soft dark:text-chalkboard-soft">
        {t(lang, "tagline")}
      </p>
      <h1 className="font-display text-3xl leading-tight mb-5 sm:mb-8 max-w-md text-parchment-ink dark:text-chalkboard-ink">
        {t(lang, "heroTitle")}
      </h1>

      <SearchBar value={query} onChange={setQuery} lang={lang} />

      {isSearching ? (
        <SearchResults results={results} lang={lang} />
      ) : (
        <>
          {last && (
            <div className="mb-2 sm:mb-6">
              <EntryBanner
                icon={<Play size={18} />}
                title={t(lang, "continueTitle")}
                subtitle={`${lPathwayName(last.pathway, lang)} · ${lStepName(last.step, lang)}`}
                onOpen={() => openPathwayAtStep(last.pathway.id, last.index)}
              />
            </div>
          )}
          <RegulationEntryBanner onOpen={openRegulation} lang={lang} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4 mb-6">
            <EntryBanner
              icon={<Brain size={18} />}
              title={t(lang, "reviewTitle")}
              subtitle={`${review.due} ${t(lang, "reviewDue")} · ${review.fresh} ${t(lang, "reviewNew")}`}
              onOpen={openReview}
            />
            <EntryBanner icon={<MapIcon size={18} />} title={t(lang, "mapTitle")} subtitle={t(lang, "mapSubtitle")} onOpen={() => openMap()} />
          </div>

          <ListBar lang={lang} />

          {CATEGORIES.map((category) => ({
            ...category,
            pathwayIds: category.pathwayIds.filter((id) => !list || list.pathways.includes(id)),
          }))
            .filter((category) => category.pathwayIds.length > 0)
            .map((category) => (
            <section key={category.id} aria-labelledby={`group-${category.id}`} className="mb-8 last-of-type:mb-0">
              <h2
                id={`group-${category.id}`}
                className="mb-3 font-display text-lg font-bold text-parchment-ink dark:text-chalkboard-ink"
              >
                {lang === "es" ? category.name_es : category.name}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-3 sm:gap-4">
                {PATHWAYS.filter((p) => category.pathwayIds.includes(p.id))
                  .sort((a, b) => category.pathwayIds.indexOf(a.id) - category.pathwayIds.indexOf(b.id))
                  .map((p) => (
                    <PathwayCard key={p.id} pathway={p} onOpen={() => openPathway(p.id)} lang={lang} stats={review.byPathway.get(p.id)} />
                  ))}
              </div>
            </section>
            ))}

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
