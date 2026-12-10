import {
  QUESTION_FAMILIES,
  ROADMAP_ORDER,
  TOPICS_BANK,
  Tier,
} from "@/data/gateData";
import { FORMULA_WALL } from "@/data/gateExtendedData";
import { ComputedSubject, ComputedTopic } from "@/lib/gateCalculations";

export type TopicStatus = "not_started" | "in_progress" | "completed" | "revised";

export interface TopicProgress {
  status: TopicStatus;
  pyqSolved: boolean;
  confidence: 1 | 2 | 3;
}

export interface SubjectTracking {
  hoursLogged: number;
  pyqPassCount: number;
  notes: string;
}

export type PlanMode =
  | "custom_cd_parsing_opt_toc"
  | "balanced_all"
  | "tier_a_80plus";

export interface PlanConfig {
  startDate: string; // YYYY-MM-DD
  dailyHours: number;
  mode: PlanMode;
}

export interface UserProgressState {
  topicProgress: Record<string, TopicProgress>;
  subjectTracking: Record<string, SubjectTracking>;
  completedSubtopics: string[]; // `${topicId}::${subtopic}`
  practicedFamilies: number[];
  masteredFormulas: string[];
  completedDays: number[];
  completedGaDays?: number[];
  completedDrillDays?: number[];
  planConfig: PlanConfig;
  scopeAppliedV2?: boolean;
}

export const CUSTOM_SKIPPED_TOPIC_IDS = new Set([
  "CD-51",
  "CD-52",
  "CD-53",
  "CD-54",
  "CD-55",
  "TOC-46",
  "TOC-49",
]);

export const CUSTOM_OPTIONAL_TOC_IDS = new Set([
  "TOC-45", // DFA/NFA/regex, minimisation
  "TOC-47", // Closure properties & language classes
  "TOC-48", // Turing machines, decidability, Rice's theorem
]);

const PREREQ_TOPIC_SEQUENCE = [
  // Digital Logic
  "DL-21", "DL-24", "DL-20", "DL-22", "DL-23",
  // DBMS (ER -> Keys/Normalisation -> Relational Algebra -> SQL -> Transactions -> File Org/B+ Trees)
  "DBMS-68", "DBMS-63", "DBMS-66", "DBMS-64", "DBMS-65", "DBMS-67",
  // Compiler
  "CD-51", "CD-50", "CD-52", "CD-53", "CD-54", "CD-55",
  // GA
  "GA-01", "GA-02", "GA-03", "GA-04", "GA-05", "GA-06", "GA-07",
  // COA
  "COA-28", "COA-27", "COA-29", "COA-26", "COA-25", "COA-30", "COA-31",
  // PDS (C pointers/recursion -> Scope -> Linked lists -> Stack/Queue -> Trees -> DS complexity -> Hashing)
  "PDS-32", "PDS-34", "PDS-36", "PDS-35", "PDS-33", "PDS-38", "PDS-37",
  // Engg Maths
  "EM-10", "EM-09", "EM-08", "EM-13", "EM-11", "EM-12",
  // Discrete Maths
  "DM-17", "DM-16", "DM-18", "DM-19", "DM-15", "DM-14",
  // OS
  "OS-62", "OS-57", "OS-56", "OS-58", "OS-59", "OS-60", "OS-61",
  // Networks
  "CN-71", "CN-69", "CN-74", "CN-72", "CN-70", "CN-73",
  // Algorithms
  "ALGO-39", "ALGO-40", "ALGO-42", "ALGO-41", "ALGO-43", "ALGO-44",
  // TOC
  "TOC-45", "TOC-49", "TOC-46", "TOC-47", "TOC-48",
];

const PREREQ_ORDER_INDEX = new Map<string, number>(
  PREREQ_TOPIC_SEQUENCE.map((id, idx) => [id, idx])
);

export function sortTopicIdsByPrereq(topicIds: string[]): string[] {
  return Array.from(new Set(topicIds)).sort(
    (a, b) =>
      (PREREQ_ORDER_INDEX.get(a) ?? 999) - (PREREQ_ORDER_INDEX.get(b) ?? 999)
  );
}

export type TopicScopeTag = "core" | "optional" | "skipped";

export function getTopicScopeTag(
  topicId: string,
  mode: PlanMode
): TopicScopeTag {
  if (mode !== "custom_cd_parsing_opt_toc") return "core";
  if (CUSTOM_SKIPPED_TOPIC_IDS.has(topicId)) return "skipped";
  if (CUSTOM_OPTIONAL_TOC_IDS.has(topicId)) return "optional";
  return "core";
}

export const DEFAULT_PLAN_CONFIG: PlanConfig = {
  startDate: "2026-12-07",
  dailyHours: 8,
  mode: "custom_cd_parsing_opt_toc",
};

export const DEFAULT_USER_PROGRESS: UserProgressState = {
  topicProgress: {},
  subjectTracking: {},
  completedSubtopics: [],
  practicedFamilies: [],
  masteredFormulas: [],
  completedDays: [],
  completedGaDays: [],
  completedDrillDays: [],
  planConfig: DEFAULT_PLAN_CONFIG,
  scopeAppliedV2: true,
};

export function getTopicProgress(
  state: UserProgressState,
  topicId: string
): TopicProgress {
  return (
    state.topicProgress[topicId] ?? {
      status: "not_started",
      pyqSolved: false,
      confidence: 1,
    }
  );
}

export function getSubjectTracking(
  state: UserProgressState,
  subjectId: string
): SubjectTracking {
  return (
    state.subjectTracking[subjectId] ?? {
      hoursLogged: 0,
      pyqPassCount: 0,
      notes: "",
    }
  );
}

export interface SubjectCompletionSummary {
  subjectId: string;
  totalTopics: number;
  completedTopics: number;
  revisedTopics: number;
  inProgressTopics: number;
  tierATotal: number;
  tierACompleted: number;
  pyqSolvedTopics: number;
  marksUnlocked: number;
  inProgressMarks: number;
  totalAvgMarks: number;
  completionPct: number;
  hoursLogged: number;
  prepHours: number;
}

export function getSubjectCompletion(
  subject: ComputedSubject,
  topics: ComputedTopic[],
  state: UserProgressState
): SubjectCompletionSummary {
  const subTopics = topics.filter((t) => t.subjectName === subject.name);
  let completedTopics = 0;
  let revisedTopics = 0;
  let inProgressTopics = 0;
  let tierATotal = 0;
  let tierACompleted = 0;
  let pyqSolvedTopics = 0;
  let marksUnlocked = 0;
  let inProgressMarks = 0;
  let weightedPct = 0;

  for (const t of subTopics) {
    const p = getTopicProgress(state, t.id);
    if (t.tier === "A") tierATotal += 1;
    if (p.pyqSolved) pyqSolvedTopics += 1;

    if (p.status === "revised") {
      revisedTopics += 1;
      completedTopics += 1;
      if (t.tier === "A") tierACompleted += 1;
      marksUnlocked += t.estMarksPerYear;
      weightedPct += t.shareOfSubject;
    } else if (p.status === "completed") {
      completedTopics += 1;
      if (t.tier === "A") tierACompleted += 1;
      marksUnlocked += t.estMarksPerYear;
      weightedPct += t.shareOfSubject;
    } else if (p.status === "in_progress") {
      inProgressTopics += 1;
      inProgressMarks += t.estMarksPerYear;
      weightedPct += t.shareOfSubject * 0.4;
    }
  }

  const tracking = getSubjectTracking(state, subject.id);

  return {
    subjectId: subject.id,
    totalTopics: subTopics.length,
    completedTopics,
    revisedTopics,
    inProgressTopics,
    tierATotal,
    tierACompleted,
    pyqSolvedTopics,
    marksUnlocked: Number(marksUnlocked.toFixed(2)),
    inProgressMarks: Number(inProgressMarks.toFixed(2)),
    totalAvgMarks: Number(subject.avgMarks.toFixed(1)),
    completionPct: Math.min(100, Math.round(weightedPct * 100)),
    hoursLogged: tracking.hoursLogged,
    prepHours: subject.prepHours,
  };
}

export interface OverallReadiness {
  marksUnlocked: number;
  inProgressMarks: number;
  completedTopics: number;
  revisedTopics: number;
  totalTopics: number;
  tierACompleted: number;
  tierATotal: number;
  pyqSolvedTopics: number;
  totalHoursLogged: number;
  totalEstimatedHours: number;
  practicedFamiliesCount: number;
  masteredFormulasCount: number;
  overallPct: number;
}

export function getOverallReadiness(
  subjects: ComputedSubject[],
  topics: ComputedTopic[],
  state: UserProgressState
): OverallReadiness {
  let marksUnlocked = 0;
  let inProgressMarks = 0;
  let completedTopics = 0;
  let revisedTopics = 0;
  let tierACompleted = 0;
  let tierATotal = 0;
  let pyqSolvedTopics = 0;
  let totalHoursLogged = 0;
  let totalEstimatedHours = 0;

  for (const s of subjects) {
    const sum = getSubjectCompletion(s, topics, state);
    marksUnlocked += sum.marksUnlocked;
    inProgressMarks += sum.inProgressMarks;
    completedTopics += sum.completedTopics;
    revisedTopics += sum.revisedTopics;
    tierACompleted += sum.tierACompleted;
    tierATotal += sum.tierATotal;
    pyqSolvedTopics += sum.pyqSolvedTopics;
    totalHoursLogged += sum.hoursLogged;
    totalEstimatedHours += s.prepHours;
  }

  return {
    marksUnlocked: Number(marksUnlocked.toFixed(1)),
    inProgressMarks: Number(inProgressMarks.toFixed(1)),
    completedTopics,
    revisedTopics,
    totalTopics: topics.length,
    tierACompleted,
    tierATotal,
    pyqSolvedTopics,
    totalHoursLogged: Number(totalHoursLogged.toFixed(1)),
    totalEstimatedHours,
    practicedFamiliesCount: state.practicedFamilies.length,
    masteredFormulasCount: state.masteredFormulas.length,
    overallPct:
      topics.length > 0 ? Math.round((completedTopics / topics.length) * 100) : 0,
  };
}

export interface StudyRecommendation {
  primarySubject: ComputedSubject;
  primaryPhase: string;
  reason: string;
  nextTopics: ComputedTopic[];
  inProgressTopics: ComputedTopic[];
  dailyGaPending: boolean;
  gaSampleTopic: ComputedTopic | null;
  pendingFormulasCount: number;
  pendingFamiliesCount: number;
  suggestedDayNumber: number;
}

