// Deep links: every screen the app can show has a hash URL, so a step can be shared, bookmarked, and
// reached again with the browser's back button.
//
//   #/                      home
//   #/regulation            cross-pathway regulation
//   #/review                spaced-repetition review
//   #/map                   map of how the pathways connect
//   #/sources               references, data notes and build info
//   #/list/<code>           a shared study list (read by useHashRoute, then shown on home)
//   #/<pathway-id>          a pathway, first card
//   #/<pathway-id>/<n>      a pathway, step with id n
//
// The functions are pure: callers say which pathways and step ids exist, so a stale or hand-edited link
// falls back to something valid instead of a blank screen.

export type Route =
  | { screen: "home" }
  | { screen: "regulation" }
  | { screen: "review" }
  | { screen: "map" }
  | { screen: "sources" }
  | { screen: "pathway"; pathwayId: string; stepId?: number };

const STATIC_SCREENS = ["regulation", "review", "map", "sources"] as const;

export function formatRoute(route: Route): string {
  switch (route.screen) {
    case "home":
      return "#/";
    case "regulation":
    case "review":
    case "map":
    case "sources":
      return `#/${route.screen}`;
    case "pathway":
      return route.stepId === undefined ? `#/${route.pathwayId}` : `#/${route.pathwayId}/${route.stepId}`;
  }
}

/** `stepIdsOf(pathwayId)` returns that pathway's step ids, or null if the pathway does not exist. */
export function parseRoute(hash: string, stepIdsOf: (pathwayId: string) => number[] | null): Route {
  const parts = hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  if (parts.length === 0) return { screen: "home" };
  const [head, tail] = parts;
  if ((STATIC_SCREENS as readonly string[]).includes(head)) return { screen: head as (typeof STATIC_SCREENS)[number] };
  const stepIds = stepIdsOf(head);
  if (!stepIds) return { screen: "home" };
  if (tail === undefined) return { screen: "pathway", pathwayId: head };
  const stepId = /^\d{1,4}$/.test(tail) ? Number(tail) : NaN;
  return stepIds.includes(stepId) ? { screen: "pathway", pathwayId: head, stepId } : { screen: "pathway", pathwayId: head };
}
