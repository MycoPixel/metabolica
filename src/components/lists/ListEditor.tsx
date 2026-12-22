import { useState } from "react";
import { Trash2 } from "lucide-react";
import type { Lang } from "../../store/useAppStore";
import { useListsStore } from "../../store/useListsStore";
import { CATEGORIES } from "../../data/categories";
import { getPathway } from "../../data/pathways";
import { cleanName, type PathwayList } from "../../lib/lists";
import { lPathwayName } from "../../lib/localize";
import { t, tf } from "../../lib/i18n";
import Dialog, { primaryButton, softButton } from "./Dialog";

/** Creates a list (no `list`) or changes one. */
export default function ListEditor({ list, lang, onClose }: { list: PathwayList | null; lang: Lang; onClose: () => void }) {
  const add = useListsStore((s) => s.add);
  const update = useListsStore((s) => s.update);
  const remove = useListsStore((s) => s.remove);
  const [name, setName] = useState(list?.name ?? "");
  const [chosen, setChosen] = useState(() => new Set(list?.pathways ?? []));

  const toggle = (ids: string[], on: boolean) =>
    setChosen((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => (on ? next.add(id) : next.delete(id)));
      return next;
    });

  const valid = cleanName(name) !== "" && chosen.size > 0;

  return (
    <Dialog title={t(lang, list ? "editList" : "newList")} closeLabel={t(lang, "close")} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!valid) return;
          // Kept in teaching order, whatever order the boxes were ticked in.
          const pathways = CATEGORIES.flatMap((c) => c.pathwayIds).filter((id) => chosen.has(id));
          const value = { name: cleanName(name), pathways };
          if (list) update(list.id, value);
          else add(value);
          onClose();
        }}
      >
        <label className="block text-sm mb-3">
          {t(lang, "listName")}
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={60}
            placeholder={t(lang, "listNamePlaceholder")}
            className="mt-1 block w-full rounded-lg border px-3 py-2 bg-transparent border-parchment-border dark:border-chalkboard-border"
          />
        </label>

        <div className="max-h-[45vh] overflow-y-auto pr-1 mb-3">
          {CATEGORIES.map((category) => {
            const all = category.pathwayIds.every((id) => chosen.has(id));
            const some = category.pathwayIds.some((id) => chosen.has(id));
            return (
              <fieldset key={category.id} className="mb-3">
                <legend className="w-full">
                  <label className="flex items-center gap-2.5 py-1.5 font-display font-bold text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      className="w-4 h-4 accent-substrate"
                      checked={all}
                      ref={(el) => el && (el.indeterminate = some && !all)}
                      onChange={(e) => toggle(category.pathwayIds, e.target.checked)}
                    />
                    {lang === "es" ? category.name_es : category.name}
                  </label>
                </legend>
                {category.pathwayIds.map((id) => {
                  const pathway = getPathway(id);
                  return pathway ? (
                    <label key={id} className="flex items-center gap-2.5 py-1.5 pl-6 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        className="w-4 h-4 accent-substrate"
                        checked={chosen.has(id)}
                        onChange={(e) => toggle([id], e.target.checked)}
                      />
                      {lPathwayName(pathway, lang)}
                    </label>
                  ) : null;
                })}
              </fieldset>
            );
          })}
        </div>

        <p className="text-xs mb-3 text-parchment-soft dark:text-chalkboard-soft" aria-live="polite">
          {tf(lang, "listSelected", { n: chosen.size })}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button type="submit" disabled={!valid} className={primaryButton}>
            {t(lang, "save")}
          </button>
          <button type="button" onClick={onClose} className={softButton}>
            {t(lang, "cancel")}
          </button>
          {list && (
            <button
              type="button"
              onClick={() => {
                if (!window.confirm(tf(lang, "deleteListConfirm", { name: list.name }))) return;
                remove(list.id);
                onClose();
              }}
              className="ml-auto inline-flex items-center gap-1 text-xs underline text-parchment-soft dark:text-chalkboard-soft"
            >
              <Trash2 size={13} /> {t(lang, "deleteList")}
            </button>
          )}
        </div>
      </form>
    </Dialog>
  );
}