export function getNextStudyRecommendation(
  subjects: ComputedSubject[],
  topics: ComputedTopic[],
  state: UserProgressState
): StudyRecommendation {
  const mode = state.planConfig.mode;
  const byShort = new Map(subjects.map((s) => [s.shortName, s]));

  const isTopicDone = (id: string) => {
    const st = getTopicProgress(state, id).status;
    return st === "completed" || st === "revised";
  };

  const isTopicAllowed = (t: ComputedTopic, includeOptional: boolean) => {
    const scope = getTopicScopeTag(t.id, mode);
    if (scope === "skipped") return false;
    if (scope === "optional" && !includeOptional) return false;
    return true;
  };

  // In-progress topics first (finish what you started)
  const inProgressTopics = topics
    .filter(
      (t) =>
        isTopicAllowed(t, true) &&
        getTopicProgress(state, t.id).status === "in_progress"
    )
    .sort((a, b) => b.estMarksPerYear - a.estMarksPerYear);

  // Check GA daily status
  const gaTopics = topics.filter((t) => t.shortSubject === "GA");
  const incompleteGa = gaTopics.filter((t) => !isTopicDone(t.id));

  // Walk ROADMAP_ORDER: core Tier A first -> core Tier B/C -> optional TOC (DFA, Closure, Decidability)
  let chosenStep = ROADMAP_ORDER[0];
  let chosenSubject = byShort.get(chosenStep.shortName) ?? subjects[0];
  let chosenTier: Tier | "ANY" = "A";
  let chosenIncludeOptional = false;
  let found = false;

  // Pass 1: Core Tier A
  for (const step of ROADMAP_ORDER) {
    const subj = byShort.get(step.shortName);
    if (!subj) continue;
    const incomplete = topics.filter(
      (t) =>
        t.subjectName === subj.name &&
        t.tier === "A" &&
        isTopicAllowed(t, false) &&
        !isTopicDone(t.id)
    );
    if (incomplete.length > 0) {
      chosenStep = step;
      chosenSubject = subj;
      chosenTier = "A";
      found = true;
      break;
    }
  }

  // Pass 2: Core Tier B/C
  if (!found) {
    for (const step of ROADMAP_ORDER) {
      const subj = byShort.get(step.shortName);
      if (!subj) continue;
      const incomplete = topics.filter(
        (t) =>
          t.subjectName === subj.name &&
          isTopicAllowed(t, false) &&
          !isTopicDone(t.id)
      );
      if (incomplete.length > 0) {
        chosenStep = step;
        chosenSubject = subj;
        chosenTier = "ANY";
        found = true;
        break;
      }
    }
  }

  // Pass 3: Optional TOC (DFA, Closure, Decidability) if time permits
  if (!found && mode === "custom_cd_parsing_opt_toc") {
    const tocSubj = byShort.get("TOC");
    if (tocSubj) {
      const incompleteOpt = topics.filter(
        (t) =>
          t.subjectName === tocSubj.name &&
          getTopicScopeTag(t.id, mode) === "optional" &&
          !isTopicDone(t.id)
      );
      if (incompleteOpt.length > 0) {
        chosenStep = {
          order: 11,
          phase: "Optional Bonus (If Time Left)",
          shortName: "TOC",
        };
        chosenSubject = tocSubj;
        chosenTier = "A";
        chosenIncludeOptional = true;
        found = true;
      }
    }
  }

  let nextTopics = topics
    .filter((t) => {
      if (t.subjectName !== chosenSubject.name) return false;
      if (!isTopicAllowed(t, chosenIncludeOptional)) return false;
      if (isTopicDone(t.id)) return false;
      if (chosenTier === "A") return t.tier === "A";
      return true;
    })
    .sort(
      (a, b) =>
        (PREREQ_ORDER_INDEX.get(a.id) ?? 999) -
        (PREREQ_ORDER_INDEX.get(b.id) ?? 999)
    );

  let reason = "";
  if (!found) {
    chosenSubject = subjects.find((s) => s.id === "PDS") ?? subjects[0];
    chosenStep = {
      order: 0,
      phase: "Revision & Full Mocks",
      shortName: chosenSubject.shortName,
    };
    nextTopics = topics
      .filter(
        (t) =>
          isTopicAllowed(t, true) &&
          getTopicProgress(state, t.id).status !== "revised"
      )
      .sort((a, b) => b.estMarksPerYear - a.estMarksPerYear)
      .slice(0, 4);
    reason =
      nextTopics.length > 0
        ? "All target concepts in your plan are complete! Mark high-yield Tier A topics as Revised and run full-length mocks."
        : "Every target concept is marked Revised! Drill the 36-Formula Wall and run timed 180-min mocks.";
  } else if (chosenIncludeOptional) {
    reason =
      "Core plan complete (~88.6 marks)! Since you have time, pick up the 3 high-ROI optional TOC topics in order: DFA -> Closure Properties -> Decidability (+5.4m).";
  } else if (chosenTier === "A") {
    reason =
      mode === "custom_cd_parsing_opt_toc" && chosenSubject.id === "CD"
        ? "Custom Scope: Focus ONLY on Compiler Parsing (FIRST/FOLLOW, LL(1), LR/SLR/LALR/CLR = 1.8m) and skip the rest of Compiler Design."
        : `Topper ROI Rule: ${chosenStep.phase} — finish all Tier A concepts in ${chosenSubject.shortName} (${chosenSubject.roi.toFixed(2)} marks/10h) before moving to Tier B.`;
  } else {
    reason = `All core Tier A concepts done! Sweeping remaining Tier B/C concepts in ${chosenSubject.shortName} before optional TOC / mocks.`;
  }

  const subjectFormulas = FORMULA_WALL.filter(
    (f) => f.subjectId === chosenSubject.id
  );
  const pendingFormulasCount = subjectFormulas.filter(
    (f) => !state.masteredFormulas.includes(f.id)
  ).length;

  const subjectFamilies = QUESTION_FAMILIES.filter(
    (q) => q.subject === chosenSubject.shortName
  );
  const pendingFamiliesCount = subjectFamilies.filter(
    (q) => !state.practicedFamilies.includes(q.id)
  ).length;

  const todayISO = getLocalTodayISO();
  const diffDays = diffCalendarDays(state.planConfig.startDate, todayISO);
  const suggestedDayNumber =
    diffDays < 0 ? 1 : diffDays >= 60 ? 60 : diffDays + 1;

  return {
    primarySubject: chosenSubject,
    primaryPhase: chosenStep.phase,
    reason,
    nextTopics: nextTopics.slice(0, 4),
    inProgressTopics: inProgressTopics.slice(0, 3),
    dailyGaPending: incompleteGa.length > 0,
    gaSampleTopic: incompleteGa[0] ?? gaTopics[0] ?? null,
    pendingFormulasCount,
    pendingFamiliesCount,
    suggestedDayNumber,
  };
}

// ============================================================================
// 60-DAY MASTER STUDY PLAN GENERATOR (PREREQUISITE-ORDERED PER SUBJECT)
// ============================================================================

export type PlanPhaseId =
  | "Phase 1: Quick Wins"
  | "Phase 2: Foundation + ROI"
  | "Phase 3: High Score, Heavy"
  | "Phase 4: Selective Polish & PYQs"
  | "Phase 5: Final Mock & Formula Lock-In";

export interface StudyDayTask {
  day: number;
  dateStr: string;
  displayDate: string;
  phase: PlanPhaseId;
  subjectShort: string;
  subjectId: string;
  title: string;
  topicIds: string[];
  focusNote: string;
  dailyGaTask: string;
  drillOrMockTask: string;
  targetHours: number;
  projectedCumulativeMarks: number;
  isMockDay: boolean;
  isOptionalDay?: boolean;
}

interface DayBlueprint {
  phase: PlanPhaseId;
  subjectShort: string;
  subjectId: string;
  title: string;
  topicIds: string[];
  focusNote: string;
  dailyGaTask: string;
  drillOrMockTask: string;
  projectedCumulativeMarks: number;
  isMockDay?: boolean;
  isOptionalDay?: boolean;
}

/**
 * Custom 60-Day Blueprint (Strict Intra-Subject Prerequisite Sequence):
 * - Compiler Design: ONLY Parsing (CD-50, 1.8m) — skip rest of CD
 * - TOC: Skipped from core; ONLY DFA (TOC-45) -> Closure (TOC-47) -> Decidability (TOC-48) on Days 49-50 if time left (+5.4m)
 * - Every subject strictly orders foundational topics BEFORE dependent topics.
 */
