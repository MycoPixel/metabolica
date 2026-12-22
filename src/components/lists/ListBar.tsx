import { lazy, Suspense, useState } from "react";
import { Pencil, Plus, Share2, Upload } from "lucide-react";
import type { Lang } from "../../store/useAppStore";
import { useActiveList, useListsStore } from "../../store/useListsStore";
import { t } from "../../lib/i18n";
import { softButton } from "./Dialog";

// The dialogs are only needed once someone manages a list.
const ListEditor = lazy(() => import("./ListEditor"));
const ShareList = lazy(() => import("./ShareList"));
const ImportList = lazy(() => import("./ImportList"));

/** Chooses which pathways the home screen (and the review) show, and manages the lists. */
export default function ListBar({ lang }: { lang: Lang }) {
  const lists = useListsStore((s) => s.lists);
  const select = useListsStore((s) => s.select);
  const incoming = useListsStore((s) => s.incoming);
  const setIncoming = useListsStore((s) => s.setIncoming);
  const active = useActiveList();
  const [open, setOpen] = useState<"new" | "edit" | "share" | "import" | null>(null);
  const close = () => setOpen(null);

  const chip = (id: string | null, label: string, count?: number) => {
    const on = (active?.id ?? null) === id;
    return (
      <button
        key={id ?? "all"}
        type="button"
        aria-pressed={on}
        onClick={() => select(id)}
        className={`px-3 py-1.5 rounded-full text-sm max-w-full truncate ${
          on
            ? "bg-substrate dark:bg-substrate-dark text-white dark:text-chalkboard-bg font-semibold"
            : "bg-parchment-alt dark:bg-chalkboard-alt text-parchment-ink dark:text-chalkboard-ink"
        }`}
      >
        {label}
        {count !== undefined && <span className="ml-1.5 font-mono text-xs opacity-75">{count}</span>}
      </button>
    );
  };

  const action = "inline-flex items-center gap-1.5 text-sm underline-offset-2 hover:underline text-parchment-soft dark:text-chalkboard-soft";

  return (
    <div className="mb-5">
      <div role="group" aria-label={t(lang, "myLists")} className="flex flex-wrap items-center gap-2">
        {lists.length > 0 && chip(null, t(lang, "allPathways"))}
        {lists.map((l) => chip(l.id, l.name, l.pathways.length))}
        <button type="button" onClick={() => setOpen("new")} className={softButton}>
          <Plus size={14} /> {t(lang, "newList")}
        </button>
        <button type="button" onClick={() => setOpen("import")} className={softButton}>
          <Upload size={14} /> {t(lang, "importList")}
        </button>
      </div>
      {active && (
        <div className="mt-2 flex flex-wrap gap-4">
          <button type="button" onClick={() => setOpen("edit")} className={action}>
            <Pencil size={13} /> {t(lang, "editList")}
          </button>
          <button type="button" onClick={() => setOpen("share")} className={action}>
            <Share2 size={13} /> {t(lang, "shareList")}
          </button>
        </div>
      )}

      <Suspense fallback={null}>
        {(open === "new" || open === "edit") && <ListEditor list={open === "edit" ? active : null} lang={lang} onClose={close} />}
        {open === "share" && active && <ShareList list={active} lang={lang} onClose={close} />}
        {(open === "import" || incoming !== null) && (
          <ImportList
            key={incoming ?? "manual"}
            incoming={incoming}
            lang={lang}
            onClose={() => {
              setIncoming(null);
              close();
            }}
          />
        )}
      </Suspense>
    </div>
  );
}
