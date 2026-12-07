import {
  MilestoneTargets,
  ROADMAP_ORDER,
  RoiAssumptions,
  RoiCategory,
  SubjectData,
  TOPICS_BANK,
  TopicItem,
  YEARS,
} from "@/data/gateData";

export interface ComputedSubject extends SubjectData {
  avgMarks: number;
  paperShare: number; // 0..1
  rank: number;
  minMarks: number;
  maxMarks: number;
  swing: number;
  change21to25: number;
  roi: number; // marks per 10 hours
  easeIndex: number; // 0..10
  category: RoiCategory;
}

export interface ComputedTopic extends TopicItem {
  estMarksPerYear: number;
  rank: number;
}

export interface ComputedRoadmapRow {
  order: number;
  phase: string;
  shortName: string;
  fullName: string;
  hours: number;
  avgMarks: number;
  cumulativeHours: number;
  cumulativeMarks: number;
  paperCoveredPct: number;
  marginalRoi: number;
  milestoneLabel: string;
}

export function computeSubjects(
  subjects: SubjectData[],
  assumptions: RoiAssumptions
): ComputedSubject[] {
  const base = subjects.map((s) => {
    const vals = YEARS.map((y) => s.marks[y]);
    const avgMarks = vals.reduce((a, b) => a + b, 0) / vals.length;
    const minMarks = Math.min(...vals);
    const maxMarks = Math.max(...vals);
    const swing = maxMarks - minMarks;
    const change21to25 = s.marks[2025] - s.marks[2021];
    const roi = s.prepHours > 0 ? (avgMarks / s.prepHours) * 10 : 0;

    const lowDiffScore = 10 - s.difficulty;
    const timeScore = Math.max(
      0,
      10 * (1 - s.prepHours / Math.max(1, assumptions.hoursZeroScore))
    );
    const easeIndex =
      assumptions.weightLowDifficulty * lowDiffScore +
      assumptions.weightPredictability * s.predictability +
      assumptions.weightShortPrepTime * timeScore;

    let category: RoiCategory;
    if (easeIndex >= assumptions.quickWinMinEase) {
      category = "Quick Win";
    } else if (roi >= assumptions.smartInvestmentMinRoi) {
      category = "Smart Investment";
    } else if (
      avgMarks >= assumptions.highScoreMinMarks &&
      s.prepHours >= assumptions.timeHungryMinHours
    ) {
      category = "High Score, Time-Hungry";
    } else {
      category = "Selective Study";
    }

    return {
      ...s,
      avgMarks,
      paperShare: avgMarks / 100,
      rank: 0,
      minMarks,
      maxMarks,
      swing,
      change21to25,
      roi,
      easeIndex,
      category,
    };
  });

  // Rank descending by avgMarks (tie-breaker: preserve Excel rank order via original array index)
  const ranked = [...base].sort((a, b) => b.avgMarks - a.avgMarks);
  ranked.forEach((item, idx) => {
    item.rank = idx + 1;
  });

  return base.map((b) => {
    const r = ranked.find((x) => x.id === b.id)!;
    return { ...b, rank: r.rank };
  });
}

export function computeTopics(
  computedSubjects: ComputedSubject[]
): ComputedTopic[] {
  const byName = new Map(computedSubjects.map((s) => [s.name, s]));
  const withMarks = TOPICS_BANK.map((t, index) => {
    const subj = byName.get(t.subjectName);
    const estMarksPerYear = subj
      ? t.shareOfSubject * subj.avgMarks
      : 0;
    return { ...t, estMarksPerYear, _index: index };
  });

  const sorted = [...withMarks].sort((a, b) => {
    if (Math.abs(b.estMarksPerYear - a.estMarksPerYear) > 1e-9) {
      return b.estMarksPerYear - a.estMarksPerYear;
    }
    return a._index - b._index;
  });

  const rankMap = new Map<string, number>();
  sorted.forEach((item, idx) => rankMap.set(item.id, idx + 1));

  return withMarks.map(({ _index, ...rest }) => ({
    ...rest,
    rank: rankMap.get(rest.id) ?? 0,
  }));
}

export function computeRoadmap(
  computedSubjects: ComputedSubject[],
  milestones: MilestoneTargets
): ComputedRoadmapRow[] {
  const byShort = new Map(computedSubjects.map((s) => [s.shortName, s]));
  let cumHours = 0;
  let cumMarks = 0;

  return ROADMAP_ORDER.map((step) => {
    const subj = byShort.get(step.shortName);
    const hours = subj?.prepHours ?? 0;
    const avgMarks = subj?.avgMarks ?? 0;
    cumHours += hours;
    cumMarks += avgMarks;

    const reached: string[] = [];
    if (cumMarks >= milestones.targetC) {
      reached.push("Target C reached");
    } else if (cumMarks >= milestones.targetB) {
      reached.push("Target B reached");
    } else if (cumMarks >= milestones.targetA) {
      reached.push("Target A reached");
    }

    return {
      order: step.order,
      phase: step.phase,
      shortName: step.shortName,
      fullName: subj?.name ?? step.shortName,
      hours,
      avgMarks,
      cumulativeHours: cumHours,
      cumulativeMarks: Number(cumMarks.toFixed(2)),
      paperCoveredPct: Number(cumMarks.toFixed(2)),
      marginalRoi: subj?.roi ?? 0,
      milestoneLabel: reached.join(", "),
    };
  });
}

export function findMilestoneHours(
  roadmap: ComputedRoadmapRow[],
  targetMarks: number
): { hours: number | null; subject: string | null } {
  const hit = roadmap.find((r) => r.cumulativeMarks >= targetMarks);
  if (!hit) return { hours: null, subject: null };
  return { hours: hit.cumulativeHours, subject: hit.shortName };
}

export function formatNum(n: number, decimals = 2): string {
  if (Number.isInteger(n)) return String(n);
  return Number(n.toFixed(decimals)).toString();
}