const CUSTOM_60_DAY_BLUEPRINT: DayBlueprint[] = [
  // PHASE 1: DAYS 1-11 (Quick Wins: DL 5.0 + DBMS 6.4 + CD Parsing 1.8 + GA 15.0 = 28.2m)
  {
    phase: "Phase 1: Quick Wins",
    subjectShort: "Digital Logic",
    subjectId: "DL",
    title: "1. Number Systems, Logic Gates & K-Map Simplification",
    topicIds: ["DL-21", "DL-24", "DL-20"],
    focusNote:
      "Foundation first: Binary/2's complement & universal NAND/NOR gates -> 4-var K-map & prime implicants.",
    dailyGaTask: "30m GA: Grammar & Sentence Completion (GA-01) — 15 Qs",
    drillOrMockTask: "Family #4 (K-Map SOP 90s) + Formulas DL-F1, DL-F2",
    projectedCumulativeMarks: 2.5,
  },
  {
    phase: "Phase 1: Quick Wins",
    subjectShort: "Digital Logic",
    subjectId: "DL",
    title: "2. Combinational (MUX/Adders) -> Sequential Circuits (FFs/Counters/FSM)",
    topicIds: ["DL-22", "DL-23"],
    focusNote:
      "Builds on K-maps & gates: MUX/decoder/full-adder design -> Flip-flop excitation, Mod-N & Johnson counters.",
    dailyGaTask: "30m GA: Comprehension & Para-jumbles (GA-02) — 10 Qs",
    drillOrMockTask: "Family #5 (Counter sequence 120s) + Formula DL-F3 + 10-yr DL PYQs",
    projectedCumulativeMarks: 5.0,
  },
  {
    phase: "Phase 1: Quick Wins",
    subjectShort: "DBMS",
    subjectId: "DBMS",
    title: "1. ER Model -> Functional Dependencies, Keys & Normalisation (3NF/BCNF)",
    topicIds: ["DBMS-68", "DBMS-63"],
    focusNote:
      "Schema foundation first: ER-to-table mapping -> X+ closures, candidate keys & lossless 3NF/BCNF decomposition.",
    dailyGaTask: "30m GA: Percent, Ratio, Profit-Loss (GA-03) — 12 Qs",
    drillOrMockTask: "Family #28 (BCNF 150s) + ER reduction & Key closure drills",
    projectedCumulativeMarks: 7.4,
  },
  {
    phase: "Phase 1: Quick Wins",
    subjectShort: "DBMS",
    subjectId: "DBMS",
    title: "2. Relational Algebra & Calculus -> SQL Queries (Joins/Group By/NULL)",
    topicIds: ["DBMS-66", "DBMS-64"],
    focusNote:
      "Query theory before syntax: Relational algebra operators & query equivalence -> SQL joins, GROUP BY, HAVING & NULL.",
    dailyGaTask: "30m GA: Time, Speed, Distance & Pipes (GA-04) — 12 Qs",
    drillOrMockTask: "Family #30 (SQL 120s) + Formula DBMS-F2 + Relational Algebra bounds",
    projectedCumulativeMarks: 9.4,
  },
  {
    phase: "Phase 1: Quick Wins",
    subjectShort: "DBMS",
    subjectId: "DBMS",
    title: "3. Transactions (Serializability/2PL) -> File Org & B/B+ Trees",
    topicIds: ["DBMS-65", "DBMS-67"],
    focusNote:
      "Concurrency & storage layer: Precedence graph/2PL -> Blocking factor, block counts & B+ tree order.",
    dailyGaTask: "30m GA: Series, Counting & Mensuration (GA-05) — 10 Qs",
    drillOrMockTask: "Families #29, #31 + Formulas DBMS-F1, DBMS-F3",
    projectedCumulativeMarks: 11.4,
  },
  {
    phase: "Phase 1: Quick Wins",
    subjectShort: "Compiler",
    subjectId: "CD",
    title: "1. Compiler (Parsing Only): CFGs, Left Recursion, FIRST/FOLLOW & LL(1)",
    topicIds: ["CD-50"],
    focusNote:
      "Top-down prerequisite first: Ambiguity, left recursion/factoring, FIRST & FOLLOW sets -> LL(1) table conflicts.",
    dailyGaTask: "30m GA: Seating, Venn & Syllogisms (GA-06) — 10 Qs",
    drillOrMockTask: "Family #21 (FIRST/FOLLOW 150s) + Formula CD-F1",
    projectedCumulativeMarks: 12.3,
  },
  {
    phase: "Phase 1: Quick Wins",
    subjectShort: "Compiler",
    subjectId: "CD",
    title: "2. Compiler (Parsing Only): Bottom-Up LR(0), SLR, LALR & CLR(1)",
    topicIds: ["CD-50"],
    focusNote:
      "Builds on FIRST/FOLLOW: LR(0) items, SLR/LALR/CLR tables & SR/RR conflict checks. Skip rest of CD!",
    dailyGaTask: "30m GA: Spatial Folding & Cubes (GA-07) — 10 Qs",
    drillOrMockTask: "15 GATE LR/SLR/LALR/CLR Parsing PYQs timed",
    projectedCumulativeMarks: 13.2,
  },
  {
    phase: "Phase 1: Quick Wins",
    subjectShort: "GA",
    subjectId: "GA",
    title: "1. General Aptitude: Grammar Foundation -> Comprehension & Para-Jumbles",
    topicIds: ["GA-01", "GA-02"],
    focusNote:
      "Lock in 6.8 marks of Verbal: sentence grammar elimination first, then passage inference & para-jumbles.",
    dailyGaTask: "Full Verbal Timed Set (20 Qs in 25 min)",
    drillOrMockTask: "Family #36 (Grammar/Para-jumble 60s)",
    projectedCumulativeMarks: 20.0,
  },
  {
    phase: "Phase 1: Quick Wins",
    subjectShort: "GA",
    subjectId: "GA",
    title: "2. General Aptitude: Arithmetic Proportions -> Rates -> Series/Counting",
    topicIds: ["GA-03", "GA-04", "GA-05"],
    focusNote:
      "Percent/ratio/profit-loss -> Time-speed-distance/work/pipes -> Series, nCr counting & mensuration.",
    dailyGaTask: "Full Quant Timed Set (20 Qs in 30 min)",
    drillOrMockTask: "Family #35 (Word problems 75s) + Formulas GA-F1..GA-F3",
    projectedCumulativeMarks: 25.9,
  },
  {
    phase: "Phase 1: Quick Wins",
    subjectShort: "GA",
    subjectId: "GA",
    title: "3. Analytical & Spatial Reasoning + 10-Yr GA PYQ Sweep",
    topicIds: ["GA-06", "GA-07"],
    focusNote:
      "Venn diagrams, seating puzzles, paper folding & cube nets — aim for 15/15 accuracy.",
    dailyGaTask: "2 Back-to-Back 15-Mark GA Sectionals (20 min each)",
    drillOrMockTask: "Verify 100% completion of all 7 GA concepts",
    projectedCumulativeMarks: 28.2,
  },
  {
    phase: "Phase 1: Quick Wins",
    subjectShort: "DBMS",
    subjectId: "DBMS",
    title: "Phase 1 Checkpoint Mock (28-Mark Quick-Wins Test) & Error Log",
    topicIds: ["DL-20", "DBMS-63", "CD-50", "GA-03"],
    focusNote:
      "Test GA + DL + DBMS + CD Parsing under strict timing. Log every mistake for Day 18 re-solve.",
    dailyGaTask: "Included in Phase 1 55-min Sectional Test",
    drillOrMockTask: "Phase 1 Checkpoint Mock (28 marks) + Error Log setup",
    projectedCumulativeMarks: 28.2,
    isMockDay: true,
  },

  // PHASE 2: DAYS 12-28 (Foundation + ROI: COA 10.0 + PDS 12.8 + EM 6.2 = +29.0 -> 57.2m)
  {
    phase: "Phase 2: Foundation + ROI",
    subjectShort: "COA",
    subjectId: "COA",
    title: "1. ISA, Addressing Modes & Computer Arithmetic (IEEE-754/Booth)",
    topicIds: ["COA-28", "COA-27"],
    focusNote:
      "ISA prerequisites first: Instruction formats, expanding opcodes, addressing modes & IEEE-754 1/8/23 float.",
    dailyGaTask: "20m GA Daily Maintenance (3 Quant + 2 Verbal Qs)",
    drillOrMockTask: "Family #3 (IEEE-754 90s) + Formula COA-F3",
    projectedCumulativeMarks: 30.9,
  },
  {
    phase: "Phase 2: Foundation + ROI",
    subjectShort: "COA",
    subjectId: "COA",
    title: "2. Control Unit / Datapath -> Instruction Pipelining (Hazards & CPI)",
    topicIds: ["COA-29", "COA-26"],
    focusNote:
      "Builds on ISA: Hardwired/microprogrammed control -> Pipeline stages, RAW/WAR/WAW stalls & speedup.",
    dailyGaTask: "20m GA Daily Maintenance (5 Mixed Qs)",
    drillOrMockTask: "Family #2 (Pipeline CPI 150s) + Formula COA-F2",
    projectedCumulativeMarks: 33.9,
  },
  {
    phase: "Phase 2: Foundation + ROI",
    subjectShort: "COA",
    subjectId: "COA",
    title: "3. Cache Memory: Direct/Set-Associative Mapping, Tag Bits & AMAT",
    topicIds: ["COA-25"],
    focusNote:
      "Builds on address formats: Byte/block offsets, index/tag bits, LRU/FIFO & multi-level AMAT.",
    dailyGaTask: "20m GA Daily Maintenance (5 Mixed Qs)",
    drillOrMockTask: "Family #1 (Cache bits/AMAT 120s) + Formula COA-F1",
    projectedCumulativeMarks: 36.4,
  },
  {
    phase: "Phase 2: Foundation + ROI",
    subjectShort: "COA",
    subjectId: "COA",
    title: "4. I/O (Interrupts, DMA) -> Secondary Storage & Disk Access Time",
    topicIds: ["COA-30", "COA-31"],
    focusNote:
      "System bus & storage: Programmed/Interrupt I/O, DMA cycle stealing -> Disk seek + half-rotation + transfer.",
    dailyGaTask: "20m GA Daily Maintenance (5 Mixed Qs)",
    drillOrMockTask: "15 COA Mixed PYQs (ISA + Pipeline + Cache + Disk)",
    projectedCumulativeMarks: 38.2,
  },
  {
    phase: "Phase 2: Foundation + ROI",
    subjectShort: "COA",
    subjectId: "COA",
    title: "5. COA Speed Drill & Mixed Numerical Mastery",
    topicIds: ["COA-28", "COA-26", "COA-25"],
    focusNote:
      "COA never dropped below 9 marks! Solve 20 pure COA PYQs under 2 mins per question.",
    dailyGaTask: "20m GA Daily Maintenance (5 Mixed Qs)",
    drillOrMockTask: "20-Q Timed COA Drill + COA Formula Wall lock-in",
    projectedCumulativeMarks: 38.2,
  },
  {
    phase: "Phase 2: Foundation + ROI",
    subjectShort: "PDS",
    subjectId: "PDS",
    title: "1. C Foundations: Pointers, 1D/2D Arrays & Pointer Arithmetic",
    topicIds: ["PDS-32"],
    focusNote:
      "C core first: Memory layout, char/int pointers, double pointers & a[i] = *(a+i) address math.",
    dailyGaTask: "20m GA Daily Maintenance (5 Mixed Qs)",
    drillOrMockTask: "Formula PDS-F3 + 12 C Pointer & Array Tracing PYQs",
    projectedCumulativeMarks: 40.1,
  },
  {
    phase: "Phase 2: Foundation + ROI",
    subjectShort: "PDS",
    subjectId: "PDS",
    title: "2. C Recursion Call Stack Tracing -> Scope & Parameter Passing",
    topicIds: ["PDS-32", "PDS-34"],
    focusNote:
      "Recursion call stacks first, then static/dynamic scope & call-by-value/ref semantics + Error Log Re-solve #1.",
    dailyGaTask: "20m GA Daily Maintenance (5 Mixed Qs)",
    drillOrMockTask: "Family #12 (C output tracing 150s) + 15 Recursion PYQs",
    projectedCumulativeMarks: 43.3,
  },
  {
    phase: "Phase 2: Foundation + ROI",
    subjectShort: "PDS",
    subjectId: "PDS",
    title: "3. Linear Data Structures: Linked Lists -> Stacks & Queues",
    topicIds: ["PDS-36", "PDS-35"],
    focusNote:
      "Pointer DS foundation first: Linked list reversal & cycle detection -> Postfix eval & circular queue.",
    dailyGaTask: "20m GA Daily Maintenance (5 Mixed Qs)",
    drillOrMockTask: "15 Stack/Queue/Linked-List GATE PYQs",
    projectedCumulativeMarks: 46.1,
  },
  {
    phase: "Phase 2: Foundation + ROI",
    subjectShort: "PDS",
    subjectId: "PDS",
    title: "4. Trees: Traversals, Reconstruction, BST & Catalan Counts",
    topicIds: ["PDS-33"],
    focusNote:
      "Builds on recursion & queues/stacks: Pre/Post+Inorder reconstruction, BST ops & Catalan counts.",
    dailyGaTask: "20m GA Daily Maintenance (5 Mixed Qs)",
    drillOrMockTask: "Family #13 (Tree questions 150s) + Formula PDS-F1",
    projectedCumulativeMarks: 48.7,
  },
  {
    phase: "Phase 2: Foundation + ROI",
    subjectShort: "PDS",
    subjectId: "PDS",
    title: "5. AVL Trees, Binary Heaps, DS Complexity & Hashing",
    topicIds: ["PDS-38", "PDS-37"],
    focusNote:
      "Advanced DS: AVL min nodes, O(n) build-heap, union-find -> Hashing load factor & linear/quadratic probing.",
    dailyGaTask: "20m GA Daily Maintenance (5 Mixed Qs)",
    drillOrMockTask: "Family #14 (Hashing 120s) + Formula PDS-F2 + Heap/AVL PYQs",
    projectedCumulativeMarks: 51.0,
  },
  {
    phase: "Phase 2: Foundation + ROI",
    subjectShort: "PDS",
    subjectId: "PDS",
    title: "6. PDS Marathon PYQ Drill (C Tracing + Trees + Hashing)",
    topicIds: ["PDS-32", "PDS-33", "PDS-37"],
    focusNote:
      "PDS swings up to 16 marks — solve 25 mixed GATE PDS questions cleanly on paper.",
    dailyGaTask: "20m GA Daily Maintenance (5 Mixed Qs)",
    drillOrMockTask: "Timed 25-Q PDS Sprint + Error Log update",
    projectedCumulativeMarks: 51.0,
  },
  {
    phase: "Phase 2: Foundation + ROI",
    subjectShort: "PDS",
    subjectId: "PDS",
    title: "7. PDS Deep Edge-Case Drill (Double Pointers & Linked List Traps)",
    topicIds: ["PDS-32", "PDS-36", "PDS-34"],
    focusNote:
      "Practice tricky C pointer + recursion + static variable GATE PYQs until zero silly slips.",
    dailyGaTask: "20m GA Daily Maintenance (5 Mixed Qs)",
    drillOrMockTask: "15 Tricky C Output PYQs",
    projectedCumulativeMarks: 51.0,
  },
  {
    phase: "Phase 2: Foundation + ROI",
    subjectShort: "Engg Maths",
    subjectId: "EM",
    title: "1. Linear Algebra: Rank & Linear Systems -> Eigenvalues & Det",
    topicIds: ["EM-10", "EM-09"],
    focusNote:
      "Matrix foundation first: Rank + nullity = n, Ax=b consistency -> Eigenvalues, trace & det shortcuts.",
    dailyGaTask: "20m GA Daily Maintenance (5 Mixed Qs)",
    drillOrMockTask: "Family #11 (Eigenvalue/rank 120s) + Formula EM-F1",
    projectedCumulativeMarks: 53.5,
  },
  {
    phase: "Phase 2: Foundation + ROI",
    subjectShort: "Engg Maths",
    subjectId: "EM",
    title: "2. Probability (Bayes/Expectation) -> Distributions (Binomial/Poisson/Normal)",
    topicIds: ["EM-08", "EM-13"],
    focusNote:
      "Core probability first: Conditional/Bayes/E[X] -> Binomial, Poisson, Uniform & Normal distributions.",
    dailyGaTask: "20m GA Daily Maintenance (5 Mixed Qs)",
    drillOrMockTask: "Family #10 (Probability 150s) + Formulas EM-F2, EM-F3",
    projectedCumulativeMarks: 55.9,
  },
  {
    phase: "Phase 2: Foundation + ROI",
    subjectShort: "Engg Maths",
    subjectId: "EM",
    title: "3. Calculus: Limits & Continuity -> Maxima/Minima & Integrals",
    topicIds: ["EM-11", "EM-12"],
    focusNote:
      "Differentiability before optimization: 0/0 L'Hopital limits & continuity -> f'(x)=0 extrema & integrals.",
    dailyGaTask: "20m GA Daily Maintenance (5 Mixed Qs)",
    drillOrMockTask: "15 Engg Maths PYQs across LA + Prob + Calc",
    projectedCumulativeMarks: 57.2,
  },
  {
    phase: "Phase 2: Foundation + ROI",
    subjectShort: "PDS",
    subjectId: "PDS",
    title: "Phase 1+2 Cumulative Mini-Mock (57-Mark Core Backbone Test)",
    topicIds: ["GA-01", "DL-20", "DBMS-63", "CD-50", "COA-25", "PDS-32", "EM-08"],
    focusNote:
      "Simulate 105-min test covering 7 subjects (57.2 marks worth). Review every wrong MCQ.",
    dailyGaTask: "Included in 57-Mark Cumulative Mock",
    drillOrMockTask: "Cumulative Mock (7 subjects) + Error Log update",
    projectedCumulativeMarks: 57.2,
    isMockDay: true,
  },
  {
    phase: "Phase 2: Foundation + ROI",
    subjectShort: "COA",
    subjectId: "COA",
    title: "Error-Log Deep Fix & Phase 1–2 Formula Sweep",
    topicIds: ["COA-26", "PDS-33", "DBMS-64", "EM-09"],
    focusNote:
      "Re-solve every flagged mistake from the Mini-Mock before starting Phase 3 heavyweights.",
    dailyGaTask: "20m GA Daily Maintenance",
    drillOrMockTask: "Re-solve Phase 2 Error Log + 15 Formula cards review",
    projectedCumulativeMarks: 57.2,
  },

  // PHASE 3: DAYS 29-43 (High Score, Heavy: DM 8.2 + OS 8.2 + Networks 8.2 = +24.6 -> 81.8m)
  {
    phase: "Phase 3: High Score, Heavy",
    subjectShort: "Discrete Maths",
    subjectId: "DM",
    title: "1. Propositional/First-Order Logic -> Sets, Relations & Functions",
    topicIds: ["DM-17", "DM-16"],
    focusNote:
      "Formal foundation first: Quantifiers & equivalences -> Relation properties, equivalence classes & function counts.",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "Families #6, #9 + Formula DM-F2",
    projectedCumulativeMarks: 60.0,
  },
  {
    phase: "Phase 3: High Score, Heavy",
    subjectShort: "Discrete Maths",
    subjectId: "DM",
    title: "2. Posets, Lattices, Hasse Diagrams -> Groups & Subgroups",
    topicIds: ["DM-18", "DM-19"],
    focusNote:
      "Builds directly on Relations & Sets: Partial orders, lub/glb lattices, Boolean algebras & Lagrange's theorem.",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "12 Poset/Lattice & Group Theory PYQs",
    projectedCumulativeMarks: 61.4,
  },
  {
    phase: "Phase 3: High Score, Heavy",
    subjectShort: "Discrete Maths",
    subjectId: "DM",
    title: "3. Combinatorics: Counting, PIE, Pigeonhole & Recurrences",
    topicIds: ["DM-15"],
    focusNote:
      "Builds on Sets & Functions: Stars-and-bars, Inclusion-Exclusion, derangements D_n & linear recurrences.",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "Family #8 (Counting/PIE 180s) + Formula DM-F3",
    projectedCumulativeMarks: 63.4,
  },
  {
    phase: "Phase 3: High Score, Heavy",
    subjectShort: "Discrete Maths",
    subjectId: "DM",
    title: "4. Graph Theory: Connectivity, Planarity, Euler/Hamilton & Colouring",
    topicIds: ["DM-14"],
    focusNote:
      "Degree sums 2E, planar E <= 3V-6, trees E=V-1, bipartite graphs & chromatic bounds.",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "Family #7 (Graph property 120s) + Formula DM-F1",
    projectedCumulativeMarks: 65.4,
  },
  {
    phase: "Phase 3: High Score, Heavy",
    subjectShort: "Discrete Maths",
    subjectId: "DM",
    title: "5. Discrete Maths Sets/Relations, Combinatorics & Graph PYQ Marathon",
    topicIds: ["DM-16", "DM-15", "DM-14"],
    focusNote:
      "DM can swing up to 12 marks — drill 20 mixed DM GATE PYQs to lock in accuracy.",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "20-Q Timed DM Drill + Error Log update",
    projectedCumulativeMarks: 65.4,
  },
  {
    phase: "Phase 3: High Score, Heavy",
    subjectShort: "OS",
    subjectId: "OS",
    title: "1. Processes, Threads & fork() -> CPU Scheduling (FCFS/SJF/SRTF/RR)",
    topicIds: ["OS-62", "OS-57"],
    focusNote:
      "OS foundation first: Process states, PCB, threads & fork() trees -> Gantt chart scheduling & WT/TAT.",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "Family #23 (CPU Scheduling 180s) + Formula OS-F1",
    projectedCumulativeMarks: 67.3,
  },
  {
    phase: "Phase 3: High Score, Heavy",
    subjectShort: "OS",
    subjectId: "OS",
    title: "2. Process Synchronisation: Critical Section, Semaphores & Mutex",
    topicIds: ["OS-56"],
    focusNote:
      "Builds on processes & scheduling: Mutual exclusion/progress/bounded waiting & P/V semaphore tracing.",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "Family #24 (Semaphore bug 180s) + 12 Concurrency PYQs",
    projectedCumulativeMarks: 69.1,
  },
  {
    phase: "Phase 3: High Score, Heavy",
    subjectShort: "OS",
    subjectId: "OS",
    title: "3. Deadlocks (RAG/Banker's) -> Memory Management & TLB EMAT",
    topicIds: ["OS-58", "OS-59"],
    focusNote:
      "Resource allocation & Banker's safety -> Paging, multi-level page tables & EMAT = h(t+m)+(1-h)(t+2m).",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "Families #26, #27 + Formulas OS-F2, OS-F3",
    projectedCumulativeMarks: 71.6,
  },
  {
    phase: "Phase 3: High Score, Heavy",
    subjectShort: "OS",
    subjectId: "OS",
    title: "4. Virtual Memory (Page Replacement) -> File Systems & Disk Scheduling",
    topicIds: ["OS-60", "OS-61"],
    focusNote:
      "Builds on paging: FIFO (Belady's), LRU, Optimal & thrashing -> Unix inode max file size & SCAN/SSTF.",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "Family #25 (Page replacement 120s) + 15 OS PYQs",
    projectedCumulativeMarks: 73.6,
  },
  {
    phase: "Phase 3: High Score, Heavy",
    subjectShort: "OS",
    subjectId: "OS",
    title: "5. OS Numerical Marathon (Scheduling + Sync + Paging)",
    topicIds: ["OS-57", "OS-56", "OS-59"],
    focusNote:
      "OS is rock-steady (7–9 marks every year). Drill 20 pure OS numerical PYQs.",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "20-Q Timed OS Drill + Error Log check",
    projectedCumulativeMarks: 73.6,
  },
  {
    phase: "Phase 3: High Score, Heavy",
    subjectShort: "Networks",
    subjectId: "CN",
    title: "1. Data Link Layer: Framing, CRC, Hamming, CSMA/CD & Shannon",
    topicIds: ["CN-71"],
    focusNote:
      "Bottom-up stack first: Framing, mod-2 CRC, Hamming bits, min frame 2*Tp*B & channel capacity.",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "Family #34 (CSMA/CD & CRC 120s) + Formula CN-F3",
    projectedCumulativeMarks: 75.2,
  },
  {
    phase: "Phase 3: High Score, Heavy",
    subjectShort: "Networks",
    subjectId: "CN",
    title: "2. Network Layer Pt 1: IP Addressing, Subnetting, CIDR & Prefix Match",
    topicIds: ["CN-69"],
    focusNote:
      "Builds on MAC/framing: Classless CIDR, subnet masks, hosts=2^h-2 & longest-prefix routing tables.",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "Family #32 (Subnetting 120s) + Formula CN-F1",
    projectedCumulativeMarks: 77.0,
  },
  {
    phase: "Phase 3: High Score, Heavy",
    subjectShort: "Networks",
    subjectId: "CN",
    title: "3. Network Layer Pt 2: IP Fragmentation/ARP/NAT -> Routing (DV/OSPF)",
    topicIds: ["CN-74", "CN-72"],
    focusNote:
      "Builds on IP addressing: 8-byte MTU fragment offsets, ARP/NAT -> Count-to-infinity & Dijkstra OSPF.",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "15 Fragmentation & Routing Table PYQs",
    projectedCumulativeMarks: 79.0,
  },
  {
    phase: "Phase 3: High Score, Heavy",
    subjectShort: "Networks",
    subjectId: "CN",
    title: "4. Transport (Sliding Window/TCP) -> Application Layer (DNS/HTTP/SMTP)",
    topicIds: ["CN-70", "CN-73"],
    focusNote:
      "End-to-end layers: Stop-and-wait/GBN/SR, TCP cwnd & congestion -> Persistent vs non-persistent HTTP RTTs.",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "Family #33 (TCP/Sliding window 180s) + Formula CN-F2",
    projectedCumulativeMarks: 81.8,
  },
  {
    phase: "Phase 3: High Score, Heavy",
    subjectShort: "OS",
    subjectId: "OS",
    title: "Full-Length Mock #1 (180-Min Exam Simulation)",
    topicIds: ["GA-01", "COA-25", "PDS-32", "DM-14", "OS-56", "CN-69"],
    focusNote:
      "Strict 180-min attempt order: GA 20m -> 1-mark 40m -> NAT 2-mark -> remaining 2-mark -> Review.",
    dailyGaTask: "Included in Full-Length Mock #1",
    drillOrMockTask: "Full Mock #1 + 90-min Deep Mistake & Negative-Mark Audit",
    projectedCumulativeMarks: 81.8,
    isMockDay: true,
  },

  // PHASE 4: DAYS 44-53 (Algorithms + Optional TOC [DFA -> Closure -> Decidability] + Mocks)
  {
    phase: "Phase 4: Selective Polish & PYQs",
    subjectShort: "Algorithms",
    subjectId: "ALGO",
    title: "1. Asymptotics & Master Theorem -> Sorting & Search Lower Bounds",
    topicIds: ["ALGO-39", "ALGO-40"],
    focusNote:
      "Complexity foundation first: Big-O/Master theorem/recursion trees -> Merge/Quick/Heap sort & Omega(n log n).",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "Family #15 (Recurrence/Growth 120s) + Formulas ALGO-F1, ALGO-F3",
    projectedCumulativeMarks: 84.5,
  },
  {
    phase: "Phase 4: Selective Polish & PYQs",
    subjectShort: "Algorithms",
    subjectId: "ALGO",
    title: "2. Greedy Paradigm (Huffman/Activity) -> Graph Algos (SSSP & MST)",
    topicIds: ["ALGO-42", "ALGO-41"],
    focusNote:
      "Greedy prerequisite before Dijkstra/Prim/Kruskal: Huffman & activity selection -> BFS/DFS, SSSP & MST.",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "Family #16 (Shortest path/MST 150s) + Formula ALGO-F2",
    projectedCumulativeMarks: 86.9,
  },
  {
    phase: "Phase 4: Selective Polish & PYQs",
    subjectShort: "Algorithms",
    subjectId: "ALGO",
    title: "3. Dynamic Programming (LCS/Knapsack/MCM) -> Divide & Conquer / NP-Complete",
    topicIds: ["ALGO-43", "ALGO-44"],
    focusNote:
      "Optimal substructure tables (LCS, 0/1 knapsack, MCM) -> P/NP/NP-Complete polynomial reductions.",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "Family #17 (DP table 180s) + 15 DP & NP-Complete PYQs",
    projectedCumulativeMarks: 88.6,
  },
  {
    phase: "Phase 4: Selective Polish & PYQs",
    subjectShort: "Algorithms",
    subjectId: "ALGO",
    title: "4. Algorithms PYQ Sprint & Mock #1 Error-Log Re-Solve",
    topicIds: ["ALGO-39", "ALGO-41", "ALGO-43"],
    focusNote:
      "Core 88.6-mark syllabus is now 100% covered! Consolidate Algorithms + clear Mock #1 error log.",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "20-Q Algo + PDS Combined PYQ Drill",
    projectedCumulativeMarks: 88.6,
  },
  {
    phase: "Phase 4: Selective Polish & PYQs",
    subjectShort: "PDS",
    subjectId: "PDS",
    title: "Full-Length Mock #2 + Weak-Subject Audit",
    topicIds: ["PDS-32", "COA-25", "DM-15", "OS-59", "CN-70"],
    focusNote:
      "Morning: Full Mock #2 (180 mins). Afternoon: Check if core subjects are solid before Optional TOC.",
    dailyGaTask: "Included in Full-Length Mock #2",
    drillOrMockTask: "Full Mock #2 + Error Log update",
    projectedCumulativeMarks: 88.6,
    isMockDay: true,
  },
  {
    phase: "Phase 4: Selective Polish & PYQs",
    subjectShort: "TOC",
    subjectId: "TOC",
    title: "[Optional — If Time] 1. TOC: DFA / NFA / Regex & State Minimisation",
    topicIds: ["TOC-45"],
    focusNote:
      "TOC prerequisite first (only if core is solid!): DFA/NFA conversions & minimal DFA states (+2.4m).",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "Family #18 (Min DFA states 150s) + Formula TOC-F1",
    projectedCumulativeMarks: 91.0,
    isOptionalDay: true,
  },
  {
    phase: "Phase 4: Selective Polish & PYQs",
    subjectShort: "TOC",
    subjectId: "TOC",
    title: "[Optional — If Time] 2. TOC: Closure Properties -> Decidability (Rice's)",
    topicIds: ["TOC-47", "TOC-48"],
    focusNote:
      "Builds on Regular/DFA: Language hierarchy & closure matrix -> Decidability & Rice's theorem (+3.0m).",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "Families #19, #20 + Formula TOC-F3",
    projectedCumulativeMarks: 94.0,
    isOptionalDay: true,
  },
  {
    phase: "Phase 4: Selective Polish & PYQs",
    subjectShort: "COA",
    subjectId: "COA",
    title: "Repeat Question Families Timed Drill (All Selected Templates)",
    topicIds: ["COA-25", "OS-57", "DBMS-63", "CN-69", "CD-50"],
    focusNote:
      "Attempt 1 question from each active repeat question family at target solving time (60–180s).",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "Timed Repeat-Family Drill (~70 mins)",
    projectedCumulativeMarks: 94.0,
  },
  {
    phase: "Phase 4: Selective Polish & PYQs",
    subjectShort: "OS",
    subjectId: "OS",
    title: "Full-Length Mock #3 + PYQ Pass #2 (COA, PDS, DBMS, DL, CD Parsing)",
    topicIds: ["COA-26", "PDS-33", "DBMS-64", "DL-23", "CD-50"],
    focusNote:
      "Morning: Full Mock #3. Afternoon: Second pass on tricky Phase 1+2 PYQs.",
    dailyGaTask: "Included in Full-Length Mock #3",
    drillOrMockTask: "Full Mock #3 + PYQ Pass #2 (Part 1)",
    projectedCumulativeMarks: 94.0,
    isMockDay: true,
  },
  {
    phase: "Phase 4: Selective Polish & PYQs",
    subjectShort: "Discrete Maths",
    subjectId: "DM",
    title: "Full-Length Mock #4 + PYQ Pass #2 (DM, OS, Networks, Algo)",
    topicIds: ["DM-15", "OS-56", "CN-70", "ALGO-41"],
    focusNote:
      "Morning: Full Mock #4. Afternoon: Second pass on tricky Phase 3+4 PYQs.",
    dailyGaTask: "Included in Full-Length Mock #4",
    drillOrMockTask: "Full Mock #4 + PYQ Pass #2 (Part 2)",
    projectedCumulativeMarks: 94.0,
    isMockDay: true,
  },

  // PHASE 5: DAYS 54-60 (Final 7-Day Exam Simulation & Formula Lock-In)
  {
    phase: "Phase 5: Final Mock & Formula Lock-In",
    subjectShort: "GA",
    subjectId: "GA",
    title: "Full-Length Mock #5 + Attempt-Order Calibration",
    topicIds: ["GA-01", "GA-03", "PDS-32", "COA-25"],
    focusNote:
      "Practice exact 180-min split: GA (20m) -> 1-mark (40m) -> NAT 2-mark -> remaining 2-mark -> Review (30m).",
    dailyGaTask: "Included in Mock #5 (Target <= 20 min, 15/15)",
    drillOrMockTask: "Full Mock #5 + Time-per-section audit",
    projectedCumulativeMarks: 94.0,
    isMockDay: true,
  },
  {
    phase: "Phase 5: Final Mock & Formula Lock-In",
    subjectShort: "PDS",
    subjectId: "PDS",
    title: "High-Swing Subjects Rapid Revision (PDS, Discrete Maths, Algorithms)",
    topicIds: ["PDS-32", "PDS-33", "DM-14", "DM-15", "ALGO-41"],
    focusNote:
      "Guard against 4–6 mark swings in PDS, DM & Algo by reviewing edge cases and traps.",
    dailyGaTask: "15m GA Warmup",
    drillOrMockTask: "Review Formula Wall cards for PDS, DM, Algo",
    projectedCumulativeMarks: 94.0,
  },
  {
    phase: "Phase 5: Final Mock & Formula Lock-In",
    subjectShort: "COA",
    subjectId: "COA",
    title: "Full-Length Mock #6 + Negative Marking & Trap Audit",
    topicIds: ["COA-25", "COA-26", "OS-59", "DBMS-63"],
    focusNote:
      "Zero blind MCQ guesses; verify NAT decimal rounding and MSQ all-option checks.",
    dailyGaTask: "Included in Mock #6",
    drillOrMockTask: "Full Mock #6 + Negative Penalty Audit",
    projectedCumulativeMarks: 94.0,
    isMockDay: true,
  },
  {
    phase: "Phase 5: Final Mock & Formula Lock-In",
    subjectShort: "Networks",
    subjectId: "CN",
    title: "Core CS Tier A Numerical Sweep (COA, OS, Networks, DBMS, CD Parsing)",
    topicIds: ["COA-25", "OS-59", "CN-69", "CN-70", "DBMS-65", "CD-50"],
    focusNote:
      "Rapidly revise all active Tier A numerical templates and LR/LL(1) parsing conflict rules.",
    dailyGaTask: "15m GA Warmup",
    drillOrMockTask: "5-Second Recall Drill on all active Formula Wall cards",
    projectedCumulativeMarks: 94.0,
  },
  {
    phase: "Phase 5: Final Mock & Formula Lock-In",
    subjectShort: "Discrete Maths",
    subjectId: "DM",
    title: "Full-Length Mock #7 (Final Dress Rehearsal) + Optional TOC Chart Check",
    topicIds: ["DM-14", "EM-08", "DL-20", "TOC-47", "TOC-48"],
    focusNote:
      "Simulate actual GATE exam slot timing. Quick check of Closure + Rice's theorem if doing optional TOC.",
    dailyGaTask: "Included in Mock #7",
    drillOrMockTask: "Full Mock #7 + Quick Wrap-up",
    projectedCumulativeMarks: 94.0,
    isMockDay: true,
  },
  {
    phase: "Phase 5: Final Mock & Formula Lock-In",
    subjectShort: "Engg Maths",
    subjectId: "EM",
    title: "Formula Wall 5-Second Recall & Error Log Final Pass",
    topicIds: ["EM-08", "EM-09", "DL-21", "COA-25"],
    focusNote:
      "Zero new topics! Light revision of your Formula Wall, short notes, and final error log.",
    dailyGaTask: "10m Light Verbal/Quant Confidence Set",
    drillOrMockTask: "Verify active Formula Wall cards mastered",
    projectedCumulativeMarks: 94.0,
  },
  {
    phase: "Phase 5: Final Mock & Formula Lock-In",
    subjectShort: "GA",
    subjectId: "GA",
    title: "Exam-Day Readiness, Strategy Review & Rest",
    topicIds: ["GA-01", "GA-02"],
    focusNote:
      "Review 180-min attempt order (GA -> 1m -> NAT 2m -> 2m -> Review), pack admit card & sleep early.",
    dailyGaTask: "Light mental warmup only",
    drillOrMockTask: "Final Formula Wall skim (20 mins max) + Early sleep",
    projectedCumulativeMarks: 94.0,
  },
];

