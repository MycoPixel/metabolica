import { useEffect, useRef, useState } from "react";
import SmilesDrawer from "smiles-drawer";

interface Props {
  smiles: string;
  size?: number;
  isDark: boolean;
  /** Relabels a trailing wildcard atom ("*") in the SMILES with this text, e.g. "CoA" */
  groupLabel?: string;
  /** Tracing label for each carbon, in SMILES order; drawn beside the atom when present. */
  carbonLabels?: string[];
  /** Text alternative for screen readers, e.g. "Structure of pyruvate". */
  ariaLabel?: string;
  /** Always draw as SVG (vector, and finished synchronously): used by the printable study sheet. */
  forceSvg?: boolean;
}

// Atom colors tuned to match the parchment / chalkboard palettes so
// structures feel native to the UI rather than pasted in from elsewhere.
const THEMES = {
  light: {
    C: "#1B1A17",
    O: "#B4552E",
    N: "#5B4B8A",
    P: "#0D6E63",
    S: "#B45309",
    BACKGROUND: "transparent",
  },
  dark: {
    C: "#EDEAE1",
    O: "#E08A5B",
    N: "#B7A6F0",
    P: "#3FCFB6",
    S: "#F0B84B",
    BACKGROUND: "transparent",
  },
};

// A bare single-atom SMILES like "N" (ammonia) or "O" (water) — no bonds,
// just one heavy atom with implicit hydrogens.
const LONE_ATOM_PATTERN = /^[A-Za-z]{1,2}$/;

const LABEL_COLOR = { light: "#1D4ED8", dark: "#8CB4FF" };
const LABEL_HALO = { light: "#FBF8F1", dark: "#1B1A17" };

interface LayoutVertex {
  id: number;
  position: { x: number; y: number };
  neighbours: number[];
  value: { element: string };
}

// Where each carbon label goes: pushed away from the atom's bonded neighbours (where a hydrogen
// would be), so it stays clear of the bonds. Returns one entry per carbon in SMILES order.
function carbonLabelPositions(vertices: LayoutVertex[], labels: string[], scale = 1) {
  const carbons = vertices.filter((v) => v.value.element === "C").sort((a, b) => a.id - b.id);
  return carbons.slice(0, labels.length).map((v, i) => {
    let dx = 0;
    let dy = 0;
    for (const n of v.neighbours) {
      const q = vertices[n]?.position;
      if (q) {
        dx += v.position.x - q.x;
        dy += v.position.y - q.y;
      }
    }
    const len = Math.hypot(dx, dy) || 1;
    return { x: v.position.x + (dx / len) * 13 * scale, y: v.position.y + (dy / len) * 13 * scale, text: labels[i] };
  }).filter((l) => l.text !== "");
}

