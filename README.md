# Metabolica

An interactive, mobile-first tool for learning metabolic pathways. Each pathway ships as pure data driving a shared explorer UI — step through every reaction, see 2D molecule structures render live, track energy currency as you go, and quiz yourself on enzymes.

## Pathways included

- Glycolysis
- Pyruvate Dehydrogenase Complex (E1–E2–E3, cofactors and regulation)
- Gluconeogenesis
- Pentose Phosphate Pathway
- Glycogen Synthesis (Glycogenesis)
- Glycogenolysis
- Amino Acid Catabolism
- Ketogenesis
- Ketolysis
- TCA Cycle
- Electron Transport Chain / Oxidative Phosphorylation
- NADH Shuttles (malate–aspartate and glycerol-3-phosphate)
- Urea Cycle
- Cori Cycle
- Lipolysis
- Beta-Oxidation
- Fatty Acid Synthesis
- Glyoxylate Cycle (plants, bacteria, fungi)
- Polyol (sorbitol) Pathway
- Cholesterol Synthesis (acetyl-CoA to lanosterol; the remaining ~20 steps to cholesterol are described, not drawn)
- Pyrimidine Synthesis (de novo, to UMP and CTP)
- Purine Catabolism (AMP/GMP to uric acid)

De novo purine synthesis (IMP) and amino-acid-specific pathways are not included yet. The five newest pathways have no carbon numbering and no ΔG°′ values (no source was checked for them).

