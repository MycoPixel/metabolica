import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight, ChevronLeft, Eye, EyeOff, CheckCircle2, XCircle, Plus, Zap, Hash, Waves, ExternalLink, Link2, Copy, Maximize2, Map as MapIcon, Printer } from "lucide-react";
import { lazy, Suspense, useEffect, useMemo } from "react";
import type { Pathway, PathwayStep } from "../types/pathway";
import { useAppStore } from "../store/useAppStore";
import { t } from "../lib/i18n";
import { lStepName, lEnzyme, lDescription, lMoleculeName, lPathwayName } from "../lib/localize";
import MoleculeCard from "./MoleculeCard";
import CofactorBadgeChip from "./CofactorBadgeChip";
import { getCofactorBadges } from "../lib/cofactors";
import Delta from "./Delta";
import EnergyPanel from "./EnergyPanel";
import RichText from "./RichText";
import RegulationChips from "./RegulationChips";
import AllostericChips from "./AllostericChips";
import ExtraQuiz from "./ExtraQuiz";
import { useProgressStore } from "../store/useProgressStore";
import { buildExtraQuestions } from "../lib/quiz";
import { enlaceCraftUrl, reactionSmiles } from "../lib/enlacecraft";
import CopyButton from "./CopyButton";
import StepMeta from "./StepMeta";
import StepNotes from "./StepNotes";
import FlowPanel from "./FlowPanel";
import { REGULATION_FACTS } from "../data/regulation";
import { ALLOSTERIC_FACTS } from "../data/allosteric";

const ElectronTransportDiagram = lazy(() => import("./ElectronTransportDiagram"));
const ATPYieldSummary = lazy(() => import("./ATPYieldSummary"));
const GlycolysisOverview = lazy(() => import("./GlycolysisOverview"));
const GluconeogenesisOverview = lazy(() => import("./GluconeogenesisOverview"));
const TCAOverview = lazy(() => import("./TCAOverview"));
const UreaOverview = lazy(() => import("./UreaOverview"));
const CoriOverview = lazy(() => import("./CoriOverview"));
const LipolysisOverview = lazy(() => import("./LipolysisOverview"));
const BetaOxidationOverview = lazy(() => import("./BetaOxidationOverview"));
const FattyAcidSynthesisOverview = lazy(() => import("./FattyAcidSynthesisOverview"));
const PentosePhosphateOverview = lazy(() => import("./PentosePhosphateOverview"));
const GlycogenesisOverview = lazy(() => import("./GlycogenesisOverview"));
const GlycogenolysisOverview = lazy(() => import("./GlycogenolysisOverview"));
const AminoAcidOverview = lazy(() => import("./AminoAcidOverview"));
const KetogenesisOverview = lazy(() => import("./KetogenesisOverview"));
const KetolysisOverview = lazy(() => import("./KetolysisOverview"));

function SpecialContentFallback() {
  return <div className="h-16 rounded-xl border border-dashed border-parchment-border dark:border-chalkboard-border" />;
}

const COLOR = {
  substrateLight: "#0D6E63",
  substrateDark: "#3FCFB6",
  atpLight: "#B4552E",
  atpDark: "#E08A5B",
};

function productLabel(s: PathwayStep, lang: "en" | "es") {
  return s.products.map((m) => lMoleculeName(m, lang)).join(" + ");
}

