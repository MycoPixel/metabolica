#!/usr/bin/env node
// Structural checks for the pathway data. Runs in CI (`npm run validate:data`)
// so a malformed or inconsistent entry fails the build instead of reaching
// students. It cannot check the biochemistry itself — see "Data checks" in the
// README for what is (and isn't) covered.
//
//   errors   → exit code 1
//   warnings → printed; exit code 1 only with --strict

import { readdirSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = join(root, "src", "data");
const strict = process.argv.includes("--strict");

const errors = [];
const warnings = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`${where}: ${msg}`);

// Pathways whose per-step ATP delta is legitimately fractional
// (ATP synthase: ~2.5 ATP per NADH, ~1.5 per FADH₂).
const FRACTIONAL_ATP_OK = new Set(["etc"]);

// Steps where a molecule's multiplier legitimately changes between
// consecutive steps (a pool being split, or two sources merging).
// key: "<pathway>:<stepId>:<molecule name>"
const MULTIPLIER_CHANGE_OK = new Set([
  "glycolysis:7:Glyceraldehyde-3-phosphate", // G3P from aldolase + G3P from TPI → 2 total
  "gluconeogenesis:11:Glyceraldehyde-3-phosphate", // only one of the two G3P is isomerised to DHAP
  "cholesterol-synthesis:11:Farnesyl diphosphate (FPP)", // the chain is drawn per FPP; squalene synthase joins two
]);

