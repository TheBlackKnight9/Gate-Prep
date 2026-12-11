import {
  QUESTION_FAMILIES,
  ROADMAP_ORDER,
  TOPICS_BANK,
  Tier,
} from "@/data/gateData";
import {
  FORMULA_WALL,
  GATE_2027_SYLLABUS_SECTIONS,
} from "@/data/gateExtendedData";
import {
  CUSTOM_60_DAY_BLUEPRINT,
  FULL_60_DAY_BLUEPRINT,
  TIER_A_60_DAY_BLUEPRINT,
  type DayBlueprint,
  type PlanPhaseId,
} from "@/data/gate2027Blueprints";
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

const PREREQ_TOPIC_SEQUENCE = GATE_2027_SYLLABUS_SECTIONS.flatMap(
  (section) => section.topicIds
);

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

export type { PlanPhaseId, DayBlueprint };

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
  const blueprint =
    config.mode === "custom_cd_parsing_opt_toc"
      ? CUSTOM_60_DAY_BLUEPRINT
      : config.mode === "tier_a_80plus"
      ? TIER_A_60_DAY_BLUEPRINT
      : FULL_60_DAY_BLUEPRINT;

  return blueprint.map((bp, idx) => {
    const dayNum = idx + 1;
    const dateObj = addDaysISO(config.startDate, idx);

    return {
      day: dayNum,
      dateStr: toISODate(dateObj),
      displayDate: formatShortDate(dateObj),
      phase: bp.phase,
      subjectShort: bp.subjectShort,
      subjectId: bp.subjectId,
      title: bp.title,
      topicIds: sortTopicIdsByPrereq(bp.topicIds),
      focusNote: bp.focusNote,
      dailyGaTask: bp.dailyGaTask,
      drillOrMockTask: bp.drillOrMockTask,
      targetHours: config.dailyHours,
      projectedCumulativeMarks: bp.projectedCumulativeMarks,
      isMockDay: Boolean(bp.isMockDay),
      isOptionalDay: Boolean(bp.isOptionalDay),
    };
  });
}
