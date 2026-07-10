import { Search, X } from "lucide-react";
import type { Lang } from "../store/useAppStore";
import { t } from "../lib/i18n";

export default function SearchBar({
  value,
  onChange,
  lang,
}: {
  value: string;
  onChange: (v: string) => void;
  lang: Lang;
}) {
  return (
    <div
      className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl mb-6 border
                 bg-parchment-surface border-parchment-border
                 dark:bg-chalkboard-surface dark:border-chalkboard-border"
    >
      <Search size={16} className="shrink-0 text-parchment-soft dark:text-chalkboard-soft" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={t(lang, "searchPlaceholder")}
        className="flex-1 min-w-0 bg-transparent outline-none text-sm text-parchment-ink dark:text-chalkboard-ink placeholder:text-parchment-soft dark:placeholder:text-chalkboard-soft"
      />
      {value.length > 0 && (
        <button
          onClick={() => onChange("")}
          aria-label={t(lang, "searchClear")}
          className="shrink-0 p-0.5 rounded-full active:scale-90 transition-transform text-parchment-soft dark:text-chalkboard-soft"
        >
          <X size={15} />
        </button>
      )}
    </div>
  );
}
