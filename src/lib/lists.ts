/**
 * Study lists: a named selection of pathways, for a course or for one's own favourites.
 * A list travels between students as a small JSON file or inside a link (nothing goes to a server).
 * Whatever arrives from outside is checked here before it is stored or shown.
 */
export interface SharedList {
  name: string;
  pathways: string[];
}

export interface PathwayList extends SharedList {
  id: string;
}

export interface ParsedList extends SharedList {
  /** Entries that are not pathways of this version of the app, left out. */
  skipped: number;
}

const FORMAT = "metabolica-list";
const MAX_NAME = 60;
/** Far above any real list; keeps a wrong file from being parsed at length. */
export const MAX_INPUT = 20_000;

export function cleanName(name: string): string {
  // eslint-disable-next-line no-control-regex
  return name.replace(/[\u0000-\u001f\u007f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, " ").replace(/\s+/g, " ").trim().slice(0, MAX_NAME);
}

export function sanitizeList(data: unknown, knownIds: readonly string[]): ParsedList | null {
  if (!data || typeof data !== "object") return null;
  const { name, pathways } = data as { name?: unknown; pathways?: unknown };
  if (typeof name !== "string" || !Array.isArray(pathways) || pathways.length > 200) return null;
  const known = new Set(knownIds);
  const kept = [...new Set(pathways.filter((p): p is string => typeof p === "string" && known.has(p)))];
  const clean = cleanName(name);
  if (!clean || kept.length === 0) return null;
  return { name: clean, pathways: kept, skipped: new Set(pathways).size - kept.length };
}

const envelope = (list: SharedList) => ({ format: FORMAT, version: 1, name: list.name, pathways: list.pathways });

export const listFileText = (list: SharedList): string => `${JSON.stringify(envelope(list), null, 2)}\n`;

export function listFileName(name: string): string {
  const slug = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `metabolica-${slug || "lista"}.json`;
}

export function listCode(list: SharedList): string {
  const bytes = new TextEncoder().encode(JSON.stringify(envelope(list)));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export const listLink = (list: SharedList, base: string): string => `${base}#/list/${listCode(list)}`;

/** Reads what a student hands over: the contents of a list file, a list link, or just its code. */
export function parseSharedList(input: string, knownIds: readonly string[]): ParsedList | null {
  const text = input.trim();
  if (!text || text.length > MAX_INPUT) return null;
  try {
    let json = text;
    if (!text.startsWith("{")) {
      const code = text.split("#/list/").pop()!.replace(/-/g, "+").replace(/_/g, "/");
      const binary = atob(code);
      json = new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(binary, (c) => c.charCodeAt(0)));
    }
    const data = JSON.parse(json) as { format?: unknown; version?: unknown };
    if (data?.format !== FORMAT || data.version !== 1) return null;
    return sanitizeList(data, knownIds);
  } catch {
    return null;
  }
}

/** "Name", or "Name (2)" and so on when that name is already taken. */
export function freeName(name: string, taken: readonly string[]): string {
  if (!taken.includes(name)) return name;
  let n = 2;
  while (taken.includes(`${name} (${n})`)) n++;
  return `${name} (${n})`;
}