// Allowed compartments and reference keys are read from the TS sources so the
// validator can't drift from what the UI knows about.
const compartmentSrc = readFileSync(join(root, "src", "lib", "compartments.ts"), "utf8");
const COMPARTMENTS = new Set([...compartmentSrc.matchAll(/^\s{2}(\w+):\s*\{\s*en:/gm)].map((m) => m[1]));
const referenceSrc = readFileSync(join(dataDir, "references.ts"), "utf8");
const REFERENCE_KEYS = new Set([...referenceSrc.matchAll(/^\s{2}"?([\w-]+)"?:\s*\{/gm)].map((m) => m[1]));
const EC_RE = /^\d{1,2}\.\d{1,2}\.\d{1,2}\.(\d{1,3}|-)$/;

const files = readdirSync(dataDir).filter((f) => f.endsWith(".json")).sort();
const pathways = new Map();
for (const f of files) {
  try {
    pathways.set(f, JSON.parse(readFileSync(join(dataDir, f), "utf8")));
  } catch (e) {
    err(f, `invalid JSON (${e.message})`);
  }
}

// every JSON file must be registered in pathways.ts, and vice versa
const registry = readFileSync(join(dataDir, "pathways.ts"), "utf8");
const imported = new Set([...registry.matchAll(/from "\.\/([\w-]+\.json)"/g)].map((m) => m[1]));
for (const f of files) if (!imported.has(f)) err(f, "not imported in src/data/pathways.ts");
for (const f of imported) if (!files.includes(f)) err("pathways.ts", `imports missing file ${f}`);

const byId = new Map();
for (const [file, p] of pathways) {
  if (byId.has(p.id)) err(file, `duplicate pathway id "${p.id}"`);
  byId.set(p.id, p);
}

for (const [file, p] of pathways) {
  const at = (s) => `${file} step ${s.id} (${s.name ?? "?"})`;
  for (const k of ["id", "name", "name_es", "subtitle", "subtitle_es", "color"]) {
    if (!p[k]) err(file, `missing "${k}"`);
  }
  if (!Array.isArray(p.steps) || p.steps.length === 0) {
    err(file, "no steps");
    continue;
  }
  for (const r of p.refs ?? []) if (!REFERENCE_KEYS.has(r)) err(file, `unknown reference key "${r}"`);
  const ids = new Set();
  let prev = null; // previous reaction step
  for (const s of p.steps) {
    if (ids.has(s.id)) err(at(s), "duplicate step id");
    ids.add(s.id);

    for (const k of ["name", "description", "description_es"]) {
      if (!s[k]) err(at(s), `missing "${k}"`);
    }
    if (s.description && s.description === s.description_es) err(at(s), "description_es is identical to description (untranslated?)");
    for (const k of ["atp_change", "nadh_change", "fadh2_change"]) {
      if (typeof s[k] !== "number") err(at(s), `"${k}" must be a number`);
    }
    if (s.specialContent) continue; // overview / note / diagram / summary cards

    for (const k of ["enzyme", "name_es", "enzyme_es"]) if (!s[k]) err(at(s), `missing "${k}"`);
    for (const side of ["substrates", "products"]) {
      if (!Array.isArray(s[side]) || s[side].length === 0) {
        err(at(s), `"${side}" is empty`);
        continue;
      }
      for (const m of s[side]) {
        if (!m.name) err(at(s), `${side}: molecule without name`);
        if (!m.smiles) err(at(s), `${side}: "${m.name}" has no SMILES`);
        if (!m.name_es) warn(at(s), `${side}: "${m.name}" has no name_es`);
        if (m.multiplier !== undefined && (!Number.isInteger(m.multiplier) || m.multiplier < 1)) err(at(s), `${side}: "${m.name}" has an invalid multiplier`);
      }
    }
    // traceability and context fields
    if (s.transport) {
      if (s.ec !== undefined) err(at(s), "transport steps carry no EC number");
    } else if (s.ec === undefined) {
      err(at(s), "missing EC number (\"ec\")");
    }
    for (const ec of s.ec === undefined ? [] : [].concat(s.ec)) if (!EC_RE.test(ec)) err(at(s), `malformed EC number "${ec}"`);
    if (!s.compartment) err(at(s), 'missing "compartment"');
    else if (!COMPARTMENTS.has(s.compartment)) err(at(s), `unknown compartment "${s.compartment}"`);
    for (const c of s.cofactors ?? []) {
      if (!c.name || !c.name_es) err(at(s), "cofactor needs name and name_es");
    }
    if (s.flow) {
      const f = s.flow;
      for (const k of ["top", "top_es", "bottom", "bottom_es", "note", "note_es"]) if (typeof f[k] !== "string" || !f[k]) err(at(s), `flow.${k} is missing`);
      if (!Array.isArray(f.carriers)) err(at(s), "flow.carriers must be a list");
      else for (const c of f.carriers) if (!c.en || !c.es) err(at(s), "flow carrier needs en and es");
      for (const k of ["pumped", "consumed", "returned"]) if (f[k] !== undefined && !(Number.isInteger(f[k]) && f[k] > 0 && f[k] <= 12)) err(at(s), `flow.${k} must be a positive integer`);
      if (f.note === f.note_es) err(at(s), "flow.note_es is identical to flow.note (untranslated?)");
      if (!f.carriers?.length && !f.pumped && !f.consumed && !f.returned) err(at(s), "flow has neither carriers nor protons");
    }
    if (Boolean(s.clinical) !== Boolean(s.clinical_es)) err(at(s), "clinical and clinical_es must come as a pair");
    if (s.clinical && s.clinical === s.clinical_es) err(at(s), "clinical_es is identical to clinical (untranslated?)");
    for (const k of ["dG0prime", "dG_cell"]) {
      if (s[k] !== undefined && (typeof s[k] !== "number" || Math.abs(s[k]) > 120)) err(at(s), `"${k}" must be a number in kJ/mol (|x| ≤ 120)`);
    }
    if ((s.dG0prime !== undefined || s.dG_cell !== undefined) && !s.dG_source) err(at(s), "ΔG value without a dG_source");
    if (s.dG_source && s.dG0prime === undefined && s.dG_cell === undefined) err(at(s), "dG_source without any ΔG value");
    for (const r of s.refs ?? []) if (!REFERENCE_KEYS.has(r)) err(at(s), `unknown reference key "${r}"`);
    if (!s.refs && !(p.refs && p.refs.length)) warn(at(s), "no refs on the step or the pathway");
    if (!Number.isInteger(s.atp_change) && !FRACTIONAL_ATP_OK.has(p.id)) err(at(s), `fractional atp_change (${s.atp_change})`);
    if (s.atpBadgeOverride) {
      if (s.atp_change === 0) err(at(s), "atpBadgeOverride on a step with atp_change 0");
      for (const side of ["substrates", "products"]) {
        const arr = s.atpBadgeOverride[side];
        if (!Array.isArray(arr) || arr.length === 0 || arr.some((b) => !b.label || !Number.isInteger(b.multiplier))) {
          err(at(s), `atpBadgeOverride.${side} is malformed`);
        }
      }
    }
    // multiplier continuity between consecutive reaction steps
    if (prev) {
      for (const m of s.substrates ?? []) {
        const made = (prev.products ?? []).find((x) => x.name === m.name);
        if (!made) continue;
        const a = made.multiplier ?? 1;
        const b = m.multiplier ?? 1;
        if (a !== b && !MULTIPLIER_CHANGE_OK.has(`${p.id}:${s.id}:${m.name}`)) {
          warn(at(s), `"${m.name}" is ×${a} as a product of step ${prev.id} but ×${b} here`);
        }
      }
    }
    prev = s;
  }
}

// Overviews that group reactions into phases (rows are phases, not reactions).
const GROUPED_OVERVIEWS = new Set(["pentosePhosphateOverview"]);

// Overview tables are hand-written TSX. Check that each one lists exactly the
// reactions of its pathway, numbered 1..N in both languages, so adding a step
// to the data without updating the table fails the build.
for (const file of files) {
  const p = JSON.parse(readFileSync(join(dataDir, file), "utf8"));
  const overview = p.steps.find((s) => /Overview$/.test(s.specialContent ?? ""));
  if (!overview) continue;
  if (GROUPED_OVERVIEWS.has(overview.specialContent)) continue;
  // "tcaOverview" → TCAOverview.tsx, so match the file name case-insensitively
  const comp = readdirSync(join(root, "src", "components")).find(
    (f) => f.toLowerCase() === `${overview.specialContent}.tsx`.toLowerCase(),
  );
  if (!comp) {
    err(file, `overview component for "${overview.specialContent}" not found`);
    continue;
  }
  const src = readFileSync(join(root, "src", "components", comp), "utf8");
  const blocks = src.split(/\n\s{2}(?:es|en):\s*\[/).slice(1);
  const nums = (b) => [...b.split(/\n\s{2}\],?/)[0].matchAll(/\{\s*n:\s*(\d+),/g)].map((m) => Number(m[1]));
  if (blocks.length < 2) continue; // overview without a row table (e.g. a map)
  const reactions = p.steps.filter((s) => !s.specialContent).length;
  for (const b of blocks.slice(0, 2)) {
    const n = nums(b);
    if (n.length === 0) continue;
    const ok = n.length === reactions && n.every((v, i) => v === i + 1);
    if (!ok) err(`${p.id}`, `${comp} lists rows [${n.join(",")}] but the pathway has ${reactions} reactions`);
  }
}

// carbonLabels need a pathway-level legend (carbonNumbering, en + es) saying what the numbers mean
for (const p of pathways.values()) {
  const labelled = p.steps.some((s) => [...(s.substrates ?? []), ...(s.products ?? [])].some((m) => Array.isArray(m.carbonLabels)));
  if (labelled && !(p.carbonNumbering?.en && p.carbonNumbering?.es)) err(`${p.id}`, "molecules have carbonLabels but the pathway has no carbonNumbering legend (en and es)");
  if (!labelled && p.carbonNumbering) err(`${p.id}`, "carbonNumbering is set but no molecule has carbonLabels");
}

// hormonal regulation facts and allosteric (metabolite / energy) facts → existing pathways / reaction steps
function checkFacts(file, label, requiredText) {
  const src = readFileSync(join(dataDir, file), "utf8");
  for (const block of src.split(/\n\s*\{\s*\n\s*id:/).slice(1)) {
    const id = block.match(/^\s*"([^"]+)"/)?.[1] ?? "?";
    const pid = block.match(/pathwayId:\s*"([^"]+)"/)?.[1];
    const stepIds = (block.match(/stepIds:\s*\[([^\]]*)\]/)?.[1] ?? "").split(",").map((x) => x.trim()).filter(Boolean).map(Number);
    for (const k of requiredText) if (!new RegExp(`\\b${k}:\\s*"[^"]+"`).test(block)) err(`${label} ${id}`, `missing or empty ${k}`);
    const p = byId.get(pid);
    if (!p) {
      err(`${label} ${id}`, `unknown pathwayId "${pid}"`);
      continue;
    }
    for (const sid of stepIds) {
      const s = p.steps.find((x) => x.id === sid);
      if (!s) err(`${label} ${id}`, `stepId ${sid} not found in ${pid}`);
      else if (s.specialContent) err(`${label} ${id}`, `stepId ${sid} in ${pid} is not a reaction step`);
    }
  }
}
checkFacts("regulation.ts", "regulation", []);
checkFacts("allosteric.ts", "allosteric", ["enzyme_es", "regulator_es", "mechanism_es"]);
checkFacts("quizExtra.ts", "quizExtra", ["question_es", "explanation_es"]);

// "Open in EnlaceCraft" (src/lib/enlacecraft.ts) sends each step's structures, plus the cofactors the card
// shows as badges, in a link that EnlaceCraft validates strictly; a step it would refuse must fail here, not in
// a student's browser. Keep these limits in sync with EnlaceCraft's src/io/reactionLink.ts, and the badge
// derivation in sync with src/lib/cofactors.ts.
const EC_SMILES = /^[A-Za-z0-9@+\-[\]()=#$%/.\\*:]+$/;
const EC_LABEL = /^[\p{L}\p{N}'\u2032+\-\u2212(),.]{1,12}$/u;
const COFACTOR_STRUCTURES = JSON.parse(readFileSync(join(dataDir, "shared", "cofactorStructures.json"), "utf8")).structures;
const DRAWN_COFACTOR_NAMES = new Set(["atp", "adp", "nad+", "nadh", "fad", "fadh2", "nadp+", "nadph"]);
const norm = (n) => n.toLowerCase().replace(/\u2082/g, "2").replace(/\u207a/g, "+").trim();
function badgeLabels(s) {
  const sub = [], prod = [];
  if ([...s.substrates, ...s.products].some((m) => DRAWN_COFACTOR_NAMES.has(norm(m.name)))) return { sub, prod };
  const pair = (v, low, high) => {
    if (!v || !Number.isInteger(v)) return;
    if (v > 0) { sub.push(low); prod.push(high); } else { sub.push(high); prod.push(low); }
  };
  if (s.atpBadgeOverride) {
    sub.push(...s.atpBadgeOverride.substrates.map((x) => x.label));
    prod.push(...s.atpBadgeOverride.products.map((x) => x.label));
  } else pair(s.atp_change, "ADP", "ATP");
  pair(s.nadh_change, "NAD\u207a", "NADH");
  pair(s.fadh2_change, "FAD", "FADH\u2082");
  pair(s.nadph_change, "NADP\u207a", "NADPH");
  return { sub, prod };
}
for (const p of pathways.values()) {
  for (const s of p.steps) {
    if (s.specialContent) continue;
    const at = `${p.id} step ${s.id}`;
    const badges = badgeLabels(s);
    for (const [side, extra] of [["substrates", badges.sub], ["products", badges.prod]]) {
      if ((s[side] ?? []).length + extra.length > 8) err(at, `${side}: more than 8 structures (with cofactors) cannot be opened in EnlaceCraft`);
      for (const label of extra) if (!COFACTOR_STRUCTURES[label]) err(at, `no structure for cofactor badge "${label}" in cofactorStructures.json`);
      for (const m of s[side] ?? []) {
        if (m.smiles.length > 2000 || !EC_SMILES.test(m.smiles)) err(at, `${m.name}: SMILES not accepted by EnlaceCraft links`);
        if (m.multiplier && m.multiplier > 1 && !/^\d{1,3}$/.test(String(m.multiplier))) err(at, `${m.name}: multiplier not accepted by EnlaceCraft links`);
        if (m.smiles.includes("*") && m.groupLabel && !EC_LABEL.test(m.groupLabel)) err(at, `${m.name}: groupLabel "${m.groupLabel}" not accepted by EnlaceCraft links`);
      }
    }
  }
}
for (const [label, e] of Object.entries(COFACTOR_STRUCTURES)) {
  if (e.smiles.length > 2000 || !EC_SMILES.test(e.smiles)) err("cofactorStructures.json", `${label}: SMILES not accepted by EnlaceCraft links`);
}

// Pathway map (src/data/shared/connections.json): every pathway has exactly one node, every edge joins two
// nodes and is described in both languages, and nothing sits outside the drawing box (x 0–1000, y −80–640).
{
  const conn = JSON.parse(readFileSync(join(dataDir, "shared", "connections.json"), "utf8"));
  const nodeIds = new Set();
  for (const n of conn.nodes) {
    if (nodeIds.has(n.id)) err("connections.json", `duplicate node "${n.id}"`);
    nodeIds.add(n.id);
    if (!byId.has(n.id)) err("connections.json", `node "${n.id}" is not a pathway`);
    if (!(n.x >= 60 && n.x <= 940 && n.y >= -50 && n.y <= 610)) err("connections.json", `node "${n.id}" is outside the drawing box`);
  }
  for (const id of byId.keys()) if (!nodeIds.has(id)) err("connections.json", `pathway "${id}" has no node`);
  const seenEdges = new Set();
  for (const e of conn.edges) {
    const at = `connections.json ${e.from} -> ${e.to}`;
    if (!nodeIds.has(e.from) || !nodeIds.has(e.to)) err(at, "edge joins an unknown node");
    if (e.from === e.to) err(at, "edge joins a node to itself");
    if (!e.via || !e.via_es) err(at, "needs via and via_es");
    else if (e.via === e.via_es && /[a-z]{4}/i.test(e.via) && !/^[A-Za-z0-9₂⁺ ]+$/.test(e.via)) warnings.push(`${at}: via_es identical to via`);
    const key = [e.from, e.to].sort().join("|");
    if (seenEdges.has(key)) err(at, "duplicate edge between the same two pathways");
    seenEdges.add(key);
  }
  for (const id of nodeIds) if (!conn.edges.some((e) => e.from === id || e.to === id)) err("connections.json", `node "${id}" has no edges`);
}

for (const w of warnings) console.warn(`warning  ${w}`);
for (const e of errors) console.error(`error    ${e}`);
console.log(`\nchecked ${pathways.size} pathways: ${errors.length} error(s), ${warnings.length} warning(s)`);
process.exit(errors.length > 0 || (strict && warnings.length > 0) ? 1 : 0);
