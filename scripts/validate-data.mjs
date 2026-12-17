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
  "gluconeogenesis:8:Glyceraldehyde-3-phosphate", // only one of the two G3P is isomerised to DHAP
]);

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

// regulation facts → existing pathways / reaction steps
const reg = readFileSync(join(dataDir, "regulation.ts"), "utf8");
for (const block of reg.split(/\n\s*\{\s*\n\s*id:/).slice(1)) {
  const id = block.match(/^\s*"([^"]+)"/)?.[1] ?? "?";
  const pid = block.match(/pathwayId:\s*"([^"]+)"/)?.[1];
  const stepIds = (block.match(/stepIds:\s*\[([^\]]*)\]/)?.[1] ?? "").split(",").map((x) => x.trim()).filter(Boolean).map(Number);
  const p = byId.get(pid);
  if (!p) {
    err(`regulation ${id}`, `unknown pathwayId "${pid}"`);
    continue;
  }
  for (const sid of stepIds) {
    const s = p.steps.find((x) => x.id === sid);
    if (!s) err(`regulation ${id}`, `stepId ${sid} not found in ${pid}`);
    else if (s.specialContent) err(`regulation ${id}`, `stepId ${sid} in ${pid} is not a reaction step`);
  }
}

for (const w of warnings) console.warn(`warning  ${w}`);
for (const e of errors) console.error(`error    ${e}`);
console.log(`\nchecked ${pathways.size} pathways: ${errors.length} error(s), ${warnings.length} warning(s)`);
process.exit(errors.length > 0 || (strict && warnings.length > 0) ? 1 : 0);
