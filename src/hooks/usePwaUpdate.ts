import { useEffect, useState } from "react";
import { registerSW } from "virtual:pwa-register";

// Thin wrapper around vite-plugin-pwa's registration helper. registerType
// is "autoUpdate" in vite.config.ts, so a new service worker takes over
// automatically in the background — but the already-open tab still needs
// a reload to actually run the new JS/CSS, hence the small prompt this
// powers. In dev (or if the SW fails to register for any reason) these
// flags simply never flip true, so nothing renders — safe no-op.
export function usePwaUpdate() {
  const [offlineReady, setOfflineReady] = useState(false);
  const [needRefresh, setNeedRefresh] = useState(false);
  const [updateFn, setUpdateFn] = useState<((reloadPage?: boolean) => Promise<void>) | null>(null);

  useEffect(() => {
    const update = registerSW({
      immediate: true,
      onOfflineReady: () => setOfflineReady(true),
      onNeedRefresh: () => setNeedRefresh(true),
      onRegisterError: (error) => {
        console.error("Service worker registration failed:", error);
      },
    });
    setUpdateFn(() => update);
  }, []);

  const reload = () => updateFn?.(true);
  const dismissOfflineReady = () => setOfflineReady(false);
  const dismissNeedRefresh = () => setNeedRefresh(false);

  return { offlineReady, needRefresh, reload, dismissOfflineReady, dismissNeedRefresh };
}