export default function MoleculeStructure({ smiles, size = 176, isDark, groupLabel, carbonLabels, ariaLabel, forceSvg }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [failed, setFailed] = useState(false);
  const isLoneAtom = LONE_ATOM_PATTERN.test(smiles.trim());
  // Carbon numbering is drawn onto the SVG output (smiles-drawer's "canvas" drawer is just this SVG
  // rasterised, so there is no layout left to place labels on once it has finished).
  const useSvg = !!forceSvg || !!groupLabel || isLoneAtom || !!carbonLabels?.length;

  // Molecules with a groupLabel (e.g. Acetyl-CoA's "*" standing in for CoA)
  // render through the SVG drawer so we can relabel the wildcard glyph with
  // real text after layout. Lone-atom molecules (ammonia, water) also render
  // through SVG: smiles-drawer centers its canvas using only the atom's
  // *point* position, but a bare atom's label (e.g. "NH3") extends visibly
  // off to one side of that point, so the point-based centering leaves the
  // visible glyph off-center. SVG lets us re-center from the real rendered
  // bounding box (getBBox) instead. Everything else keeps the canvas path.
  useEffect(() => {
    if (!useSvg) return;
    const svg = svgRef.current;
    if (!svg) return;

    setFailed(false);
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    const svgDrawer = new SmilesDrawer.SvgDrawer({
      width: size,
      height: size,
      bondThickness: 1.8,
      bondLength: 34,
      shortBondLength: 0.85,
      bondSpacing: 5,
      fontSizeLarge: 12,
      fontSizeSmall: 9,
      padding: 24,
      themes: THEMES,
      // Without this, very small molecules (urea, carbamoyl phosphate) get
      // collapsed into a single condensed formula string like "CON2H4"
      // instead of a proper structure with visible NH2/OH groups.
      compactDrawing: false,
    });

    SmilesDrawer.parse(
      smiles,
      (tree: unknown) => {
        try {
          svgDrawer.draw(tree, svg, isDark ? "dark" : "light", null, false);
          svg.setAttribute("data-drawn", "true");

          if (carbonLabels?.length) {
            const theme = isDark ? "dark" : "light";
            const vertices = svgDrawer.preprocessor.graph.vertices as LayoutVertex[];
            // Big molecules (triacylglycerol) are shrunk to fit the card, which would make
            // the labels unreadable: grow them with the drawing, up to a limit.
            const vb = svg.getAttribute("viewBox")?.split(" ").map(Number);
            const scale = vb && vb.length === 4 ? Math.min(2.6, Math.max(1, Math.max(vb[2], vb[3]) / size)) : 1;
            for (const l of carbonLabelPositions(vertices, carbonLabels, scale)) {
              const t = document.createElementNS("http://www.w3.org/2000/svg", "text");
              t.setAttribute("x", String(l.x));
              t.setAttribute("y", String(l.y));
              t.setAttribute("text-anchor", "middle");
              t.setAttribute("dominant-baseline", "central");
              t.setAttribute("font-size", String(10 * scale));
              t.setAttribute("font-weight", "700");
              t.setAttribute("font-family", "ui-monospace, monospace");
              t.setAttribute("fill", LABEL_COLOR[theme]);
              t.setAttribute("stroke", LABEL_HALO[theme]);
              t.setAttribute("stroke-width", String(3 * scale));
              t.setAttribute("paint-order", "stroke");
              t.textContent = l.text;
              svg.appendChild(t);
            }
          }

          if (groupLabel) {
            // Find every wildcard atom's text and swap "*" for the real label (a few molecules have several).
            const tspans = svg.querySelectorAll("tspan");
            for (const tspan of Array.from(tspans)) {
              if (tspan.textContent?.trim() === "*") {
                tspan.textContent = groupLabel;
                const textEl = tspan.closest("text");
                textEl?.setAttribute("font-weight", "600");
              }
            }

            // The viewBox was fit to the original "*" glyph; pad it evenly so
            // the wider label text isn't clipped regardless of which
            // direction the wildcard bond happened to point.
            const viewBox = svg.getAttribute("viewBox");
            if (viewBox) {
              const [x, y, w, h] = viewBox.split(" ").map(Number);
              const pad = 18;
              svg.setAttribute(
                "viewBox",
                `${x - pad} ${y - pad} ${w + pad * 2} ${h + pad * 2}`
              );
            }
          } else if (isLoneAtom) {
            // Lone atom: the viewBox smiles-drawer set is fit to the atom's
            // single point, not the label glyph rendered next to it, so it
            // sits off-center. Recompute the viewBox from the actual
            // rendered geometry (getBBox reflects real text extents) and
            // pad it evenly on all sides so the label sits dead-center.
            const bbox = svg.getBBox();
            const pad = 18;
            svg.setAttribute(
              "viewBox",
              `${bbox.x - pad} ${bbox.y - pad} ${bbox.width + pad * 2} ${bbox.height + pad * 2}`
            );
          }
        } catch (e) {
          console.error("MoleculeStructure draw failed", e);
          setFailed(true);
        }
      },
      () => setFailed(true)
    );
  }, [smiles, isDark, size, groupLabel, isLoneAtom, carbonLabels, useSvg]);

  // Render at a higher internal resolution than the CSS size so the canvas
  // stays crisp on high-DPI screens. bondLength is kept large relative to
  // font size so branched/dense molecules (e.g. argininosuccinate's three
  // substituents on one carbon) spread their stacked N/H labels apart
  // instead of crowding together — the largest molecules already get
  // auto-scaled down to fit the card either way, so this only helps.
  useEffect(() => {
    if (useSvg) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    setFailed(false);
    const dpr = window.devicePixelRatio || 1;
    const drawer = new SmilesDrawer.Drawer({
      width: size * dpr,
      height: size * dpr,
      bondThickness: 1.8 * dpr,
      bondLength: 34 * dpr,
      shortBondLength: 0.85,
      bondSpacing: 5 * dpr,
      fontSizeLarge: 12 * dpr,
      fontSizeSmall: 9 * dpr,
      padding: 22 * dpr,
      themes: THEMES,
      // Without this, very small molecules (urea, carbamoyl phosphate) get
      // collapsed into a single condensed formula string like "CON2H4"
      // instead of a proper structure with visible NH2/OH groups.
      compactDrawing: false,
    });

    SmilesDrawer.parse(
      smiles,
      (tree: unknown) => {
        try {
          drawer.draw(tree, canvas, isDark ? "dark" : "light", false);

        } catch (e) {
          console.error("MoleculeStructure draw failed", e);
          setFailed(true);
        }
      },
      () => setFailed(true)
    );
  }, [smiles, isDark, size, useSvg]);

  if (failed) {
    return (
      <div
        className="flex items-center justify-center rounded-lg text-[0.7rem] text-center px-2 bg-parchment-alt dark:bg-chalkboard-alt text-parchment-soft dark:text-chalkboard-soft"
        style={{ width: size, height: size }}
        role="img"
        aria-label={ariaLabel}
      >
        Structure unavailable
      </div>
    );
  }

  if (useSvg) {
    return <svg ref={svgRef} role="img" aria-label={ariaLabel} style={{ width: size, height: size }} />;
  }

  return <canvas ref={canvasRef} role="img" aria-label={ariaLabel} style={{ width: size, height: size }} />;
}
