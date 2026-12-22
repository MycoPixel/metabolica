import { create } from "zustand";
import { freeName, sanitizeList, type PathwayList, type SharedList } from "../lib/lists";
import { PATHWAYS } from "../data/pathways";

const KEY = "metabolica-lists-v1";
export const KNOWN_PATHWAY_IDS = PATHWAYS.filter((p) => p.active).map((p) => p.id);

interface Saved {
  lists: PathwayList[];
  activeId: string | null;
}

function load(): Saved {
  try {
    const raw = JSON.parse(window.localStorage.getItem(KEY) ?? "null") as Partial<Saved> | null;
    const lists = (Array.isArray(raw?.lists) ? raw.lists : []).flatMap((item): PathwayList[] => {
      const list = sanitizeList(item, KNOWN_PATHWAY_IDS);
      return list && typeof item.id === "string" ? [{ id: item.id, name: list.name, pathways: list.pathways }] : [];
    });
    return { lists, activeId: lists.some((l) => l.id === raw?.activeId) ? raw!.activeId! : null };
  } catch {
    return { lists: [], activeId: null };
  }
}

function save({ lists, activeId }: Saved) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ lists, activeId }));
  } catch {
    // Storage blocked or full: the lists last for this visit.
  }
}

const newId = () => `l${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

interface ListsState extends Saved {
  /** Text of a list link that was just opened, waiting for the student to accept it. Not saved. */
  incoming: string | null;
  setIncoming: (code: string | null) => void;
  /** Show one list, or every pathway (null). */
  select: (id: string | null) => void;
  /** Stores a new list (a repeated one is just selected) and selects it. */
  add: (list: SharedList) => void;
  update: (id: string, list: SharedList) => void;
  remove: (id: string) => void;
}

export const useListsStore = create<ListsState>((set, get) => {
  const commit = (next: Saved) => {
    save(next);
    set(next);
  };
  return {
    ...load(),
    incoming: null,
    setIncoming: (incoming) => set({ incoming }),
    select: (activeId) => commit({ lists: get().lists, activeId }),
    add: ({ name, pathways }) => {
      const { lists } = get();
      const same = lists.find(
        (l) => l.name === name && l.pathways.length === pathways.length && pathways.every((p) => l.pathways.includes(p))
      );
      if (same) return commit({ lists, activeId: same.id });
      const list = { id: newId(), name: freeName(name, lists.map((l) => l.name)), pathways };
      commit({ lists: [...lists, list], activeId: list.id });
    },
    update: (id, { name, pathways }) => {
      const { lists, activeId } = get();
      const others = lists.filter((l) => l.id !== id).map((l) => l.name);
      commit({ lists: lists.map((l) => (l.id === id ? { id, name: freeName(name, others), pathways } : l)), activeId });
    },
    remove: (id) => {
      const { lists, activeId } = get();
      commit({ lists: lists.filter((l) => l.id !== id), activeId: activeId === id ? null : activeId });
    },
  };
});

/** The list being shown, or null for every pathway. */
export const useActiveList = () => useListsStore((s) => s.lists.find((l) => l.id === s.activeId) ?? null);
