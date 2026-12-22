import { CheckCircle2, RefreshCw, X } from "lucide-react";
import { usePwaUpdate } from "../hooks/usePwaUpdate";
import { useAppStore } from "../store/useAppStore";
import { t } from "../lib/i18n";

// Small, dismissible bottom toast for the two moments a PWA needs to talk
// to the user: "you can use this offline now" (once, first install) and
// "there's a newer version — reload to get it" (autoUpdate installs the
// new service worker in the background, but the open tab still needs a
// reload to actually run the new code).
export default function PwaToast() {
  const { offlineReady, needRefresh, reload, dismissOfflineReady, dismissNeedRefresh } = usePwaUpdate();
  const lang = useAppStore((s) => s.lang);

  if (!offlineReady && !needRefresh) return null;

  const isUpdate = needRefresh;
  const message = isUpdate ? t(lang, "pwaNeedRefresh") : t(lang, "pwaOfflineReady");
  const dismiss = isUpdate ? dismissNeedRefresh : dismissOfflineReady;

  return (
    <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-sm">
      <div
        className="flex items-center gap-3 px-4 py-3 rounded-2xl border shadow-lg
                   bg-parchment-surface border-parchment-border
                   dark:bg-chalkboard-surface dark:border-chalkboard-border"
      >
        {isUpdate ? (
          <RefreshCw size={18} className="shrink-0 text-atp dark:text-atp-dark" />
        ) : (
          <CheckCircle2 size={18} className="shrink-0 text-substrate dark:text-substrate-dark" />
        )}
        <span className="flex-1 text-sm font-medium text-parchment-ink dark:text-chalkboard-ink">{message}</span>
        {isUpdate && (
          <button
            onClick={reload}
            className="text-xs font-mono font-bold uppercase tracking-wider px-2.5 py-1.5 rounded-lg active:scale-95 transition-transform
                       bg-atp/10 dark:bg-atp-dark/10 text-atp dark:text-atp-dark"
          >
            {t(lang, "pwaReload")}
          </button>
        )}
        <button
          onClick={dismiss}
          aria-label={t(lang, "pwaDismiss")}
          className="shrink-0 p-1 rounded-full active:scale-90 transition-transform text-parchment-soft dark:text-chalkboard-soft"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