/**
 * Full 12-Subject 60-Day Blueprint (Strict Intra-Subject Prerequisite Sequence)
 */
const FULL_60_DAY_BLUEPRINT: DayBlueprint[] = [
  // PHASE 1: DAYS 1-12 (Quick Wins: DL, DBMS, Compiler, GA -> ~31.6 marks)
  {
    phase: "Phase 1: Quick Wins",
    subjectShort: "Digital Logic",
    subjectId: "DL",
    title: "1. Number Systems, Logic Gates & K-Map Simplification",
    topicIds: ["DL-21", "DL-24", "DL-20"],
    focusNote:
      "Foundation first: 2's complement & universal gates -> 4-var K-maps & essential prime implicants.",
    dailyGaTask: "30m GA: Grammar & Sentence Completion (GA-01) — 15 Qs",
    drillOrMockTask: "Family #4 (K-Map SOP 90s) + Formulas DL-F1, DL-F2",
    projectedCumulativeMarks: 2.5,
  },
  {
    phase: "Phase 1: Quick Wins",
    subjectShort: "Digital Logic",
    subjectId: "DL",
    title: "2. Combinational (MUX/Adders) -> Sequential Circuits (FSM/Counters)",
    topicIds: ["DL-22", "DL-23"],
    focusNote:
      "Builds on K-maps & gates: MUX/decoder/full-adder -> Flip-flop excitation & mod-N/Johnson counters.",
    dailyGaTask: "30m GA: Comprehension & Para-jumbles (GA-02) — 10 Qs",
    drillOrMockTask: "Family #5 (Counter sequence 120s) + Formula DL-F3 + 10-yr DL PYQs",
    projectedCumulativeMarks: 5.0,
  },
  {
    phase: "Phase 1: Quick Wins",
    subjectShort: "DBMS",
    subjectId: "DBMS",
    title: "1. ER Model -> Functional Dependencies, Keys & Normalisation (3NF/BCNF)",
    topicIds: ["DBMS-68", "DBMS-63"],
    focusNote:
      "Schema foundation first: ER-to-table -> X+ closures, candidate keys & lossless 3NF/BCNF decomposition.",
    dailyGaTask: "30m GA: Percent, Ratio, Profit-Loss (GA-03) — 12 Qs",
    drillOrMockTask: "Family #28 (BCNF 150s) + ER reduction & Key closure drills",
    projectedCumulativeMarks: 7.4,
  },
  {
    phase: "Phase 1: Quick Wins",
    subjectShort: "DBMS",
    subjectId: "DBMS",
    title: "2. Relational Algebra & Calculus -> SQL Queries (Joins/Group By/NULL)",
    topicIds: ["DBMS-66", "DBMS-64"],
    focusNote:
      "Query theory before syntax: Relational algebra operators -> SQL joins, GROUP BY, HAVING & NULL.",
    dailyGaTask: "30m GA: Time, Speed, Distance & Pipes (GA-04) — 12 Qs",
    drillOrMockTask: "Family #30 (SQL 120s) + Formula DBMS-F2 + Relational Algebra bounds",
    projectedCumulativeMarks: 9.4,
  },
  {
    phase: "Phase 1: Quick Wins",
    subjectShort: "DBMS",
    subjectId: "DBMS",
    title: "3. Transactions (Serializability/2PL) -> File Org & B/B+ Trees",
    topicIds: ["DBMS-65", "DBMS-67"],
    focusNote:
      "Concurrency & storage: Precedence graph/2PL -> Blocking factor, block counts & B+ tree order.",
    dailyGaTask: "30m GA: Series, Counting & Mensuration (GA-05) — 10 Qs",
    drillOrMockTask: "Families #29, #31 + Formulas DBMS-F1, DBMS-F3",
    projectedCumulativeMarks: 11.4,
  },
  {
    phase: "Phase 1: Quick Wins",
    subjectShort: "Compiler",
    subjectId: "CD",
    title: "1. Lexical Analysis (Tokens) -> Top-Down Parsing (FIRST/FOLLOW/LL(1))",
    topicIds: ["CD-51", "CD-50"],
    focusNote:
      "Compiler pipeline order: Longest-match tokenization -> Left recursion removal, FIRST/FOLLOW & LL(1).",
    dailyGaTask: "30m GA: Seating, Venn & Syllogisms (GA-06) — 10 Qs",
    drillOrMockTask: "Family #21 (FIRST/FOLLOW 150s) + Formula CD-F1",
    projectedCumulativeMarks: 13.4,
  },
  {
    phase: "Phase 1: Quick Wins",
    subjectShort: "Compiler",
    subjectId: "CD",
    title: "2. Bottom-Up Parsing (LR/SLR/LALR/CLR) -> Syntax-Directed Translation",
    topicIds: ["CD-50", "CD-52"],
    focusNote:
      "Parsing before SDT: LR(0)/SLR/LALR/CLR conflict tables -> S-attributed & L-attributed SDTs.",
    dailyGaTask: "30m GA: Spatial Folding & Cubes (GA-07) — 10 Qs",
    drillOrMockTask: "Drill 12 LR parser conflict + SDT PYQs",
    projectedCumulativeMarks: 15.0,
  },
  {
    phase: "Phase 1: Quick Wins",
    subjectShort: "Compiler",
    subjectId: "CD",
    title: "3. 3-Address Code & Basic Blocks -> Data-Flow Opt -> Activation Records",
    topicIds: ["CD-53", "CD-54", "CD-55"],
    focusNote:
      "Back-end pipeline order: Leaders & CFG basic blocks -> Backward liveness & reg alloc -> Stack links.",
    dailyGaTask: "30m GA: Mixed Verbal + Quant Speed Drill — 15 Qs",
    drillOrMockTask: "Family #22 (Basic blocks 120s) + Formulas CD-F2, CD-F3",
    projectedCumulativeMarks: 16.6,
  },
  {
    phase: "Phase 1: Quick Wins",
    subjectShort: "GA",
    subjectId: "GA",
    title: "1. General Aptitude: Grammar Foundation -> Comprehension & Para-Jumbles",
    topicIds: ["GA-01", "GA-02"],
    focusNote:
      "Lock in 6.8 marks of Verbal with grammar elimination & para-jumble pronoun chaining.",
    dailyGaTask: "Full Verbal Timed Set (20 Qs in 25 min)",
    drillOrMockTask: "Family #36 (Grammar/Para-jumble 60s)",
    projectedCumulativeMarks: 23.4,
  },
  {
    phase: "Phase 1: Quick Wins",
    subjectShort: "GA",
    subjectId: "GA",
    title: "2. General Aptitude: Proportions -> Rates -> Series/Counting",
    topicIds: ["GA-03", "GA-04", "GA-05"],
    focusNote:
      "Master profit-loss, alligation, relative speed, work/pipes, and nCr counting shortcuts.",
    dailyGaTask: "Full Quant Timed Set (20 Qs in 30 min)",
    drillOrMockTask: "Family #35 (Word problems 75s) + Formulas GA-F1, GA-F2, GA-F3",
    projectedCumulativeMarks: 29.3,
  },
  {
    phase: "Phase 1: Quick Wins",
    subjectShort: "GA",
    subjectId: "GA",
    title: "3. Analytical & Spatial Reasoning + 10-Yr GA PYQ Sweep",
    topicIds: ["GA-06", "GA-07"],
    focusNote:
      "Venn diagrams, constraint puzzles, paper folding & cube nets — aim for 15/15 accuracy.",
    dailyGaTask: "2 Back-to-Back 15-Mark GA Sectionals (20 min each)",
    drillOrMockTask: "Verify 100% completion of all 7 GA concepts",
    projectedCumulativeMarks: 31.6,
  },
  {
    phase: "Phase 1: Quick Wins",
    subjectShort: "DBMS",
    subjectId: "DBMS",
    title: "Phase 1 Checkpoint: 32-Mark Quick-Wins Test & Error Log",
    topicIds: ["DL-20", "DBMS-63", "CD-50", "GA-03"],
    focusNote:
      "Test GA + DL + DBMS + Compiler under strict timing. Log every mistake for Day 19 re-solve.",
    dailyGaTask: "Included in Phase 1 60-min Sectional Test",
    drillOrMockTask: "Phase 1 Checkpoint Mock (32 marks) + Error Log setup",
    projectedCumulativeMarks: 31.6,
    isMockDay: true,
  },

  // PHASE 2: DAYS 13-28 (Foundation + ROI: COA, PDS, Engg Maths -> +29.0 marks -> 60.6)
  {
    phase: "Phase 2: Foundation + ROI",
    subjectShort: "COA",
    subjectId: "COA",
    title: "1. ISA, Addressing Modes & Computer Arithmetic (IEEE-754/Booth)",
    topicIds: ["COA-28", "COA-27"],
    focusNote:
      "ISA prerequisites first: Instruction formats, expanding opcodes, effective address & IEEE-754 float.",
    dailyGaTask: "20m GA Daily Maintenance (3 Quant + 2 Verbal Qs)",
    drillOrMockTask: "Family #3 (IEEE-754 90s) + Formula COA-F3",
    projectedCumulativeMarks: 34.3,
  },
  {
    phase: "Phase 2: Foundation + ROI",
    subjectShort: "COA",
    subjectId: "COA",
    title: "2. Control Unit / Datapath -> Instruction Pipelining (Hazards & CPI)",
    topicIds: ["COA-29", "COA-26"],
    focusNote:
      "Builds on ISA: Microprogrammed control -> Pipeline hazards, forwarding, CPI & speedup.",
    dailyGaTask: "20m GA Daily Maintenance (5 Mixed Qs)",
    drillOrMockTask: "Family #2 (Pipeline CPI 150s) + Formula COA-F2",
    projectedCumulativeMarks: 37.3,
  },
  {
    phase: "Phase 2: Foundation + ROI",
    subjectShort: "COA",
    subjectId: "COA",
    title: "3. Cache Memory: Mapping, Tag/Index/Offset & AMAT",
    topicIds: ["COA-25"],
    focusNote:
      "Builds on address bits: Direct, set-associative & fully-associative mapping & multi-level AMAT.",
    dailyGaTask: "20m GA Daily Maintenance (5 Mixed Qs)",
    drillOrMockTask: "Family #1 (Cache bits/AMAT 120s) + Formula COA-F1",
    projectedCumulativeMarks: 39.8,
  },
  {
    phase: "Phase 2: Foundation + ROI",
    subjectShort: "COA",
    subjectId: "COA",
    title: "4. I/O (Interrupts/DMA) -> Secondary Storage & Disk Access Time",
    topicIds: ["COA-30", "COA-31"],
    focusNote:
      "Bus & disk layer: % CPU stolen by DMA, and disk seek + half-rotation + transfer.",
    dailyGaTask: "20m GA Daily Maintenance (5 Mixed Qs)",
    drillOrMockTask: "15 COA Mixed PYQs (ISA + Pipeline + Cache + Disk)",
    projectedCumulativeMarks: 41.6,
  },
  {
    phase: "Phase 2: Foundation + ROI",
    subjectShort: "PDS",
    subjectId: "PDS",
    title: "1. C Foundations: Pointers, Arrays & Pointer Arithmetic",
    topicIds: ["PDS-32"],
    focusNote:
      "Draw memory addresses for 1D/2D arrays, char pointers, double pointers & sizeof moves.",
    dailyGaTask: "20m GA Daily Maintenance (5 Mixed Qs)",
    drillOrMockTask: "Formula PDS-F3 + 12 C Pointer & Array Tracing PYQs",
    projectedCumulativeMarks: 43.5,
  },
  {
    phase: "Phase 2: Foundation + ROI",
    subjectShort: "PDS",
    subjectId: "PDS",
    title: "2. C Recursion Call Stack Tracing -> Scope & Parameter Passing",
    topicIds: ["PDS-32", "PDS-34"],
    focusNote:
      "Trace recursive call trees first, then static vs dynamic scope & parameter passing + re-solve Day 12 error log.",
    dailyGaTask: "20m GA Daily Maintenance (5 Mixed Qs)",
    drillOrMockTask: "Family #12 (C output tracing 150s) + 15 Recursion PYQs",
    projectedCumulativeMarks: 46.7,
  },
  {
    phase: "Phase 2: Foundation + ROI",
    subjectShort: "PDS",
    subjectId: "PDS",
    title: "3. Linear DS: Linked Lists -> Stacks & Queues",
    topicIds: ["PDS-36", "PDS-35"],
    focusNote:
      "Pointer DS foundation before trees: Linked list pointer ops -> Postfix eval & circular queue mod-n.",
    dailyGaTask: "20m GA Daily Maintenance (5 Mixed Qs)",
    drillOrMockTask: "15 Stack/Queue/Linked-List GATE PYQs",
    projectedCumulativeMarks: 49.5,
  },
  {
    phase: "Phase 2: Foundation + ROI",
    subjectShort: "PDS",
    subjectId: "PDS",
    title: "4. Trees: Traversals, BST Reconstruction & Catalan Counts",
    topicIds: ["PDS-33"],
    focusNote:
      "Builds on recursion & stacks/queues: Pre/Post+Inorder reconstruction & Catalan BST counts.",
    dailyGaTask: "20m GA Daily Maintenance (5 Mixed Qs)",
    drillOrMockTask: "Family #13 (Tree questions 150s) + Formula PDS-F1",
    projectedCumulativeMarks: 52.1,
  },
  {
    phase: "Phase 2: Foundation + ROI",
    subjectShort: "PDS",
    subjectId: "PDS",
    title: "5. AVL, Heaps, DS Complexity & Hashing",
    topicIds: ["PDS-38", "PDS-37"],
    focusNote:
      "AVL min nodes, O(n) build-heap, union-find -> Hashing load factor & linear/quadratic probing.",
    dailyGaTask: "20m GA Daily Maintenance (5 Mixed Qs)",
    drillOrMockTask: "Family #14 (Hashing insertions 120s) + Formula PDS-F2",
    projectedCumulativeMarks: 54.4,
  },
  {
    phase: "Phase 2: Foundation + ROI",
    subjectShort: "PDS",
    subjectId: "PDS",
    title: "6. PDS Marathon PYQ Drill (C + Trees + Hashing)",
    topicIds: ["PDS-32", "PDS-33", "PDS-37"],
    focusNote:
      "PDS swings up to 16 marks — solve 25 mixed GATE PDS questions without IDE.",
    dailyGaTask: "20m GA Daily Maintenance (5 Mixed Qs)",
    drillOrMockTask: "Timed 25-Q PDS Sprint + Error Log update",
    projectedCumulativeMarks: 54.4,
  },
  {
    phase: "Phase 2: Foundation + ROI",
    subjectShort: "Engg Maths",
    subjectId: "EM",
    title: "1. Linear Algebra: Rank & Systems -> Eigenvalues, Trace & Det",
    topicIds: ["EM-10", "EM-09"],
    focusNote:
      "Matrix foundation first: Rank+nullity=n, Ax=b consistency -> Trace/det eigenvalue shortcuts.",
    dailyGaTask: "20m GA Daily Maintenance (5 Mixed Qs)",
    drillOrMockTask: "Family #11 (Eigenvalue/rank 120s) + Formula EM-F1",
    projectedCumulativeMarks: 56.9,
  },
  {
    phase: "Phase 2: Foundation + ROI",
    subjectShort: "Engg Maths",
    subjectId: "EM",
    title: "2. Probability (Bayes/Expectation) -> Distributions (Binomial/Poisson/Normal)",
    topicIds: ["EM-08", "EM-13"],
    focusNote:
      "Tree diagrams for Bayes, E[X], Var(X) -> Binomial, Poisson & Uniform distributions.",
    dailyGaTask: "20m GA Daily Maintenance (5 Mixed Qs)",
    drillOrMockTask: "Family #10 (Probability 150s) + Formulas EM-F2, EM-F3",
    projectedCumulativeMarks: 59.3,
  },
  {
    phase: "Phase 2: Foundation + ROI",
    subjectShort: "Engg Maths",
    subjectId: "EM",
    title: "3. Calculus: Limits & Continuity -> Maxima/Minima & Integrals",
    topicIds: ["EM-11", "EM-12"],
    focusNote:
      "0/0 & inf/inf limits, continuity/differentiability checks -> f'(x)=0 extrema & definite integrals.",
    dailyGaTask: "20m GA Daily Maintenance (5 Mixed Qs)",
    drillOrMockTask: "15 Engg Maths PYQs across LA + Prob + Calc",
    projectedCumulativeMarks: 60.6,
  },
  {
    phase: "Phase 2: Foundation + ROI",
    subjectShort: "COA",
    subjectId: "COA",
    title: "Phase 2 Revision: COA + PDS + Engg Maths Formula Sweep",
    topicIds: ["COA-25", "PDS-32", "EM-08", "EM-09"],
    focusNote:
      "Rapid recall of all Phase 1 + Phase 2 Formula Wall cards and toughest PYQs.",
    dailyGaTask: "20m GA Timed Drill",
    drillOrMockTask: "Families #1–#14 Timed Set (~33 mins)",
    projectedCumulativeMarks: 60.6,
  },
  {
    phase: "Phase 2: Foundation + ROI",
    subjectShort: "PDS",
    subjectId: "PDS",
    title: "Phase 1+2 Cumulative Mini-Mock (60-Mark Backbone Test)",
    topicIds: ["GA-01", "DL-20", "DBMS-63", "COA-25", "PDS-32", "EM-08"],
    focusNote:
      "Simulate 110-min test covering 7 subjects (60.6 marks worth). Review every wrong MCQ.",
    dailyGaTask: "Included in 60-Mark Cumulative Mock",
    drillOrMockTask: "Cumulative Mock (7 subjects) + Error Log update",
    projectedCumulativeMarks: 60.6,
    isMockDay: true,
  },
  {
    phase: "Phase 2: Foundation + ROI",
    subjectShort: "Engg Maths",
    subjectId: "EM",
    title: "Buffer & Error-Log Deep Fix (Phase 1+2 Weak Spots)",
    topicIds: ["COA-26", "PDS-33", "DBMS-64", "EM-09"],
    focusNote:
      "Re-solve every flagged mistake from the Cumulative Mock before entering Phase 3.",
    dailyGaTask: "20m GA Daily Maintenance",
    drillOrMockTask: "Re-solve Phase 2 Error Log + 10 weak-topic PYQs",
    projectedCumulativeMarks: 60.6,
  },

  // PHASE 3: DAYS 29-46 (High Score, Heavy: DM, OS, Networks, TOC -> +32.6 marks -> 93.2)
  {
    phase: "Phase 3: High Score, Heavy",
    subjectShort: "Discrete Maths",
    subjectId: "DM",
    title: "1. Propositional/First-Order Logic -> Sets, Relations & Functions",
    topicIds: ["DM-17", "DM-16"],
    focusNote:
      "Quantifier order traps & equivalences -> Counting reflexive/symmetric/equivalence relations & functions.",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "Families #6, #9 + Formula DM-F2",
    projectedCumulativeMarks: 63.4,
  },
  {
    phase: "Phase 3: High Score, Heavy",
    subjectShort: "Discrete Maths",
    subjectId: "DM",
    title: "2. Posets, Lattices, Hasse Diagrams -> Groups (Lagrange)",
    topicIds: ["DM-18", "DM-19"],
    focusNote:
      "Builds on Relations & Sets: Check lub/glb for lattices, Boolean lattices 2^n & subgroup order dividing |G|.",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "12 Poset/Lattice & Group Theory PYQs",
    projectedCumulativeMarks: 64.8,
  },
  {
    phase: "Phase 3: High Score, Heavy",
    subjectShort: "Discrete Maths",
    subjectId: "DM",
    title: "3. Combinatorics: Stars & Bars, PIE, Pigeonhole & Recurrences",
    topicIds: ["DM-15"],
    focusNote:
      "Solve constrained counting NATs, derangements D_n, and linear recurrence relations.",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "Family #8 (Counting/PIE 180s) + Formula DM-F3",
    projectedCumulativeMarks: 66.8,
  },
  {
    phase: "Phase 3: High Score, Heavy",
    subjectShort: "Discrete Maths",
    subjectId: "DM",
    title: "4. Graph Theory: Planarity, Degree Sums, Euler/Hamilton & Colouring",
    topicIds: ["DM-14"],
    focusNote:
      "E <= 3V-6, bipartite E <= 2V-4, chromatic bounds, trees & connectivity.",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "Family #7 (Graph property 120s) + Formula DM-F1",
    projectedCumulativeMarks: 68.8,
  },
  {
    phase: "Phase 3: High Score, Heavy",
    subjectShort: "OS",
    subjectId: "OS",
    title: "1. Processes, Threads & fork() -> CPU Scheduling (FCFS/SJF/SRTF/RR)",
    topicIds: ["OS-62", "OS-57"],
    focusNote:
      "OS foundation first: Process states, threads & fork() trees -> Gantt chart WT/TAT.",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "Family #23 (CPU Scheduling 180s) + Formula OS-F1",
    projectedCumulativeMarks: 70.7,
  },
  {
    phase: "Phase 3: High Score, Heavy",
    subjectShort: "OS",
    subjectId: "OS",
    title: "2. Process Synchronisation: Semaphores, Mutex & Deadlocks (Banker's)",
    topicIds: ["OS-56", "OS-58"],
    focusNote:
      "Builds on processes: Concurrent wait(P)/signal(V) tracing -> Deadlock conditions & Banker's safety.",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "Families #24, #27 + Formula OS-F3",
    projectedCumulativeMarks: 73.5,
  },
  {
    phase: "Phase 3: High Score, Heavy",
    subjectShort: "OS",
    subjectId: "OS",
    title: "3. Memory Management: Paging, Multi-Level Tables & TLB EMAT",
    topicIds: ["OS-59"],
    focusNote:
      "Convert byte/word sizes to bits, compute page table sizes, and apply EMAT = h(t+m)+(1-h)(t+2m).",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "Family #26 (Paging & TLB EMAT 150s) + Formula OS-F2",
    projectedCumulativeMarks: 75.0,
  },
  {
    phase: "Phase 3: High Score, Heavy",
    subjectShort: "OS",
    subjectId: "OS",
    title: "4. Virtual Memory (Page Replacement) -> File Systems & Disk Scheduling",
    topicIds: ["OS-60", "OS-61"],
    focusNote:
      "Builds on paging: FIFO/LRU/Optimal frames, Belady's anomaly -> Unix inode max file size & SCAN/SSTF.",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "Family #25 (Page replacement 120s) + 15 OS PYQs",
    projectedCumulativeMarks: 77.0,
  },
  {
    phase: "Phase 3: High Score, Heavy",
    subjectShort: "Networks",
    subjectId: "CN",
    title: "1. Data Link Layer: Framing, CRC, Hamming, CSMA/CD & Shannon",
    topicIds: ["CN-71"],
    focusNote:
      "Bottom-up stack first: Min frame = 2*Tp*B, CRC mod-2 division, Hamming bits & Shannon capacity.",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "Family #34 (CSMA/CD & CRC 120s) + Formula CN-F3",
    projectedCumulativeMarks: 78.6,
  },
  {
    phase: "Phase 3: High Score, Heavy",
    subjectShort: "Networks",
    subjectId: "CN",
    title: "2. Network Layer Pt 1: IP Addressing, Subnetting, CIDR & Prefix Match",
    topicIds: ["CN-69"],
    focusNote:
      "Hosts = 2^h - 2, subnet masks & longest-prefix routing table match.",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "Family #32 (Subnetting 120s) + Formula CN-F1",
    projectedCumulativeMarks: 80.4,
  },
  {
    phase: "Phase 3: High Score, Heavy",
    subjectShort: "Networks",
    subjectId: "CN",
    title: "3. Network Layer Pt 2: Fragmentation/ARP/NAT -> Routing (DV/OSPF)",
    topicIds: ["CN-74", "CN-72"],
    focusNote:
      "Builds on IP addressing: IPv4 8-byte offsets, ARP/NAT -> Count-to-infinity & Dijkstra OSPF.",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "15 Fragmentation & Routing Table PYQs",
    projectedCumulativeMarks: 82.4,
  },
  {
    phase: "Phase 3: High Score, Heavy",
    subjectShort: "Networks",
    subjectId: "CN",
    title: "4. Transport (Sliding Window/TCP) -> Application Layer (DNS/HTTP/SMTP)",
    topicIds: ["CN-70", "CN-73"],
    focusNote:
      "Stop-and-wait/GBN/SR, cwnd slow start & AIMD -> Persistent vs non-persistent HTTP RTTs.",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "Family #33 (TCP/Sliding window 180s) + Formula CN-F2",
    projectedCumulativeMarks: 85.2,
  },
  {
    phase: "Phase 3: High Score, Heavy",
    subjectShort: "TOC",
    subjectId: "TOC",
    title: "1. Regular Languages: DFA/NFA, Regex, Minimisation & Counting",
    topicIds: ["TOC-45", "TOC-49"],
    focusNote:
      "Automata foundation first: Minimal DFAs, Myhill-Nerode, Pumping Lemma & string counting.",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "Family #18 (Min DFA states 150s) + Formula TOC-F1",
    projectedCumulativeMarks: 88.4,
  },
  {
    phase: "Phase 3: High Score, Heavy",
    subjectShort: "TOC",
    subjectId: "TOC",
    title: "2. Context-Free Languages: CFG, Ambiguity, CNF & PDA",
    topicIds: ["TOC-46"],
    focusNote:
      "Builds on regular languages: DCFL vs CFL, DPDA vs NPDA, CNF 2|w|-1 derivation steps.",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "Formula TOC-F2 + 12 CFG/PDA GATE PYQs",
    projectedCumulativeMarks: 90.2,
  },
  {
    phase: "Phase 3: High Score, Heavy",
    subjectShort: "TOC",
    subjectId: "TOC",
    title: "3. Closure Properties Matrix -> Turing Machines & Decidability (Rice's)",
    topicIds: ["TOC-47", "TOC-48"],
    focusNote:
      "Requires knowing Reg + CFL + REC/RE classes: Closure table -> Halting problem & Rice's theorem.",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "Families #19, #20 + Formula TOC-F3",
    projectedCumulativeMarks: 93.2,
  },
  {
    phase: "Phase 3: High Score, Heavy",
    subjectShort: "TOC",
    subjectId: "TOC",
    title: "4. TOC Regular, Closure + Decidability Speed Drill",
    topicIds: ["TOC-45", "TOC-47", "TOC-48"],
    focusNote:
      "Lock in rock-steady 8 marks in TOC: 20 rapid classification/decidability PYQs.",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "Timed 20-Q TOC Drill",
    projectedCumulativeMarks: 93.2,
  },
  {
    phase: "Phase 3: High Score, Heavy",
    subjectShort: "OS",
    subjectId: "OS",
    title: "Full-Length Mock #1 (180-Min Exam Simulation)",
    topicIds: ["GA-01", "COA-25", "PDS-32", "DM-14", "OS-56", "CN-69", "TOC-45"],
    focusNote:
      "Strict 180-min attempt order: GA 20m -> 1-mark 40m -> NAT 2-mark -> remaining 2-mark -> Review.",
    dailyGaTask: "Included in Full-Length Mock #1",
    drillOrMockTask: "Full Mock #1 + 90-min Deep Mistake & Negative-Mark Audit",
    projectedCumulativeMarks: 93.2,
    isMockDay: true,
  },
  {
    phase: "Phase 3: High Score, Heavy",
    subjectShort: "Discrete Maths",
    subjectId: "DM",
    title: "Mock #1 Deep Analysis & Phase 3 Weak-Topic Patch",
    topicIds: ["DM-15", "OS-59", "CN-70", "TOC-48"],
    focusNote:
      "Fix every concept gap exposed by Mock #1 before starting Algorithms.",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "Error Log Re-solve + Targeted PYQ Set",
    projectedCumulativeMarks: 93.2,
  },

  // PHASE 4: DAYS 47-53 (Algorithms Selective Polish + PYQ Pass #2 -> 100.0)
  {
    phase: "Phase 4: Selective Polish & PYQs",
    subjectShort: "Algorithms",
    subjectId: "ALGO",
    title: "1. Asymptotics & Master Theorem -> Sorting & Search Bounds",
    topicIds: ["ALGO-39", "ALGO-40"],
    focusNote:
      "Complexity foundation first: Master theorem/recursion trees -> Quick/Merge/Heap sort & Omega(n log n).",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "Family #15 (Recurrence/Growth 120s) + Formulas ALGO-F1, ALGO-F3",
    projectedCumulativeMarks: 95.9,
  },
  {
    phase: "Phase 4: Selective Polish & PYQs",
    subjectShort: "Algorithms",
    subjectId: "ALGO",
    title: "2. Greedy Algorithms (Huffman/Activity) -> Graph Algos (SSSP & MST)",
    topicIds: ["ALGO-42", "ALGO-41"],
    focusNote:
      "Greedy before Dijkstra/Kruskal/Prim: Huffman & activity selection -> BFS/DFS, SSSP & MST.",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "Family #16 (Shortest path/MST 150s) + Formula ALGO-F2",
    projectedCumulativeMarks: 98.3,
  },
  {
    phase: "Phase 4: Selective Polish & PYQs",
    subjectShort: "Algorithms",
    subjectId: "ALGO",
    title: "3. Dynamic Programming (LCS/Knapsack/MCM) -> NP-Completeness",
    topicIds: ["ALGO-43", "ALGO-44"],
    focusNote:
      "Fill DP tables row by row (LCS, 0/1 knapsack, MCM) -> P/NP/NP-Complete polynomial reductions.",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "Family #17 (DP table 180s) + 15 Algo PYQs",
    projectedCumulativeMarks: 100.0,
  },
  {
    phase: "Phase 4: Selective Polish & PYQs",
    subjectShort: "Algorithms",
    subjectId: "ALGO",
    title: "All-36 Repeat Question Families Timed Drill (~78 mins)",
    topicIds: ["ALGO-39", "COA-25", "OS-57", "DBMS-63", "CN-69"],
    focusNote:
      "Attempt 1 question from every single one of the 36 repeating templates at target sec/question.",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "Full 36-Family Drill (78 mins) + check off all 36 families",
    projectedCumulativeMarks: 100.0,
  },
  {
    phase: "Phase 4: Selective Polish & PYQs",
    subjectShort: "PDS",
    subjectId: "PDS",
    title: "Full-Length Mock #2 + High-Yield PYQ Pass #2 (Part 1)",
    topicIds: ["PDS-32", "COA-26", "DBMS-64", "DM-14"],
    focusNote:
      "Morning: Full Mock #2. Afternoon: Second pass on tricky PYQs from PDS, COA, DM, DBMS.",
    dailyGaTask: "Included in Full-Length Mock #2",
    drillOrMockTask: "Full Mock #2 + Error Log update",
    projectedCumulativeMarks: 100.0,
    isMockDay: true,
  },
  {
    phase: "Phase 4: Selective Polish & PYQs",
    subjectShort: "OS",
    subjectId: "OS",
    title: "Full-Length Mock #3 + High-Yield PYQ Pass #2 (Part 2)",
    topicIds: ["OS-56", "CN-70", "TOC-47", "CD-50"],
    focusNote:
      "Morning: Full Mock #3. Afternoon: Second pass on tricky PYQs from OS, Networks, TOC, Compiler.",
    dailyGaTask: "Included in Full-Length Mock #3",
    drillOrMockTask: "Full Mock #3 + Error Log update",
    projectedCumulativeMarks: 100.0,
    isMockDay: true,
  },
  {
    phase: "Phase 4: Selective Polish & PYQs",
    subjectShort: "Discrete Maths",
    subjectId: "DM",
    title: "Error-Log Re-Solve Marathon (All Wrong Questions from Mocks #1–#3)",
    topicIds: ["DM-15", "EM-08", "ALGO-41", "DL-23"],
    focusNote:
      "Re-solve every single missed question from scratch without looking at solutions.",
    dailyGaTask: "15m GA Speed Drill",
    drillOrMockTask: "Clear 100% of Mock #1–#3 Error Log",
    projectedCumulativeMarks: 100.0,
  },

  // PHASE 5: DAYS 54-60 (Final 7-Day Exam Simulation & Formula Lock-In)
  {
    phase: "Phase 5: Final Mock & Formula Lock-In",
    subjectShort: "GA",
    subjectId: "GA",
    title: "Full-Length Mock #4 + Attempt-Order Calibration",
    topicIds: ["GA-01", "GA-03", "PDS-32", "COA-25"],
    focusNote:
      "Practice exact 180-min split: GA (20m) -> 1-mark (40m) -> NAT 2-mark -> remaining 2-mark -> Review (30m).",
    dailyGaTask: "Included in Mock #4 (Target <= 20 min, 15/15)",
    drillOrMockTask: "Full Mock #4 + Time-per-section audit",
    projectedCumulativeMarks: 100.0,
    isMockDay: true,
  },
  {
    phase: "Phase 5: Final Mock & Formula Lock-In",
    subjectShort: "PDS",
    subjectId: "PDS",
    title: "High-Swing Subjects Rapid Revision (PDS, Discrete Maths, Algorithms)",
    topicIds: ["PDS-32", "PDS-33", "DM-14", "DM-15", "ALGO-41"],
    focusNote:
      "Guard against 4–6 mark swings in PDS, DM & Algo by reviewing edge cases and traps.",
    dailyGaTask: "15m GA Warmup",
    drillOrMockTask: "Review 36 Formula Wall cards for PDS, DM, Algo",
    projectedCumulativeMarks: 100.0,
  },
  {
    phase: "Phase 5: Final Mock & Formula Lock-In",
    subjectShort: "COA",
    subjectId: "COA",
    title: "Full-Length Mock #5 + Negative Marking & Trap Audit",
    topicIds: ["COA-25", "COA-26", "OS-59", "DBMS-63"],
    focusNote:
      "Zero blind MCQ guesses; verify NAT decimal rounding and MSQ all-option checks.",
    dailyGaTask: "Included in Mock #5",
    drillOrMockTask: "Full Mock #5 + Negative Penalty Audit",
    projectedCumulativeMarks: 100.0,
    isMockDay: true,
  },
  {
    phase: "Phase 5: Final Mock & Formula Lock-In",
    subjectShort: "Networks",
    subjectId: "CN",
    title: "Core CS Tier A Numerical Sweep (COA, OS, Networks, DBMS, Compiler)",
    topicIds: ["COA-25", "OS-59", "CN-69", "CN-70", "DBMS-65", "CD-50"],
    focusNote:
      "Rapidly revise all 44 Tier A numerical templates and parser/closure tables.",
    dailyGaTask: "15m GA Warmup",
    drillOrMockTask: "5-Second Recall Drill on all 36 Formula Wall cards",
    projectedCumulativeMarks: 100.0,
  },
  {
    phase: "Phase 5: Final Mock & Formula Lock-In",
    subjectShort: "TOC",
    subjectId: "TOC",
    title: "Full-Length Mock #6 (Final Dress Rehearsal)",
    topicIds: ["TOC-47", "TOC-48", "EM-08", "DL-20"],
    focusNote:
      "Simulate actual GATE exam slot timing. Stay calm, skip time-sinks on pass 1, lock NATs.",
    dailyGaTask: "Included in Mock #6",
    drillOrMockTask: "Full Mock #6 + Quick Wrap-up",
    projectedCumulativeMarks: 100.0,
    isMockDay: true,
  },
  {
    phase: "Phase 5: Final Mock & Formula Lock-In",
    subjectShort: "Engg Maths",
    subjectId: "EM",
    title: "36-Formula Wall 5-Second Recall & Error Log Final Pass",
    topicIds: ["EM-08", "EM-09", "DL-21", "TOC-47"],
    focusNote:
      "Zero new topics! Light revision of your Formula Wall, short notes, and final error log.",
    dailyGaTask: "10m Light Verbal/Quant Confidence Set",
    drillOrMockTask: "Verify 36/36 Formula Wall cards mastered",
    projectedCumulativeMarks: 100.0,
  },
  {
    phase: "Phase 5: Final Mock & Formula Lock-In",
    subjectShort: "GA",
    subjectId: "GA",
    title: "Exam-Day Readiness, Strategy Review & Rest",
    topicIds: ["GA-01", "GA-02"],
    focusNote:
      "Review 180-min attempt order (GA -> 1m -> NAT 2m -> 2m -> Review), pack admit card & sleep early.",
    dailyGaTask: "Light mental warmup only",
    drillOrMockTask: "Final Formula Wall skim (20 mins max) + Early sleep",
    projectedCumulativeMarks: 100.0,
  },
];

