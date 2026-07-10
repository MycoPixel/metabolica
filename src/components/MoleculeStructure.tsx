import { useEffect, useRef, useState } from "react";
import SmilesDrawer from "smiles-drawer";

interface Props {
  smiles: string;
  size?: number;
  isDark: boolean;
  /** Relabels a trailing wildcard atom ("*") in the SMILES with this text, e.g. "CoA" */
  groupLabel?: string;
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

export default function MoleculeStructure({ smiles, size = 176, isDark, groupLabel }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [failed, setFailed] = useState(false);
  const isLoneAtom = LONE_ATOM_PATTERN.test(smiles.trim());

  // Molecules with a groupLabel (e.g. Acetyl-CoA's "*" standing in for CoA)
  // render through the SVG drawer so we can relabel the wildcard glyph with
  // real text after layout. Lone-atom molecules (ammonia, water) also render
  // through SVG: smiles-drawer centers its canvas using only the atom's
  // *point* position, but a bare atom's label (e.g. "NH3") extends visibly
  // off to one side of that point, so the point-based centering leaves the
  // visible glyph off-center. SVG lets us re-center from the real rendered
  // bounding box (getBBox) instead. Everything else keeps the canvas path.
  useEffect(() => {
    if (!groupLabel && !isLoneAtom) return;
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

          if (groupLabel) {
            // Find the wildcard atom's text and swap "*" for the real label.
            const tspans = svg.querySelectorAll("tspan");
            for (const tspan of Array.from(tspans)) {
              if (tspan.textContent?.trim() === "*") {
                tspan.textContent = groupLabel;
                const textEl = tspan.closest("text");
                textEl?.setAttribute("font-weight", "600");
                break;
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
          } else {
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
        } catch {
          setFailed(true);
        }
      },
      () => setFailed(true)
    );
  }, [smiles, isDark, size, groupLabel, isLoneAtom]);

  // Render at a higher internal resolution than the CSS size so the canvas
  // stays crisp on high-DPI screens. bondLength is kept large relative to
  // font size so branched/dense molecules (e.g. argininosuccinate's three
  // substituents on one carbon) spread their stacked N/H labels apart
  // instead of crowding together — the largest molecules already get
  // auto-scaled down to fit the card either way, so this only helps.
  useEffect(() => {
    if (groupLabel || isLoneAtom) return;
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
        } catch {
          setFailed(true);
        }
      },
      () => setFailed(true)
    );
  }, [smiles, isDark, size, groupLabel, isLoneAtom]);

  if (failed) {
    return (
      <div
        className="flex items-center justify-center rounded-lg text-[0.7rem] text-center px-2 bg-parchment-alt dark:bg-chalkboard-alt text-parchment-soft dark:text-chalkboard-soft"
        style={{ width: size, height: size }}
      >
        Structure unavailable
      </div>
    );
  }

  if (groupLabel || isLoneAtom) {
    return <svg ref={svgRef} style={{ width: size, height: size }} />;
  }

  return <canvas ref={canvasRef} style={{ width: size, height: size }} />;
}
