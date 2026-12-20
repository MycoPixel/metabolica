import { lazy, Suspense, useEffect } from "react";
import { useTheme } from "./hooks/useTheme";
import { useHashRoute } from "./hooks/useHashRoute";
import { useShortcuts } from "./hooks/useShortcuts";
import { t } from "./lib/i18n";
import { useAppStore } from "./store/useAppStore";
import { getPathway } from "./data/pathways";
import TopBar from "./components/TopBar";
import Home from "./components/Home";
import PwaToast from "./components/PwaToast";

const PathwayExplorer = lazy(() => import("./components/PathwayExplorer"));
const RegulationScreen = lazy(() => import("./components/RegulationScreen"));
const ReviewScreen = lazy(() => import("./components/ReviewScreen"));
const MapScreen = lazy(() => import("./components/MapScreen"));
const SourcesScreen = lazy(() => import("./components/SourcesScreen"));
const StudySheet = lazy(() => import("./components/StudySheet"));

function AppLoadingFallback() {
  return <div className="px-4 py-10 text-sm text-parchment-soft dark:text-chalkboard-soft">Loading pathway…</div>;
}

export default function App() {
  const { isDark, toggleTheme } = useTheme();
  const screen = useAppStore((s) => s.screen);
  const activePathwayId = useAppStore((s) => s.activePathwayId);

  const activePathway = activePathwayId ? getPathway(activePathwayId) : undefined;
  const lang = useAppStore((s) => s.lang);
  const presentMode = useAppStore((s) => s.presentMode);
  const printing = useAppStore((s) => s.printing);

  useHashRoute();
  useShortcuts(screen === "pathway" && !!activePathway, (activePathway?.steps?.length ?? 1) - 1);

  // Screen readers pick the language from <html lang>; presentation mode scales the type via a root class.
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  useEffect(() => {
    document.documentElement.classList.toggle("present", presentMode && screen === "pathway");
  }, [presentMode, screen]);

  return (
    <div className="app-shell min-h-screen w-full font-sans bg-parchment-bg text-parchment-ink dark:bg-chalkboard-bg dark:text-chalkboard-ink transition-colors duration-300">
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main")?.focus();
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-3 focus:py-2 focus:rounded-lg focus:bg-substrate focus:text-white"
      >
        {t(lang, "skipToContent")}
      </a>
      <TopBar isDark={isDark} toggleTheme={toggleTheme} />
      <main id="main" tabIndex={-1} className="outline-none">
      {screen === "home" && <Home />}
      {screen === "pathway" && activePathway && (
        <Suspense fallback={<AppLoadingFallback />}>
          <PathwayExplorer pathway={activePathway} isDark={isDark} />
        </Suspense>
      )}
      {screen === "regulation" && (
        <Suspense fallback={<AppLoadingFallback />}>
          <RegulationScreen />
        </Suspense>
      )}
      {screen === "review" && (
        <Suspense fallback={<AppLoadingFallback />}>
          <ReviewScreen />
        </Suspense>
      )}
      {screen === "sources" && (
        <Suspense fallback={<AppLoadingFallback />}>
          <SourcesScreen />
        </Suspense>
      )}
      {screen === "map" && (
        <Suspense fallback={<AppLoadingFallback />}>
          <MapScreen />
        </Suspense>
      )}
      </main>
      <PwaToast />
      {printing && screen === "pathway" && activePathway && (
        <Suspense fallback={null}>
          <StudySheet pathway={activePathway} lang={lang} />
        </Suspense>
      )}
    </div>
  );
}
