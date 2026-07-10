import { ArrowLeft, FlaskConical, Moon, Sun } from "lucide-react";
import { useAppStore } from "../store/useAppStore";
import { t } from "../lib/i18n";

interface Props {
  isDark: boolean;
  toggleTheme: () => void;
}

export default function TopBar({ isDark, toggleTheme }: Props) {
  const screen = useAppStore((s) => s.screen);
  const goHome = useAppStore((s) => s.goHome);
  const lang = useAppStore((s) => s.lang);
  const toggleLanguage = useAppStore((s) => s.toggleLanguage);

  return (
    <div
      className="sticky top-0 z-20 flex items-center justify-between px-4 sm:px-8 py-4
                 border-b transition-colors
                 bg-parchment-bg border-parchment-border
                 dark:bg-chalkboard-bg dark:border-chalkboard-border"
    >
      <div className="flex items-center gap-2">
        {screen !== "home" && (
          <button
            onClick={goHome}
            aria-label={t(lang, "backToPathways")}
            className="p-2 rounded-full mr-1 active:scale-95 transition
                       text-parchment-soft dark:text-chalkboard-soft"
          >
            <ArrowLeft size={20} />
          </button>
        )}
        <FlaskConical size={22} className="text-substrate dark:text-substrate-dark" />
        <span className="font-display text-lg font-bold tracking-tight text-parchment-ink dark:text-chalkboard-ink">
          Metabolica
        </span>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={toggleLanguage}
          aria-label={t(lang, "toggleLanguage")}
          className="flex items-center justify-center w-10 h-10 rounded-full active:scale-90 transition-transform
                     text-[0.7rem] font-mono font-bold
                     bg-parchment-alt border border-parchment-border text-parchment-ink
                     dark:bg-chalkboard-alt dark:border-chalkboard-border dark:text-chalkboard-ink"
        >
          {lang === "en" ? "ES" : "EN"}
        </button>

        <button
          onClick={toggleTheme}
          aria-label={t(lang, "toggleTheme")}
          className="flex items-center justify-center w-10 h-10 rounded-full active:scale-90 transition-transform
                     bg-parchment-alt border border-parchment-border
                     dark:bg-chalkboard-alt dark:border-chalkboard-border"
        >
          {isDark ? (
            <Sun size={17} className="text-atp-dark" />
          ) : (
            <Moon size={17} className="text-atp" />
          )}
        </button>
      </div>
    </div>
  );
}