Adding another pathway is a data-only change — see [Adding a new pathway](#adding-a-new-pathway) below.

## Stack

- React 18 + Vite + TypeScript
- Tailwind CSS (custom "parchment" / "chalkboard" light-dark palettes)
- Zustand for app state (active pathway, step index, quiz mode, language)
- Framer Motion for step transitions
- **smiles-drawer** for rendering 2D molecular structures from SMILES strings
- **vite-plugin-pwa** for installability and offline support
- lucide-react for icons

## Features

- **Step-by-step reaction explorer** — substrates → products, enzyme name, and the ATP/NADH/FADH₂ (and, where relevant, NADPH) delta for every step
- **Quiz mode** — guess the product of a reaction, then answer degree-level questions on that step: compartment, cofactor, which metabolite activates or inhibits the enzyme, and what a poison or deficiency does (rotenone, cyanide, G6PD, thiamine…). Step metadata that would give the answer away stays hidden until the questions are answered or skipped
- **Per-step reference data** — EC number (linked to ExPASy), compartment, cofactors and vitamins, ΔG°′ where a textbook value exists, a clinical note and sources, all as data (see [Step metadata](#step-metadata-and-sources))
- **Energy tracker** — a running ATP/NADH/FADH₂ tally as you move through a pathway; pathways that produce NADPH (like the pentose phosphate pathway) show that too
- **Whole-pathway overview screens** — a one-page, at-a-glance table for each pathway (phases, irreversible/regulated steps, net yield) shown before the step-by-step walkthrough
- **Hormonal regulation screen** — a cross-pathway view of which hormones switch which pathways on/off, toggleable between "by physiological state", "by hormone" and "metabolic" (energy charge, feedback metabolites, kinases such as AMPK and PDK) — see below
- **Cross-pathway search** — a search bar on the home screen matches enzyme and molecule names across every pathway, in either English or Spanish regardless of the app's current display language, and jumps straight to the matching step
- **Spaced review** (`#/review`) — a Leitner ladder over every reaction step: each session mixes due steps with new ones and asks "which enzyme catalyses this reaction?" followed by the step's other questions. A step moves up a box when every question on it is answered correctly (back after 1, 3, 7 and 21 days) and returns to the start on a wrong answer. Progress is kept in this browser's `localStorage` only (key `metabolica-progress-v1`); the home screen shows the number due and a mastered bar per pathway
- **Pathway map** (`#/map`) — how the pathways feed each other (G6P, pyruvate, acetyl-CoA, oxaloacetate, NADPH, the Krebs bicycle…); select a pathway to list what it receives and hands on. Layout and links are data in `src/data/shared/connections.json`, checked by `validate:data`
- **Electron and proton flow** — on the electron transport chain and the NADH shuttles, a button shows each step per pair of electrons: the carriers in order, how many H⁺ are pumped across, taken up for the chemistry, or flow back. It is data (`flow` on a step, checked by `validate:data`) and the button appears only where a step has it
- **Printable study sheet** — "Print study sheet" in a pathway lays out every reaction with its structures, enzyme, EC, compartment, ΔG°′, regulation and clinical note on white, then opens the print dialog (print to PDF for a handout)
- **Sources and data notes** (`#/sources`) — references by pathway, plain statements of what has and has not been checked, and the version, build date and commit
- **Large-screen layout** — the reaction is drawn on one line, with cofactors above and below the arrow and molecules sized to the space; the step list can be hidden (remembered between visits). Narrow screens stack reactants, arrow and products
- **Study lists** — a student or teacher picks the pathways a course needs; the home screen and the spaced review then show only those. A list is shared as a link or a small file, previewed before it is added, and stored only in the browser
- **Easy to move around** — previous / next stay at the bottom of the screen, a swipe changes step on touch screens, tapping a molecule enlarges it, and the home screen groups the pathways and offers to continue where you left off
- **Presentation mode, keyboard shortcuts and deep links** — ←/→ steps, Q quiz, C carbon numbering, P presentation, Esc exits; every screen and step has a shareable `#/…` URL
- **Light/dark theme** — system-preference detection with localStorage persistence
- **English/Spanish i18n** — auto-detected from the browser, toggleable, persisted

## Getting started

```bash
npm install
npm run dev
```

Then open the printed local URL (typically `http://localhost:5173`).

```bash
npm run build          # type-check + production build to /dist
npm run preview        # preview the production build locally
npm run validate:data  # structural checks on src/data (see "Data checks")
npm run validate:balance # atom-balance check of every reaction (Python + RDKit, see "Atom balance")
npm run test:balance    # tests for that checker
npm run check          # validate:data + balance + tests + lint + build — what CI runs
```

## Project structure

```
src/
  data/
    glycolysis.json, tca.json, etc.json, urea.json, cori.json,
    gluconeogenesis.json, lipolysis.json, beta-oxidation.json,
    fatty-acid-synthesis.json, pentose-phosphate.json,
    glycogenesis.json, glycogenolysis.json,
    amino-acid-catabolism.json, ketogenesis.json,
    ketolysis.json, glyoxylate-cycle.json, polyol-pathway.json,
    cholesterol-synthesis.json, pyrimidine-synthesis.json,
    purine-catabolism.json  # one file per pathway — the source of truth for the UI
    pathways.ts          # registry: imports every pathway JSON module
    regulation.ts         # cross-pathway hormone-regulation facts (not a pathway)
  types/
    pathway.ts           # shared Pathway / PathwayStep / Molecule types
    regulation.ts        # RegulationFact type
  store/
    useAppStore.ts       # zustand store: screen, step index, quiz state, language
  hooks/
    useTheme.ts           # system-preference detection + localStorage persistence
    usePwaUpdate.ts        # wraps vite-plugin-pwa's registerSW for offline/update toasts
  lib/
    i18n.ts               # UI copy strings (English/Spanish)
    localize.ts           # helpers that pick the right language field on data objects
    regulationColors.ts    # shared hormone/state color map (RegulationScreen + RegulationChips)
    search.ts               # cross-pathway, bilingual search index + matching
    theme.ts
  components/
    TopBar.tsx
    Home.tsx
    PathwayCard.tsx
    SearchBar.tsx          # controlled search input, home screen
    SearchResults.tsx      # search results list, home screen
    RegulationEntryBanner.tsx  # home-screen entry point into the regulation screen
    RegulationScreen.tsx       # cross-pathway hormone view (state/hormone toggle)
    RegulationChips.tsx        # small in-context "Regulation:" tag on individual steps
    PathwayExplorer.tsx   # generic, data-driven explorer screen
    MoleculeCard.tsx      # name + rendered structure + multiplier badge
    MoleculeStructure.tsx # canvas 2D structure renderer (smiles-drawer)
    EnergyPanel.tsx
    Stat.tsx
    Delta.tsx
    RichText.tsx
    PwaToast.tsx           # offline-ready / update-available prompt
    <Pathway>Overview.tsx # one whole-pathway at-a-glance component per pathway
    ElectronTransportDiagram.tsx
  App.tsx
  main.tsx
  index.css
scripts/
  validate-data.mjs        # structural checks for src/data, run by CI
.github/workflows/ci.yml   # npm ci → validate:data → lint → build
```

`dev-dist/` (the service worker `vite-plugin-pwa` generates in dev mode) and `vite.config.js` / `vite.config.d.ts` are generated files and are git-ignored; don't commit them. (If a stray `vite.config.js` sits next to `vite.config.ts`, Vite loads the `.js` and silently ignores the `.ts` — including the PWA plugin.)

## Step numbering

Two different numbers exist, on purpose:

- **Step `id`** (in the JSON, and what `RegulationFact.stepIds` refers to) — unique per pathway and *includes* the overview/note/diagram cards, so in most pathways the first reaction has id 2.
- **Reaction number** — what students see in the step list, in the "Step n/N" counter, and what descriptions and overview tables mean by "step 3". Only real reaction steps are numbered (the overview, note, diagram and summary cards show `··`), so the first reaction is always 1.

When writing a description that refers to another step, use the reaction number. This matches the `n` column in every `*Overview.tsx` table.

## Molecular structures

Every molecule in a step's `substrates`/`products` arrays carries a `smiles` field. `MoleculeStructure.tsx` parses it with `smiles-drawer` and renders a 2D depiction on a `<canvas>`, themed to match light/dark mode. `MoleculeCard.tsx` wraps that with the molecule's name and, where relevant, a "×2" badge for species that appear twice per turn of a pathway (e.g. everything from G3P onward in glycolysis, since it splits into two three-carbon units at the aldolase step).

Structures are intentionally drawn without stereochemistry (no wedge/dash bonds) to keep them readable at a glance and consistent with how most biochemistry textbooks depict these intermediates. A side effect: true epimers (e.g. ribulose-5-phosphate vs. xylulose-5-phosphate in the pentose phosphate pathway) render identically, since they differ only in spatial arrangement, not connectivity — this is called out in the relevant step's description. If you want stereochemically accurate depictions instead, source stereo-SMILES (e.g. from PubChem or ChEBI) and swap them into the `smiles` fields — no component changes needed.

## Energy currencies

Every step tracks `atp_change`, `nadh_change`, and `fadh2_change`. Most pathways only use these three. A pathway that also produces or consumes NADPH (currently just the pentose phosphate pathway) can set an optional `nadph_change` on the relevant steps — the per-step delta badge and the cumulative energy panel both pick it up automatically and only render it when it's non-zero, so pathways that don't use NADPH are unaffected.

## Adding a new pathway

The whole point of the data-driven architecture: adding a new pathway takes a few steps and touches **no shared component logic** beyond one small, mechanical registration step.

1. Create `src/data/<pathway-id>.json` with the same shape as `glycolysis.json`:

   ```json
   {
     "id": "example",
     "name": "Example Pathway",
     "subtitle": "A → B",
     "color": "#B45309",
     "active": true,
     "steps": [
       {
         "id": 1,
         "name": "...",
         "enzyme": "...",
         "atp_change": 0,
         "nadh_change": 0,
         "fadh2_change": 0,
         "description": "...",
         "substrates": [{ "name": "Acetyl-CoA", "smiles": "CC(=O)SCCNC(=O)CCNC(=O)C(O)C(C)(C)COP(=O)(O)OP(=O)(O)OCC1OC(n2cnc3c(N)ncnc32)C(O)C1OP(=O)(O)O" }],
         "products": [{ "name": "Citrate", "smiles": "OC(=O)CC(O)(CC(=O)O)C(=O)O" }]
       }
     ]
   }
   ```

   Each entry in `substrates`/`products` needs a `name` and a `smiles` string; add an optional `multiplier` (e.g. `2`) for species that appear more than once per turn of the pathway, and an optional `nadph_change` on a step if it produces/consumes NADPH.

   Species should be the form that actually reacts at physiological pH: bicarbonate (`OC(=O)[O-]`) rather than CO₂ for carboxylases (pyruvate carboxylase, ACC, CPS-I), ammonium (`[NH4+]`) rather than NH₃. Where a step spends or makes GTP (PEPCK, succinyl-CoA synthetase) or cleaves ATP to AMP + PPi, set `atpBadgeOverride` so the badges show the real nucleotide; `atp_change` keeps the ATP-equivalent count for the running tally. Reductions that use NADPH (fatty acid synthesis) should set `nadph_change: -1` so the NADPH → NADP⁺ badges appear, even when the pathway hides the energy tracker.

2. In `src/data/pathways.ts`, import the new JSON file and add it to `PATHWAYS`, setting `"active": true`.

3. (Optional, but used by every pathway so far) Add a `"<pathwayId>Overview"` value to the `specialContent` union in `src/types/pathway.ts`, build a `<PathwayName>Overview.tsx` component (copy `GlycolysisOverview.tsx` or `PentosePhosphateOverview.tsx` as a starting point), lazy-import it in `PathwayExplorer.tsx`, and add a matching branch to the `specialContent` switch there. Reference it from the first step of your pathway's JSON with `"specialContent": "<pathwayId>Overview"`.

4. Run `npm run validate:data` (see below) before committing.

`Home.tsx` and `PathwayExplorer.tsx` pick up new pathways automatically — the home screen renders a card for it, and clicking through opens the same step-by-step / quiz-mode / energy-tracker experience already built for every other pathway.

## Data checks

`npm run validate:data` (also run by CI) reads every file in `src/data` and fails on:

- invalid JSON, duplicate pathway or step ids, a pathway JSON that isn't registered in `pathways.ts`;
- a reaction step with no enzyme, substrates/products, SMILES, or Spanish translation (`name_es`, `enzyme_es`, `description_es`), or a `description_es` identical to the English text;
- non-integer `atp_change` outside oxidative phosphorylation, and malformed `atpBadgeOverride`;
- a `RegulationFact` whose `pathwayId` doesn't exist or whose `stepIds` point at a missing step or a non-reaction card;
- a molecule whose `multiplier` changes between two consecutive steps without being listed in `MULTIPLIER_CHANGE_OK` (e.g. 3-phosphoglycerate being ×2 in one step and ×1 in the next).

It also checks the new metadata (EC format, `compartment` values, cofactor and `refs` ids, `transport` steps), that every overview table lists exactly the reaction numbers the pathway has, and that `allosteric.ts` and `quizExtra.ts` point at real reaction steps and have Spanish text.

What it does **not** check is the biochemistry beyond atom balance: correct cofactor, thermodynamics values, enzyme names. Those still need review by someone who knows the pathway.

## Tests

- `npm run test` — unit tests (Vitest): routes, spaced-repetition logic, quiz generation (exactly one correct option, no duplicate labels, no second name for the same enzyme as a wrong answer, in both languages), and the EnlaceCraft links.
- `npm run test:e2e` — Playwright smoke tests against the production build (`npm run build` first): every step of every pathway opens through its deep link with all its structures drawn and no console errors, plus language switch, shortcuts, review session, map, study sheet and sources. First time: `npx playwright install chromium`; set `CHROMIUM_PATH` to use an already installed browser. CI runs both.

## Atom balance

`npm run validate:balance` (`scripts/check-balance.py`, needs `pip install -r scripts/requirements.txt`) parses every SMILES with RDKit and, for each reaction, compares C, N, O, P and S on both sides (hydrogen and charge are ignored, because the SMILES are drawn for display). The difference must close using only what the data leaves implicit: the phosphoryl group moved by ATP↔ADP (`atp_change`), H₂O, Pi, PPi, NH₃ and the thiol of CoA-SH/ACP-SH (the `*` groups standing for the rest of CoA, ACP or UDP are not counted). Free Pi may be released but not taken up, so a phosphorylation whose ATP was forgotten fails. Steps flagged `transport` must have identical molecules on both sides.

Known simplifications live in `scripts/balance-known.json` with a reason (only ATP synthase, which carries the P/O ratio 2.5 as a yield and not a stoichiometry; glycogen is drawn as the last residues of a chain with a "rest of the chain" label), and the checker fails if an entry becomes stale. CO₂ must be drawn as a product or substrate whenever a step releases or fixes it (IDH, α-KGDH, 6-phosphogluconate dehydrogenase, PEPCK, PDH E1…); a step that only balances through an invisible CO₂ fails. `npm run test:balance` runs negative tests so the checker is known to fail when it should.

## Step metadata and sources

Besides the reaction itself, a step can carry: `ec` (string or array), `compartment` (`cytosol`, `matrix`, `inner_membrane`… see `src/lib/compartments.ts`), `transport: true` for carrier steps (substrates = products), `cofactors` (name, Spanish name and vitamin), `dG0prime` (kJ/mol), optionally `dG_cell` with its `dG_source` for the real in-cell value, `clinical` (+ `_es`) and `refs` (ids from `src/data/references.ts`; pathways have their own `refs`). The explorer shows these as chips, a thermodynamics line, a clinical box and a sources line.

**ΔG°′ values** are textbook figures (mainly Lehninger, 8th ed.) and were entered only where the value is well established; steps without a trusted value simply omit the field rather than show a guess. They were **not** cross-checked against eQuilibrator or another database. ΔG in the cell is given only for the erythrocyte steps where the literature reports it (hexokinase, PFK-1, pyruvate kinase). Treat the numbers as a teaching aid and verify before citing them.

## Open in EnlaceCraft

Every reaction step has an "Open in EnlaceCraft" link that opens the structures
drawn in that step, as a one-step reaction, in the
[EnlaceCraft](https://github.com/MycoPixel/enlacecraft) editor. It is a plain
link to `https://enlacecraft.vercel.app/#reaction=<token>`: the token (URL-safe
base64 JSON, in the URL fragment, so nothing goes to a server) carries only each
structure's SMILES, its multiplier as a coefficient and the CoA/ACP text of a
`*` atom, plus the cofactors the card shows as badges (ATP/ADP, NAD⁺/NADH, FAD/FADH₂,
NADP⁺/NADPH, AMP, PPi, GTP/GDP, UTP), drawn from
`src/data/shared/cofactorStructures.json` (flat structures; `check-balance.py` verifies
their atom counts). Carbon numbering, enzyme and energetics are not sent.
Set `VITE_ENLACECRAFT_URL` at build time to point at another deployment. The
link is built in `src/lib/enlacecraft.ts`, and `npm run validate:data` fails if a
step has a molecule EnlaceCraft would refuse (format in EnlaceCraft's README,
"Opening a reaction from a link"). Needs an EnlaceCraft build that includes that
feature.

## Carbon numbering

The **Carbon numbering** button (off by default, shown only on pathways that have the data) draws a tracing number next to each carbon. A molecule can carry `carbonLabels`, one string per carbon atom in the order the carbons appear in its SMILES, and the pathway carries a `carbonNumbering` legend (en/es) saying what the numbers mean. Glycolysis is fully labelled with the position of each carbon in the original glucose, so aldolase shows that DHAP is C1–C3 and G3P is C4–C6, and a label such as `3/4` on a ×2 molecule means one carbon from each triose half (glucose C3 in one, C4 in the other). The Python checker verifies that each label array matches the carbon count and that carbons are conserved across every fully labelled step; the other pathways can be added the same way. Glycogen is drawn as the last residues of a chain with a "rest of the chain" label, and each glucosyl residue is numbered C1–C6 separately.

`npm run validate:traces` goes one step further. [`src/data/shared/canonicalTraces.json`](src/data/shared/canonicalTraces.json) is a table of facts about where specific carbons go (pyruvate's methyl is glucose C1/C6, the CO₂ of pyruvate carboxylase is the one PEP carboxykinase removes, the first-turn CO₂ of the TCA cycle never comes from the acetyl group…). Each fact picks a carbon with a SMARTS pattern, so it does not depend on SMILES order, and the checker requires the label the fact expects. Facts are marked `textbook` or `mechanism` (derived, review first). The table is rendered for review in [`docs/canonical-carbon-traces.md`](docs/canonical-carbon-traces.md); the generator is `scripts/build_canonical_traces.py`, and after editing it run `python3 scripts/build_canonical_traces.py && python3 scripts/check-canonical-traces.py --write-doc docs/canonical-carbon-traces.md`. The table and the labels share an author, so this catches slips and drift, not a shared misunderstanding.

## Metabolic regulation

`src/data/allosteric.ts` holds `AllostericFact`s (type in `src/types/regulation.ts`): controls that come from the cell's own metabolites and energy state rather than from a hormone, tagged `energy`, `metabolite` or `covalent`. Each has a regulator, an effect (`activates` / `inhibits`), a mechanism in both languages and `stepIds`, so it appears as a "Metabolic control:" chip under the enzyme and in the "Metabolic" view of the regulation screen. Keep one fact per direction of effect (activators and inhibitors separate), because the quiz builds its answers from them.

## Search

`src/lib/search.ts` builds a flat index, once, of every "real" reaction step across every pathway (overview/note/diagram steps are skipped, since they have no single enzyme or molecule list to match against). Each indexed entry carries both the English and Spanish name for its enzyme and every substrate/product — so `searchSteps(query)` matches against all of them regardless of which language the query is typed in or which language the UI is currently showing. Matching is case-insensitive and accent-insensitive (`normalizeSearchText` strips diacritics), so typing "glucogeno" without the accent still finds "Glucógeno".

The home screen (`Home.tsx`) owns the query state: below two characters it shows the normal pathway grid, at two or more it swaps to `SearchResults.tsx`, a flat list of matches — each one a pathway-colored row showing the localized step/enzyme name, with the specific matched term shown as a small badge whenever that term isn't already visible (e.g. searching a Spanish molecule name while the UI is in English). Tapping a result calls a new store action, `openPathwayAtStep(pathwayId, stepIndex)`, which jumps directly into that pathway's explorer already positioned on the matching step, out of quiz mode.

## Hormonal regulation

Alongside the per-pathway explorer, `RegulationScreen.tsx` is a second, deliberately different kind of view: not a reaction sequence, but a cross-pathway map of which hormones (insulin, glucagon, epinephrine, cortisol) switch which pathways on and off. It's reachable from a distinct banner on the home screen (`RegulationEntryBanner.tsx`), not from the pathway grid, since it isn't itself a pathway.

The data lives in `src/data/regulation.ts` as a flat list of `RegulationFact` objects (`src/types/regulation.ts`) — each one a single "hormone X does Y to enzyme Z in pathway W" fact, tagged with which physiological state(s) it applies to. The screen reads that one list two different ways, toggleable by the person:

- **By state** — Fed / Fasting / Exercise-Stress — what's turned on and off as a group
- **By hormone** — Insulin / Glucagon / Epinephrine / Cortisol — everything one hormone touches, across every pathway

Each fact links back to its actual pathway (by `pathwayId`, matching a `Pathway.id` in `src/data/pathways.ts`) and can jump straight into that pathway's full step-by-step explorer. Only pathways with a genuinely hormone-regulated committed step are included — a few in the app (the TCA cycle, oxidative phosphorylation, the Cori cycle, the pentose phosphate pathway, ketolysis) are mainly controlled by substrate availability or energy charge rather than by these four hormones, so they're intentionally left out of this dataset rather than force-fit.

To add a new regulation fact: add an entry to the `REGULATION_FACTS` array in `src/data/regulation.ts` — no component changes needed, same data-driven shape as the rest of the app.

**In-context chips.** A `RegulationFact` can optionally carry `stepIds` — the id(s) of the specific step(s) in that pathway's own JSON it attaches to (e.g. PFK-1's facts point at glycolysis step id 4, which is reaction 3 — see [Step numbering](#step-numbering)). Wherever a fact has `stepIds`, `PathwayExplorer.tsx` shows a small "Regulation:" chip row right under that step's enzyme name (`RegulationChips.tsx`) — tapping a chip expands its one-sentence mechanism inline, with a link back to the full RegulationScreen. Facts describing an overall/composite flux rather than one exact modeled reaction (e.g. "muscle proteolysis" in amino acid catabolism) simply omit `stepIds` — they still show up in the full cross-pathway screen, just without an in-context chip anywhere.

## PWA (installable, offline-capable)

The app is a full PWA via `vite-plugin-pwa`:

- **Installable** — a manifest (generated from `vite.config.ts`, not a static file) lets people add it to their home screen / install it as a standalone app on desktop, Android, and iOS.
- **Offline after first visit** — Workbox precaches the built app shell (JS/CSS/HTML/icons), so the app opens and works with no network once it's been loaded once. Google Fonts are cached separately at runtime (stylesheet: stale-while-revalidate; font files: cache-first).
- **Auto-updating** — `registerType: "autoUpdate"` installs new versions in the background with no interruption. `PwaToast.tsx` shows a small, dismissible prompt for the two moments worth surfacing: "ready to use offline" (first install) and "new version available — reload to get it" (since the open tab keeps running the old JS until it reloads, even after the new service worker has taken over).

Icons live in `public/` (`icon-192.png`, `icon-512.png`, `maskable-icon-512.png`, `apple-touch-icon.png`, `favicon.ico`) — simple placeholder art in the app's brand teal. Swap these for real branding whenever you like; nothing else needs to change, since `vite.config.ts` just references these filenames.

PWA features only activate in a production build — `npm run dev` doesn't register a service worker by default. To test installability and offline behavior locally:

```bash
npm run build
npm run preview
```

Then open the preview URL, check Application → Service Workers / Manifest in devtools, and try DevTools' "Offline" network throttling or an actual airplane-mode reload.

## Deploying

This is a static Vite app — `npm run build` outputs a `dist/` folder that deploys as-is to Vercel, Netlify, GitHub Pages, or any static host.