function addDaysISO(baseDateStr: string, offsetDays: number): Date {
  const parts = baseDateStr.split("-").map(Number);
  const d =
    parts.length === 3 && !parts.some(isNaN)
      ? new Date(parts[0], parts[1] - 1, parts[2])
      : new Date(2026, 11, 7);
  d.setDate(d.getDate() + offsetDays);
  return d;
}

function formatShortDate(d: Date): string {
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return `${weekdays[d.getDay()]}, ${months[d.getMonth()]} ${d.getDate()}`;
}

function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function toUtcDayNumber(iso: string): number {
  const parts = iso.split("-").map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) {
    return Date.UTC(2026, 11, 7) / 86400000;
  }
  return Date.UTC(parts[0], parts[1] - 1, parts[2]) / 86400000;
}

export function diffCalendarDays(fromISO: string, toISO: string): number {
  return Math.round(toUtcDayNumber(toISO) - toUtcDayNumber(fromISO));
}

export function getLocalTodayISO(now: Date = new Date()): string {
  return toISODate(now);
}

export interface DateAwarePlanStatus {
  todayISO: string;
  todayDisplayDate: string;
  isBeforeStart: boolean;
  isAfterEnd: boolean;
  daysUntilStart: number;
  presentDayNumber: number;
  presentDayTask: StudyDayTask;
  missedDays: StudyDayTask[];
  elapsedScheduledDays: number;
  completedScheduledDays: number;
  expectedMarksByToday: number;
  scheduleDeltaDays: number;
}

