import { useMemo, useState } from "react";
import { PATHWAYS } from "../data/pathways";
import { useAppStore } from "../store/useAppStore";
import { t } from "../lib/i18n";
import { searchSteps } from "../lib/search";
import PathwayCard from "./PathwayCard";
import RegulationEntryBanner from "./RegulationEntryBanner";
import SearchBar from "./SearchBar";
import SearchResults from "./SearchResults";

export default function Home() {
  const openPathway = useAppStore((s) => s.openPathway);
  const openRegulation = useAppStore((s) => s.openRegulation);
  const lang = useAppStore((s) => s.lang);
  const [query, setQuery] = useState("");

  const isSearching = query.trim().length >= 2;
  const results = useMemo(() => searchSteps(query), [query]);

  return (
    <div className="px-4 sm:px-8 py-8 max-w-4xl mx-auto">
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {PATHWAYS.map((p) => (
              <PathwayCard key={p.id} pathway={p} onOpen={() => openPathway(p.id)} lang={lang} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
