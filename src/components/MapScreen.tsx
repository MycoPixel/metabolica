import { useMemo, useState } from "react";
import { useAppStore } from "../store/useAppStore";
import { getPathway } from "../data/pathways";
import connections from "../data/shared/connections.json";
import { t } from "../lib/i18n";
import { lPathwayName } from "../lib/localize";

// How the pathways feed each other. The drawing is a fixed layout (src/data/shared/connections.json);
// selecting a pathway lists what it receives and what it hands on, which is also the reading order for
// keyboard and screen-reader users.

interface Edge {
  from: string;
  to: string;
  via: string;
  via_es: string;
  both?: boolean;
}
const NODES = connections.nodes;
const EDGES = connections.edges as Edge[];
const NODE_W = 150;
const NODE_H = 46;
const at = (id: string) => NODES.find((n) => n.id === id)!;

/** Point where the line from node `a` toward node `b` leaves a's rectangle. */
function edgePoint(a: { x: number; y: number }, b: { x: number; y: number }) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const sx = dx === 0 ? Infinity : NODE_W / 2 / Math.abs(dx);
  const sy = dy === 0 ? Infinity : NODE_H / 2 / Math.abs(dy);
  const k = Math.min(sx, sy);
  return { x: a.x + dx * k, y: a.y + dy * k };
}

export default function MapScreen() {
  const lang = useAppStore((s) => s.lang);
  const highlight = useAppStore((s) => s.mapHighlight);
  const openPathway = useAppStore((s) => s.openPathway);
  const [selected, setSelected] = useState<string | null>(highlight);

  const name = (id: string) => {
    const p = getPathway(id);
    return p ? lPathwayName(p, lang) : id;
  };
  const via = (e: Edge) => (lang === "es" ? e.via_es : e.via);

  const related = useMemo(() => {
    if (!selected) return { receives: [], gives: [], both: [] };
    const receives: Edge[] = [];
    const gives: Edge[] = [];
    const both: Edge[] = [];
    for (const e of EDGES) {
      if (e.from !== selected && e.to !== selected) continue;
      if (e.both) both.push(e);
      else if (e.to === selected) receives.push(e);
      else gives.push(e);
    }
    return { receives, gives, both };
  }, [selected]);

  const isLinked = (e: Edge) => !selected || e.from === selected || e.to === selected;
  const selectedPathway = selected ? getPathway(selected) : undefined;

  const group = (title: string, edges: Edge[], other: (e: Edge) => string) =>
    edges.length > 0 && (
      <div className="mb-3">
        <h3 className="text-xs uppercase tracking-wider font-mono font-bold mb-1 text-parchment-soft dark:text-chalkboard-soft">{title}</h3>
        <ul className="text-sm flex flex-col gap-1">
          {edges.map((e) => (
            <li key={`${e.from}-${e.to}`}>
              <button className="underline font-semibold text-left" onClick={() => setSelected(other(e))}>
                {name(other(e))}
              </button>
              <span className="text-parchment-soft dark:text-chalkboard-soft"> — {via(e)}</span>
            </li>
          ))}
        </ul>
      </div>
    );

  return (
    <div className="px-4 sm:px-8 py-8 max-w-4xl xl:max-w-5xl mx-auto">
      <h1 className="font-display text-2xl mb-1 text-parchment-ink dark:text-chalkboard-ink">{t(lang, "mapTitle")}</h1>
      <p className="text-sm mb-4 text-parchment-soft dark:text-chalkboard-soft">{t(lang, "mapIntro")}</p>

      <div className="overflow-x-auto rounded-2xl border bg-parchment-surface border-parchment-border dark:bg-chalkboard-surface dark:border-chalkboard-border">
        <svg viewBox="0 -80 1000 720" role="group" aria-label={t(lang, "mapAria")} className="min-w-[760px] w-full h-auto">
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" fill="currentColor" />
            </marker>
          </defs>
          <g className="text-parchment-soft dark:text-chalkboard-soft" fill="none" stroke="currentColor">
            {EDGES.map((e) => {
              const a = at(e.from);
              const b = at(e.to);
              const p1 = edgePoint(a, b);
              const p2 = edgePoint(b, a);
              const linked = isLinked(e);
              return (
                <line
                  key={`${e.from}-${e.to}`}
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  strokeWidth={selected && linked ? 2.5 : 1.5}
                  opacity={linked ? 1 : 0.15}
                  markerEnd="url(#arrow)"
                  markerStart={e.both ? "url(#arrow)" : undefined}
                />
              );
            })}
          </g>
          {NODES.map((n) => {
            const p = getPathway(n.id);
            const color = p?.color ?? "#888";
            const on = selected === n.id;
            const linked = !selected || on || EDGES.some((e) => (e.from === selected && e.to === n.id) || (e.to === selected && e.from === n.id));
            return (
              <g
                key={n.id}
                role="button"
                tabIndex={0}
                aria-pressed={on}
                aria-label={name(n.id)}
                onClick={() => setSelected(on ? null : n.id)}
                onKeyDown={(ev) => {
                  if (ev.key === "Enter" || ev.key === " ") {
                    ev.preventDefault();
                    setSelected(on ? null : n.id);
                  }
                }}
                opacity={linked ? 1 : 0.35}
                className="cursor-pointer outline-none focus-visible:[&>rect]:stroke-[4px]"
              >
                <rect
                  x={n.x - NODE_W / 2}
                  y={n.y - NODE_H / 2}
                  width={NODE_W}
                  height={NODE_H}
                  rx={12}
                  fill={color}
                  fillOpacity={on ? 0.35 : 0.14}
                  stroke={color}
                  strokeWidth={on ? 3 : 1.5}
                />
                <foreignObject x={n.x - NODE_W / 2 + 4} y={n.y - NODE_H / 2} width={NODE_W - 8} height={NODE_H}>
                  <div className="h-full flex items-center justify-center text-center text-[13px] leading-tight font-semibold text-parchment-ink dark:text-chalkboard-ink">
                    {name(n.id)}
                  </div>
                </foreignObject>
              </g>
            );
          })}
        </svg>
      </div>

      <section aria-live="polite" className="mt-5 rounded-xl p-4 bg-parchment-alt dark:bg-chalkboard-alt">
        {selectedPathway ? (
          <>
            <div className="flex items-center justify-between gap-3 mb-3">
              <h2 className="font-display text-lg text-parchment-ink dark:text-chalkboard-ink">{name(selectedPathway.id)}</h2>
              <button
                onClick={() => openPathway(selectedPathway.id)}
                className="px-3 py-1.5 rounded-full text-xs font-semibold text-white bg-substrate dark:bg-substrate-dark dark:text-chalkboard-bg"
              >
                {t(lang, "mapOpenPathway")}
              </button>
            </div>
            {group(t(lang, "mapReceives"), related.receives, (e) => e.from)}
            {group(t(lang, "mapGives"), related.gives, (e) => e.to)}
            {group(t(lang, "mapBoth"), related.both, (e) => (e.from === selected ? e.to : e.from))}
          </>
        ) : (
          <p className="text-sm text-parchment-soft dark:text-chalkboard-soft">{t(lang, "mapNoSelection")}</p>
        )}
      </section>
    </div>
  );
}