export function getDateAwarePlanStatus(
  plan: StudyDayTask[],
  state: UserProgressState,
  now: Date = new Date()
): DateAwarePlanStatus {
  const todayISO = getLocalTodayISO(now);
  const todayDisplayDate = formatShortDate(now);
  const diffDays = diffCalendarDays(state.planConfig.startDate, todayISO);

  const isBeforeStart = diffDays < 0;
  const isAfterEnd = diffDays >= plan.length;
  const daysUntilStart = isBeforeStart ? Math.abs(diffDays) : 0;
  const presentDayNumber = isBeforeStart
    ? 1
    : isAfterEnd
    ? plan.length
    : diffDays + 1;

  const presentDayTask =
    plan.find((d) => d.day === presentDayNumber) ?? plan[0];

  const completedSet = new Set(state.completedDays);
  const missedDays = isBeforeStart
    ? []
    : plan.filter(
        (d) => d.day < presentDayNumber && !completedSet.has(d.day)
      );

  const elapsedScheduledDays = isBeforeStart
    ? 0
    : isAfterEnd
    ? plan.length
    : presentDayNumber;

  const completedScheduledDays = plan.filter(
    (d) => d.day <= elapsedScheduledDays && completedSet.has(d.day)
  ).length;

  const expectedMarksByToday = isBeforeStart
    ? 0
    : presentDayTask.projectedCumulativeMarks;

  const scheduleDeltaDays = state.completedDays.length - elapsedScheduledDays;

  return {
    todayISO,
    todayDisplayDate,
    isBeforeStart,
    isAfterEnd,
    daysUntilStart,
    presentDayNumber,
    presentDayTask,
    missedDays,
    elapsedScheduledDays,
    completedScheduledDays,
    expectedMarksByToday,
    scheduleDeltaDays,
  };
}

