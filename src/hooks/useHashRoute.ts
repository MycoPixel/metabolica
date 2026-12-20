import { useEffect } from "react";
import { useAppStore } from "../store/useAppStore";
import { getPathway } from "../data/pathways";
import { formatRoute, parseRoute, type Route } from "../lib/route";

const stepIdsOf = (id: string) => getPathway(id)?.steps?.map((s) => s.id) ?? null;

function routeOfState(): Route {
  const { screen, activePathwayId, stepIndex } = useAppStore.getState();
  if (screen === "regulation" || screen === "review" || screen === "map" || screen === "sources") return { screen };
  if (screen === "pathway" && activePathwayId) {
    return { screen: "pathway", pathwayId: activePathwayId, stepId: getPathway(activePathwayId)?.steps?.[stepIndex]?.id };
  }
  return { screen: "home" };
}

function applyRoute(route: Route) {
  const s = useAppStore.getState();
  if (route.screen === "home") s.goHome();
  else if (route.screen === "regulation") s.openRegulation();
  else if (route.screen === "review") s.openReview();
  else if (route.screen === "map") s.openMap();
  else if (route.screen === "sources") s.openSources();
  else {
    const steps = getPathway(route.pathwayId)?.steps ?? [];
    const index = route.stepId === undefined ? 0 : Math.max(0, steps.findIndex((x) => x.id === route.stepId));
    s.openPathwayAtStep(route.pathwayId, index);
  }
}

function writeHash(hash: string, replace: boolean) {
  const url = `${window.location.pathname}${window.location.search}${hash === "#/" ? "" : hash}`;
  window.history[replace ? "replaceState" : "pushState"](null, "", url);
}

/**
 * Keeps the URL hash and the store in step (see lib/route.ts): opening a link lands on that step, moving
 * around updates the URL, and the browser's back button works. A new screen or pathway adds a history
 * entry; moving between steps only replaces it, so Back leaves the pathway instead of replaying every step.
 */
export function useHashRoute() {
  useEffect(() => {
    const fromHash = parseRoute(window.location.hash, stepIdsOf);
    applyRoute(fromHash);
    writeHash(formatRoute(fromHash), true);

    const onHashChange = () => {
      const wanted = parseRoute(window.location.hash, stepIdsOf);
      if (formatRoute(wanted) !== formatRoute(routeOfState())) applyRoute(wanted);
    };
    window.addEventListener("hashchange", onHashChange);

    const unsubscribe = useAppStore.subscribe((state, prev) => {
      if (state.screen === prev.screen && state.activePathwayId === prev.activePathwayId && state.stepIndex === prev.stepIndex) return;
      const next = formatRoute(routeOfState());
      const current = formatRoute(parseRoute(window.location.hash, stepIdsOf));
      if (next === current) return;
      const sameContext = state.screen === prev.screen && state.activePathwayId === prev.activePathwayId;
      writeHash(next, sameContext);
    });

    return () => {
      window.removeEventListener("hashchange", onHashChange);
      unsubscribe();
    };
  }, []);
}
