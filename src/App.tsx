import { lazy, Suspense } from "react";
import { useTheme } from "./hooks/useTheme";
import { useAppStore } from "./store/useAppStore";
import { getPathway } from "./data/pathways";
import TopBar from "./components/TopBar";
import Home from "./components/Home";
import PwaToast from "./components/PwaToast";

const PathwayExplorer = lazy(() => import("./components/PathwayExplorer"));
const RegulationScreen = lazy(() => import("./components/RegulationScreen"));

function AppLoadingFallback() {
  return <div className="px-4 py-10 text-sm text-parchment-soft dark:text-chalkboard-soft">Loading pathway…</div>;
}

export default function App() {
  const { isDark, toggleTheme } = useTheme();
  const screen = useAppStore((s) => s.screen);
  const activePathwayId = useAppStore((s) => s.activePathwayId);

  const activePathway = activePathwayId ? getPathway(activePathwayId) : undefined;

  return (
    <div className="min-h-screen w-full font-sans bg-parchment-bg text-parchment-ink dark:bg-chalkboard-bg dark:text-chalkboard-ink transition-colors duration-300">
      <TopBar isDark={isDark} toggleTheme={toggleTheme} />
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
      <PwaToast />
    </div>
  );
}
