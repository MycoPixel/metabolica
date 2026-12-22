import { useState } from "react";
import type { Lang } from "../../store/useAppStore";
import { KNOWN_PATHWAY_IDS, useListsStore } from "../../store/useListsStore";
import { getPathway } from "../../data/pathways";
import { MAX_INPUT, parseSharedList, type ParsedList } from "../../lib/lists";
import { lPathwayName } from "../../lib/localize";
import { t, tf } from "../../lib/i18n";
import Dialog, { primaryButton, softButton } from "./Dialog";

/**
 * Brings in a list from a file or a pasted link, or (with `incoming`) from a link that was just opened.
 * The student always sees what it contains before it is added.
 */
export default function ImportList({ incoming, lang, onClose }: { incoming: string | null; lang: Lang; onClose: () => void }) {
  const add = useListsStore((s) => s.add);
  const [pasted, setPasted] = useState("");
  const [found, setFound] = useState<ParsedList | null>(() =>
    incoming ? parseSharedList(incoming, KNOWN_PATHWAY_IDS) : null
  );
  const [bad, setBad] = useState(incoming !== null && found === null);

  const read = (text: string) => {
    const list = parseSharedList(text, KNOWN_PATHWAY_IDS);
    setFound(list);
    setBad(!list);
  };

  return (
    <Dialog title={found ? found.name : t(lang, "importList")} closeLabel={t(lang, "close")} onClose={onClose}>
      {found ? (
        <>
          <p className="text-sm mb-2 text-parchment-soft dark:text-chalkboard-soft">{tf(lang, "listSelected", { n: found.pathways.length })}</p>
          <ul className="list-disc pl-5 text-sm mb-3 max-h-[40vh] overflow-y-auto">
            {found.pathways.map((id) => {
              const pathway = getPathway(id);
              return pathway ? <li key={id}>{lPathwayName(pathway, lang)}</li> : null;
            })}
          </ul>
          {found.skipped > 0 && <p className="text-xs mb-3 text-atp dark:text-atp-dark">{tf(lang, "importSkipped", { n: found.skipped })}</p>}
          <div className="flex gap-2">
            <button
              type="button"
              className={primaryButton}
              onClick={() => {
                add(found);
                onClose();
              }}
            >
              {t(lang, "addList")}
            </button>
            <button type="button" onClick={onClose} className={softButton}>
              {t(lang, "cancel")}
            </button>
          </div>
        </>
      ) : (
        <>
          <label className="block text-sm mb-3">
            {t(lang, "importFile")}
            <input
              type="file"
              accept=".json,application/json"
              className="mt-1 block w-full text-sm"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (!file) return;
                if (file.size > MAX_INPUT) return setBad(true);
                read(await file.text());
              }}
            />
          </label>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              read(pasted);
            }}
          >
            <label className="block text-sm mb-2">
              {t(lang, "importPaste")}
              <input
                value={pasted}
                onChange={(e) => setPasted(e.target.value)}
                className="mt-1 block w-full rounded-lg border px-3 py-2 bg-transparent border-parchment-border dark:border-chalkboard-border"
              />
            </label>
            <button type="submit" disabled={!pasted.trim()} className={primaryButton}>
              {t(lang, "importContinue")}
            </button>
          </form>
          {bad && (
            <p role="alert" className="mt-3 text-sm text-atp dark:text-atp-dark">
              {t(lang, "importBad")}
            </p>
          )}
        </>
      )}
    </Dialog>
  );
}