export function generate60DayPlan(config: PlanConfig): StudyDayTask[] {
  const topicTierMap = new Map(TOPICS_BANK.map((t) => [t.id, t.tier]));
  const blueprint =
    config.mode === "custom_cd_parsing_opt_toc"
      ? CUSTOM_60_DAY_BLUEPRINT
      : FULL_60_DAY_BLUEPRINT;

  return blueprint.map((bp, idx) => {
    const dayNum = idx + 1;
    const dateObj = addDaysISO(config.startDate, idx);

    let title = bp.title;
    let focusNote = bp.focusNote;

    if (config.mode === "tier_a_80plus") {
      const hasTierA = bp.topicIds.some((id) => topicTierMap.get(id) === "A");
      if (
        !hasTierA &&
        !bp.isMockDay &&
        bp.phase !== "Phase 5: Final Mock & Formula Lock-In"
      ) {
        title = `${bp.title} [Tier B Optional / Quick Skim]`;
        focusNote = `80+ Tier-A Mode: Skim key formulas here or reallocate hours to ${bp.subjectShort} Tier A PYQs.`;
      }
    }

    return {
      day: dayNum,
      dateStr: toISODate(dateObj),
      displayDate: formatShortDate(dateObj),
      phase: bp.phase,
      subjectShort: bp.subjectShort,
      subjectId: bp.subjectId,
      title,
      topicIds: sortTopicIdsByPrereq(bp.topicIds),
      focusNote,
      dailyGaTask: bp.dailyGaTask,
      drillOrMockTask: bp.drillOrMockTask,
      targetHours: config.dailyHours,
      projectedCumulativeMarks: bp.projectedCumulativeMarks,
      isMockDay: Boolean(bp.isMockDay),
      isOptionalDay: Boolean(bp.isOptionalDay),
    };
  });
}