// Fisher–Yates: unlike sort(() => Math.random() - 0.5), every ordering is
// equally likely.
function shuffle<T>(items: readonly T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function PathwayExplorer({ pathway, isDark }: { pathway: Pathway; isDark: boolean }) {
  const steps = useMemo(() => pathway.steps ?? [], [pathway.steps]);
  // Reaction numbering: only real reaction steps get a number, so "step 3" in a
  // description or overview table matches the number shown in the list.
  // Overview / note / diagram / summary cards stay unnumbered.
  const reactionNumbers = useMemo(() => {
    let n = 0;
    return steps.map((s) => (s.specialContent ? null : ++n));
  }, [steps]);
  const reactionTotal = reactionNumbers.filter((n) => n !== null).length;
  const stepIndex = useAppStore((s) => s.stepIndex);
  const quizMode = useAppStore((s) => s.quizMode);
  const revealed = useAppStore((s) => s.revealed);
  const guessResult = useAppStore((s) => s.guessResult);
  const goToStep = useAppStore((s) => s.goToStep);
  const nextStep = useAppStore((s) => s.nextStep);
  const prevStep = useAppStore((s) => s.prevStep);
  const toggleQuizMode = useAppStore((s) => s.toggleQuizMode);
  const showCarbons = useAppStore((s) => s.showCarbons);
  const toggleCarbons = useAppStore((s) => s.toggleCarbons);
  const showFlow = useAppStore((s) => s.showFlow);
  const toggleFlow = useAppStore((s) => s.toggleFlow);
  const presentMode = useAppStore((s) => s.presentMode);
  const togglePresentMode = useAppStore((s) => s.togglePresentMode);
  const submitGuess = useAppStore((s) => s.submitGuess);
  const openMap = useAppStore((s) => s.openMap);
  const printing = useAppStore((s) => s.printing);
  const setPrinting = useAppStore((s) => s.setPrinting);
  const recordAnswer = useProgressStore((s) => s.answer);
  const endSitting = useProgressStore((s) => s.endSitting);
  const lang = useAppStore((s) => s.lang);

  const step = steps[stepIndex];

  // A new step (or leaving quiz mode) starts a fresh sitting for the spaced-review record.
  useEffect(() => {
    endSitting();
  }, [pathway.id, stepIndex, quizMode, endSitting]);

  const substrateColor = isDark ? COLOR.substrateDark : COLOR.substrateLight;
  const atpColor = isDark ? COLOR.atpDark : COLOR.atpLight;

  const cofactorBadges = useMemo(
    () => (step ? getCofactorBadges(step) : { substrateBadges: [], productBadges: [] }),
    [step]
  );

  const totals = useMemo(() => {
    const slice = steps.slice(0, stepIndex + 1);
    const atp = slice.reduce((s, x) => s + x.atp_change, 0);
    const nadh = slice.reduce((s, x) => s + x.nadh_change, 0);
    const fadh2 = slice.reduce((s, x) => s + x.fadh2_change, 0);
    const nadph = slice.reduce((s, x) => s + (x.nadph_change ?? 0), 0);
    const consumed = slice.reduce((s, x) => s + (x.atp_change < 0 ? -x.atp_change : 0), 0);
    const produced = slice.reduce((s, x) => s + (x.atp_change > 0 ? x.atp_change : 0), 0);
    return { atp, nadh, fadh2, nadph, consumed, produced };
  }, [steps, stepIndex]);

  // Facts from the cross-pathway regulation dataset that attach to this
  // exact step (matched by pathway id + step id, set via stepIds in
  // src/data/regulation.ts) — usually empty, since only a handful of
  // rate-limiting steps across the app are hormonally regulated.
  const stepRegulationFacts = useMemo(() => {
    if (!step) return [];
    return REGULATION_FACTS.filter((f) => f.pathwayId === pathway.id && f.stepIds?.includes(step.id));
  }, [pathway.id, step]);

  // Metabolite / energy-charge controls (src/data/allosteric.ts), matched the same way.
  const stepAllostericFacts = useMemo(() => {
    if (!step) return [];
    return ALLOSTERIC_FACTS.filter((f) => f.pathwayId === pathway.id && f.stepIds?.includes(step.id));
  }, [pathway.id, step]);

  // Link that opens this step's structures in EnlaceCraft (null for special/overview cards).
  const enlaceCraftHref = useMemo(() => (step ? enlaceCraftUrl(step) : null), [step]);
  const smilesText = useMemo(() => (step ? reactionSmiles(step) : null), [step]);

  // The "Carbon numbering" button only appears for pathways whose data carries carbonLabels.
  const hasCarbonLabels = useMemo(
    () => steps.some((s) => [...s.substrates, ...s.products].some((m) => m.carbonLabels?.length)),
    [steps]
  );

  // The "Electron and proton flow" button only appears for pathways whose steps carry `flow` data.
  const hasFlow = useMemo(() => steps.some((s) => s.flow), [steps]);

  // Degree-level extra questions (compartment, cofactor, allosteric control,
  // poisons/deficiencies). Only built while quiz mode is on.
  const extraQuestions = useMemo(
    () => (quizMode && step ? buildExtraQuestions(step, pathway, lang) : []),
    [quizMode, step, pathway, lang]
  );

  // Three multiple-choice options for quiz mode: the correct product set
  // for this step plus two distractors drawn from other REACTION steps'
  // product sets in the same pathway (non-reaction steps like the ETC
  // diagram/summary have no products and are excluded), order shuffled
  // per step. Multi-product steps (e.g. aldolase's two trioses) are
  // guessed as one combined answer.
  const productOptions = useMemo(() => {
    if (!step || step.products.length === 0) return [];
    // Distractors must have a label different from the correct answer (and
    // from each other) — several pathways reuse the same product in more
    // than one step (e.g. G3P in glycolysis), which would otherwise produce
    // two identical-looking options.
    const seen = new Set([productLabel(step, lang)]);
    const distractors = shuffle(
      steps.filter((s) => !s.specialContent && s.id !== step.id && s.products.length > 0)
    )
      .filter((s) => {
        const label = productLabel(s, lang);
        if (seen.has(label)) return false;
        seen.add(label);
        return true;
      })
      .slice(0, 2);
    return shuffle([step, ...distractors]).map((s) => ({
      key: s.id,
      correct: s.id === step.id,
      label: productLabel(s, lang),
    }));
  }, [step, steps, lang]);

  if (!step) return null;

  const hasApproximateCarbons = [...step.substrates, ...step.products].some((m) => m.approximateCarbons);

  return (
    <div
      className={`max-w-6xl mx-auto px-4 sm:px-8 py-6 lg:grid lg:gap-6 ${
        pathway.hideEnergyTracker ? "lg:grid-cols-[220px_1fr]" : "lg:grid-cols-[220px_1fr_300px]"
      }`}
    >
      {/* DESKTOP: left step list */}
      <div className="hidden lg:block">
        <div className="text-[0.68rem] uppercase tracking-wider font-mono mb-3 text-parchment-soft dark:text-chalkboard-soft">
          {t(lang, "reactionSequence")}
        </div>
        <div className="flex flex-col gap-1">
          {steps.map((s, i) => (
            <button
              key={s.id}
              onClick={() => goToStep(i)}
              aria-current={i === stepIndex ? "step" : undefined}
              className={`text-left px-3 py-2 rounded-lg transition-colors text-[0.82rem] border ${
                i === stepIndex
                  ? "bg-parchment-alt border-parchment-border dark:bg-chalkboard-alt dark:border-chalkboard-border text-parchment-ink dark:text-chalkboard-ink"
                  : "border-transparent text-parchment-soft dark:text-chalkboard-soft"
              }`}
            >
              <span className="font-mono text-[0.68rem] mr-1.5 text-substrate dark:text-substrate-dark">
                {reactionNumbers[i] !== null ? String(reactionNumbers[i]).padStart(2, "0") : "··"}
              </span>
              <span className="block leading-snug">{lStepName(s, lang)}</span>
            </button>
          ))}
        </div>
      </div>

      {/* CENTER */}
      <div>
        {/* progress */}
        <div className="flex items-center gap-3 mb-5">
          <div
            role="progressbar"
            aria-label={t(lang, "progressLabel")}
            aria-valuemin={1}
            aria-valuemax={steps.length}
            aria-valuenow={stepIndex + 1}
            className="flex-1 h-1.5 rounded-full overflow-hidden bg-parchment-alt dark:bg-chalkboard-alt"
          >
            <motion.div
              className="h-full rounded-full bg-substrate dark:bg-substrate-dark"
              animate={{ width: `${((stepIndex + 1) / steps.length) * 100}%` }}
              transition={{ duration: 0.4, ease: "easeInOut" }}
            />
          </div>
          <span className="font-mono text-xs text-parchment-soft dark:text-chalkboard-soft">
            {reactionNumbers[stepIndex] !== null
              ? `${t(lang, "step")} ${reactionNumbers[stepIndex]}/${reactionTotal}`
              : ""}
          </span>
        </div>

        {/* header row */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-[0.68rem] uppercase tracking-wider font-mono text-substrate dark:text-substrate-dark">
              {lPathwayName(pathway, lang)}
            </div>
            <AnimatePresence mode="wait">
              <motion.h2
                key={step.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.25 }}
                className="font-display text-xl font-bold mt-0.5 text-parchment-ink dark:text-chalkboard-ink"
              >
                {lStepName(step, lang)}
              </motion.h2>
            </AnimatePresence>
          </div>

          <div className="flex items-center gap-2 flex-wrap justify-end">
          {hasCarbonLabels && !step.specialContent && (
            <button
              onClick={toggleCarbons}
              aria-pressed={showCarbons}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition text-sm ${
                showCarbons
                  ? "bg-substrate dark:bg-substrate-dark text-white"
                  : "bg-parchment-alt dark:bg-chalkboard-alt text-parchment-soft dark:text-chalkboard-soft"
              }`}
            >
              <Hash size={14} />
              {t(lang, "carbonNumbering")}
            </button>
          )}
          {hasFlow && !step.specialContent && (
            <button
              onClick={toggleFlow}
              aria-pressed={showFlow}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition text-sm ${
                showFlow
                  ? "bg-substrate dark:bg-substrate-dark text-white"
                  : "bg-parchment-alt dark:bg-chalkboard-alt text-parchment-soft dark:text-chalkboard-soft"
              }`}
            >
              <Waves size={14} />
              {t(lang, "flowMode")}
            </button>
          )}
          <button
            onClick={toggleQuizMode}
            aria-pressed={quizMode}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition text-sm ${
              quizMode
                ? "bg-atp dark:bg-atp-dark text-white"
                : "bg-parchment-alt dark:bg-chalkboard-alt text-parchment-soft dark:text-chalkboard-soft"
            }`}
          >
            {quizMode ? <Eye size={14} /> : <EyeOff size={14} />}
            {quizMode ? t(lang, "quizMode") : t(lang, "studyMode")}
          </button>
          <button
            onClick={togglePresentMode}
            aria-pressed={presentMode}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition text-sm ${
              presentMode
                ? "bg-substrate dark:bg-substrate-dark text-white"
                : "bg-parchment-alt dark:bg-chalkboard-alt text-parchment-soft dark:text-chalkboard-soft"
            }`}
          >
            <Maximize2 size={14} />
            {t(lang, "presentMode")}
          </button>
          <button
            onClick={() => setPrinting(true)}
            disabled={printing}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full transition text-sm bg-parchment-alt dark:bg-chalkboard-alt text-parchment-soft dark:text-chalkboard-soft"
          >
            <Printer size={14} />
            {printing ? t(lang, "sheetPreparing") : t(lang, "sheetPrint")}
          </button>
          <button
            onClick={() => openMap(pathway.id)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full transition text-sm bg-parchment-alt dark:bg-chalkboard-alt text-parchment-soft dark:text-chalkboard-soft"
          >
            <MapIcon size={14} />
            {t(lang, "mapTitle")}
          </button>
          </div>
        </div>

        {/* reaction card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.3 }}
            className="rounded-2xl p-5 mb-4 border bg-parchment-surface border-parchment-border dark:bg-chalkboard-surface dark:border-chalkboard-border"
          >
            {step.specialContent === "diagram" ? (
              <>
                <Suspense fallback={<SpecialContentFallback />}>
                  <ElectronTransportDiagram lang={lang} />
                </Suspense>
                <p className="text-sm leading-relaxed text-parchment-soft dark:text-chalkboard-soft">
                  <RichText text={lDescription(step, lang)} />
                </p>
              </>
            ) : step.specialContent === "summary" ? (
              <>
                <p className="text-sm leading-relaxed mb-4 text-parchment-soft dark:text-chalkboard-soft">
                  <RichText text={lDescription(step, lang)} />
                </p>
                <Suspense fallback={<SpecialContentFallback />}>
                  <ATPYieldSummary lang={lang} />
                </Suspense>
              </>
            ) : step.specialContent === "glycolysisOverview" ? (
              <>
                <p className="text-sm leading-relaxed mb-4 text-parchment-soft dark:text-chalkboard-soft">
                  <RichText text={lDescription(step, lang)} />
                </p>
                <Suspense fallback={<SpecialContentFallback />}>
                  <GlycolysisOverview lang={lang} />
                </Suspense>
              </>
            ) : step.specialContent === "gluconeogenesisOverview" ? (
              <>
                <p className="text-sm leading-relaxed mb-4 text-parchment-soft dark:text-chalkboard-soft">
                  <RichText text={lDescription(step, lang)} />
                </p>
                <Suspense fallback={<SpecialContentFallback />}>
                  <GluconeogenesisOverview lang={lang} />
                </Suspense>
              </>
            ) : step.specialContent === "tcaOverview" ? (
              <>
                <p className="text-sm leading-relaxed mb-4 text-parchment-soft dark:text-chalkboard-soft">
                  <RichText text={lDescription(step, lang)} />
                </p>
                <Suspense fallback={<SpecialContentFallback />}>
                  <TCAOverview lang={lang} />
                </Suspense>
              </>
            ) : step.specialContent === "ureaOverview" ? (
              <>
                <p className="text-sm leading-relaxed mb-4 text-parchment-soft dark:text-chalkboard-soft">
                  <RichText text={lDescription(step, lang)} />
                </p>
                <Suspense fallback={<SpecialContentFallback />}>
                  <UreaOverview lang={lang} />
                </Suspense>
              </>
            ) : step.specialContent === "coriOverview" ? (
              <>
                <p className="text-sm leading-relaxed mb-4 text-parchment-soft dark:text-chalkboard-soft">
                  <RichText text={lDescription(step, lang)} />
                </p>
                <Suspense fallback={<SpecialContentFallback />}>
                  <CoriOverview lang={lang} />
                </Suspense>
              </>
            ) : step.specialContent === "lipolysisOverview" ? (
              <>
                <p className="text-sm leading-relaxed mb-4 text-parchment-soft dark:text-chalkboard-soft">
                  <RichText text={lDescription(step, lang)} />
                </p>
                <Suspense fallback={<SpecialContentFallback />}>
                  <LipolysisOverview lang={lang} />
                </Suspense>
              </>
            ) : step.specialContent === "betaOxidationOverview" ? (
              <>
                <p className="text-sm leading-relaxed mb-4 text-parchment-soft dark:text-chalkboard-soft">
                  <RichText text={lDescription(step, lang)} />
                </p>
                <Suspense fallback={<SpecialContentFallback />}>
                  <BetaOxidationOverview lang={lang} />
                </Suspense>
              </>
            ) : step.specialContent === "fattyAcidSynthesisOverview" ? (
              <>
                <p className="text-sm leading-relaxed mb-4 text-parchment-soft dark:text-chalkboard-soft">
                  <RichText text={lDescription(step, lang)} />
                </p>
                <Suspense fallback={<SpecialContentFallback />}>
                  <FattyAcidSynthesisOverview lang={lang} />
                </Suspense>
              </>
            ) : step.specialContent === "pentosePhosphateOverview" ? (
              <>
                <p className="text-sm leading-relaxed mb-4 text-parchment-soft dark:text-chalkboard-soft">
                  <RichText text={lDescription(step, lang)} />
                </p>
                <Suspense fallback={<SpecialContentFallback />}>
                  <PentosePhosphateOverview lang={lang} />
                </Suspense>
              </>
            ) : step.specialContent === "glycogenesisOverview" ? (
              <>
                <p className="text-sm leading-relaxed mb-4 text-parchment-soft dark:text-chalkboard-soft">
                  <RichText text={lDescription(step, lang)} />
                </p>
                <Suspense fallback={<SpecialContentFallback />}>
                  <GlycogenesisOverview lang={lang} />
                </Suspense>
              </>
            ) : step.specialContent === "glycogenolysisOverview" ? (
              <>
                <p className="text-sm leading-relaxed mb-4 text-parchment-soft dark:text-chalkboard-soft">
                  <RichText text={lDescription(step, lang)} />
                </p>
                <Suspense fallback={<SpecialContentFallback />}>
                  <GlycogenolysisOverview lang={lang} />
                </Suspense>
              </>
            ) : step.specialContent === "aminoAcidOverview" ? (
              <>
                <p className="text-sm leading-relaxed mb-4 text-parchment-soft dark:text-chalkboard-soft">
                  <RichText text={lDescription(step, lang)} />
                </p>
                <Suspense fallback={<SpecialContentFallback />}>
                  <AminoAcidOverview lang={lang} />
                </Suspense>
              </>
            ) : step.specialContent === "ketogenesisOverview" ? (
              <>
                <p className="text-sm leading-relaxed mb-4 text-parchment-soft dark:text-chalkboard-soft">
                  <RichText text={lDescription(step, lang)} />
                </p>
                <Suspense fallback={<SpecialContentFallback />}>
                  <KetogenesisOverview lang={lang} />
                </Suspense>
              </>
            ) : step.specialContent === "ketolysisOverview" ? (
              <>
                <p className="text-sm leading-relaxed mb-4 text-parchment-soft dark:text-chalkboard-soft">
                  <RichText text={lDescription(step, lang)} />
                </p>
                <Suspense fallback={<SpecialContentFallback />}>
                  <KetolysisOverview lang={lang} />
                </Suspense>
              </>
            ) : step.specialContent === "note" ? (
              <p className="text-sm leading-relaxed text-parchment-soft dark:text-chalkboard-soft">
                <RichText text={lDescription(step, lang)} />
              </p>
            ) : (
              <>
                {/* molecule flow */}
                <div className="flex items-center gap-3 flex-wrap mb-5">
                  <div className="flex items-center gap-2 flex-wrap">
                    {step.substrates.map((m, i) => (
                      <div key={m.name} className="flex items-center gap-2">
                        {i > 0 && <Plus size={14} className="text-parchment-soft dark:text-chalkboard-soft" />}
                        <MoleculeCard molecule={m} color={substrateColor} isDark={isDark} lang={lang} />
                      </div>
                    ))}
                    {cofactorBadges.substrateBadges.map((b, i) => (
                      <div key={`cof-sub-${b.label}`} className="flex items-center gap-2">
                        {(step.substrates.length > 0 || i > 0) && (
                          <Plus size={14} className="text-parchment-soft dark:text-chalkboard-soft" />
                        )}
                        <CofactorBadgeChip badge={b} isDark={isDark} />
                      </div>
                    ))}
                  </div>

                  <ChevronRight size={20} className="text-parchment-soft dark:text-chalkboard-soft shrink-0" />

                  {quizMode && !revealed && productOptions.length > 0 ? (
                    <div className="flex flex-col gap-2">
                      <span className="text-xs text-parchment-soft dark:text-chalkboard-soft">
                        {t(lang, "guessProduct")}
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {productOptions.map((opt) => (
                          <button
                            key={opt.key}
                            onClick={() => {
                              submitGuess(opt.correct);
                              if (step) recordAnswer(pathway.id, step.id, opt.correct);
                            }}
                            className="text-xs px-2.5 py-1.5 rounded-full border bg-parchment-surface border-parchment-border dark:bg-chalkboard-surface dark:border-chalkboard-border text-parchment-ink dark:text-chalkboard-ink"
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 flex-wrap">
                      {step.products.map((m, i) => (
                        <div key={m.name} className="flex items-center gap-2">
                          {i > 0 && <Plus size={14} className="text-parchment-soft dark:text-chalkboard-soft" />}
                          <MoleculeCard molecule={m} color={atpColor} isDark={isDark} lang={lang} />
                        </div>
                      ))}
                      {cofactorBadges.productBadges.map((b, i) => (
                        <div key={`cof-prod-${b.label}`} className="flex items-center gap-2">
                          {(step.products.length > 0 || i > 0) && (
                            <Plus size={14} className="text-parchment-soft dark:text-chalkboard-soft" />
                          )}
                          <CofactorBadgeChip badge={b} isDark={isDark} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {showFlow && step.flow && <FlowPanel flow={step.flow} lang={lang} />}

                {showCarbons && hasCarbonLabels && pathway.carbonNumbering && (
                  <p className="text-[0.72rem] mb-4 -mt-3 text-parchment-soft dark:text-chalkboard-soft">
                    <Hash size={11} className="inline -mt-0.5 mr-1 text-substrate dark:text-substrate-dark" />
                    {lang === "es" ? pathway.carbonNumbering.es : pathway.carbonNumbering.en}
                  </p>
                )}

                {hasApproximateCarbons && (
                  <p className="text-[0.72rem] italic mb-5 -mt-3 text-parchment-soft dark:text-chalkboard-soft">
                    {t(lang, "approxCarbonNote")}
                  </p>
                )}

                {/* enzyme — always shown, not part of the quiz */}
                <div className="flex items-center gap-2 mb-4 px-3 py-2 rounded-xl bg-parchment-alt dark:bg-chalkboard-alt">
                  <Zap size={15} className="text-nadh dark:text-nadh-dark" />
                  <span className="text-sm font-semibold text-parchment-ink dark:text-chalkboard-ink">
                    {lEnzyme(step, lang)}
                  </span>
                </div>

                {(() => {
                  const details = (
                    <>
                      <StepMeta step={step} lang={lang} />
                      <RegulationChips facts={stepRegulationFacts} lang={lang} />
                      <AllostericChips facts={stepAllostericFacts} lang={lang} />
                    </>
                  );
                  if (!quizMode) return details;
                  if (extraQuestions.length > 0)
                    return (
                      <ExtraQuiz
                        key={`${pathway.id}:${step.id}:${lang}`}
                        questions={extraQuestions}
                        lang={lang}
                        onAnswer={(_, correct) => recordAnswer(pathway.id, step.id, correct)}
                      >
                        {details}
                      </ExtraQuiz>
                    );
                  return revealed ? details : null;
                })()}

                {revealed && guessResult && (
                  <div
                    role="status"
                    className={`flex items-center gap-1.5 mb-4 text-sm ${
                      guessResult === "correct" ? "text-substrate dark:text-substrate-dark" : "text-atp dark:text-atp-dark"
                    }`}
                  >
                    {guessResult === "correct" ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
                    {guessResult === "correct" ? t(lang, "correct") : t(lang, "incorrect")}
                  </div>
                )}

                {(!quizMode || revealed) && (
                  <p className="text-sm leading-relaxed text-parchment-soft dark:text-chalkboard-soft">
                    <RichText text={lDescription(step, lang)} />
                  </p>
                )}

                {(!quizMode || revealed) && <StepNotes step={step} pathway={pathway} lang={lang} />}

                {(!quizMode || revealed) && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {enlaceCraftHref && (
                      <a
                        href={enlaceCraftHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm bg-parchment-alt dark:bg-chalkboard-alt text-parchment-soft dark:text-chalkboard-soft hover:text-parchment-ink dark:hover:text-chalkboard-ink transition"
                      >
                        <ExternalLink size={14} />
                        {t(lang, "openInEnlaceCraft")}
                      </a>
                    )}
                    <CopyButton
                      icon={<Link2 size={14} />}
                      label={t(lang, "copyLink")}
                      copiedLabel={t(lang, "copied")}
                      getText={() => window.location.href}
                    />
                    {smilesText && (
                      <CopyButton
                        icon={<Copy size={14} />}
                        label={t(lang, "copySmiles")}
                        copiedLabel={t(lang, "copied")}
                        getText={() => smilesText}
                      />
                    )}
                  </div>
                )}

                {!pathway.hideEnergyTracker && (
                  <div className="flex gap-4 mt-4 pt-4 border-t border-parchment-border dark:border-chalkboard-border">
                    <Delta label="ATP" value={step.atp_change} colorClass="text-atp dark:text-atp-dark" />
                    <Delta label="NADH" value={step.nadh_change} colorClass="text-nadh dark:text-nadh-dark" />
                    <Delta label="FADH₂" value={step.fadh2_change} colorClass="text-fadh2 dark:text-fadh2-dark" />
                    {!!step.nadph_change && (
                      <Delta label="NADPH" value={step.nadph_change} colorClass="text-nadph dark:text-nadph-dark" />
                    )}
                  </div>
                )}
              </>
            )}
          </motion.div>
        </AnimatePresence>

        {/* nav buttons */}
        <div className="flex gap-3">
          <button
            onClick={prevStep}
            disabled={stepIndex === 0}
            className="flex-1 flex items-center justify-center gap-1.5 py-3 rounded-xl font-medium transition disabled:opacity-35 bg-parchment-alt dark:bg-chalkboard-alt text-parchment-ink dark:text-chalkboard-ink"
          >
            <ChevronLeft size={18} /> {t(lang, "previous")}
          </button>
          <button
            onClick={() => nextStep(steps.length - 1)}
            disabled={stepIndex === steps.length - 1}
            className="flex-1 flex items-center justify-center gap-1.5 py-3 rounded-xl font-medium transition disabled:opacity-35 bg-substrate dark:bg-substrate-dark text-white"
          >
            {t(lang, "next")} <ChevronRight size={18} />
          </button>
        </div>

        <p className="hidden lg:block mt-3 text-center text-[0.7rem] font-mono text-parchment-soft dark:text-chalkboard-soft">
          {t(lang, "shortcutsHint")}
        </p>

        {/* MOBILE energy tracker */}
        {!pathway.hideEnergyTracker && (
          <div className="lg:hidden mt-5">
            <EnergyPanel totals={totals} lang={lang} />
          </div>
        )}
      </div>

      {/* DESKTOP energy panel */}
      {!pathway.hideEnergyTracker && (
        <div className="hidden lg:block">
          <EnergyPanel totals={totals} lang={lang} />
        </div>
      )}
    </div>
  );
}
