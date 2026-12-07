"use client";

import React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Flame,
  Layers,
  Sparkles,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";
import { YEARS } from "@/data/gateData";
import {
  FIVE_THINGS_TO_KNOW,
  TWENTY_FIVE_YEAR_STATS,
} from "@/data/gateExtendedData";
import {
  ComputedSubject,
  ComputedTopic,
  formatNum,
} from "@/lib/gateCalculations";
import {
  TopicProgress,
  UserProgressState,
  generate60DayPlan,
  getNextStudyRecommendation,
  getSubjectCompletion,
  getTopicProgress,
} from "@/lib/studyPlanner";
import {
  CategoryBadge,
  DifficultyDots,
  TierBadge,
  TrendBadge,
} from "@/components/ui/Badges";
import { DarkChartTooltip } from "@/components/charts/ChartTooltip";

interface OverviewViewProps {
  subjects: ComputedSubject[];
  topics: ComputedTopic[];
  selectedSubjectId: string;
  onSelectSubject: (id: string) => void;
  progress: UserProgressState;
  onUpdateTopicProgress: (topicId: string, patch: Partial<TopicProgress>) => void;
  onToggleDayComplete: (day: number) => void;
  onNavigateTab: (
    tab:
      | "subject"
      | "syllabus"
      | "plan60"
      | "formulas"
  ) => void;
  onOpenSubjectHub: (subjectId: string) => void;
}

const TOPIC_COLORS = [
  "#6366f1",
  "#10b981",
  "#06b6d4",
  "#f59e0b",
  "#a855f7",
  "#ec4899",
  "#3b82f6",
];

export function OverviewView({
  subjects,
  topics,
  selectedSubjectId,
  onSelectSubject,
  progress,
  onUpdateTopicProgress,
  onToggleDayComplete,
  onNavigateTab,
  onOpenSubjectHub,
}: OverviewViewProps) {
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const selected =
    subjects.find((s) => s.id === selectedSubjectId) ??
    subjects.find((s) => s.id === "COA") ??
    subjects[0];

  const subjectTopics = topics
    .filter((t) => t.subjectName === selected.name)
    .sort((a, b) => b.estMarksPerYear - a.estMarksPerYear);

  const recommendation = getNextStudyRecommendation(subjects, topics, progress);
  const plan = React.useMemo(
    () => generate60DayPlan(progress.planConfig),
    [progress.planConfig]
  );
  const todayPlan =
    plan.find((d) => d.day === recommendation.suggestedDayNumber) ?? plan[0];

  const todayTopics = React.useMemo(() => {
    const map = new Map(topics.map((t) => [t.id, t]));
    const uniqueIds = Array.from(new Set(todayPlan.topicIds));
    return uniqueIds
      .map((id) => map.get(id))
      .filter((t): t is ComputedTopic => Boolean(t));
  }, [topics, todayPlan.topicIds]);

  const selectedSummary = getSubjectCompletion(selected, topics, progress);

  // Dashboard Top KPIs (computed dynamically)
  const coreSubjects = subjects.filter((s) => s.isCoreCS);
  const biggestCore = [...coreSubjects].sort(
    (a, b) => b.avgMarks - a.avgMarks
  )[0];
  const bestRoiCore = [...coreSubjects].sort((a, b) => b.roi - a.roi)[0];
  const top5Marks = [...subjects]
    .sort((a, b) => b.avgMarks - a.avgMarks)
    .slice(0, 5)
    .reduce((acc, s) => acc + s.avgMarks, 0);

  const quickWins = subjects.filter((s) => s.category === "Quick Win");
  const quickWinMarks = quickWins.reduce((acc, s) => acc + s.avgMarks, 0);
  const quickWinHours = quickWins.reduce((acc, s) => acc + s.prepHours, 0);
  const tierACount = topics.filter((t) => t.tier === "A").length;

  const yearSeries = YEARS.map((y) => ({
    year: String(y),
    marks: selected.marks[y],
  }));

  const comparisonData = [...subjects]
    .sort((a, b) => b.avgMarks - a.avgMarks)
    .map((s) => ({
      id: s.id,
      name: s.shortName,
      avgMarks: Number(s.avgMarks.toFixed(2)),
      isSelected: s.id === selected.id,
    }));

  const topicChartData = subjectTopics.map((t, i) => ({
    name: t.topic.split(":")[0],
    fullName: t.topic,
    marks: Number(t.estMarksPerYear.toFixed(2)),
    sharePct: Number((t.shareOfSubject * 100).toFixed(0)),
    color: TOPIC_COLORS[i % TOPIC_COLORS.length],
  }));

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="space-y-6">
      {/* TOP ROW: 40% Left Squarish Today's Target + 60% Right 25-Year Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-[2fr_3fr] gap-5 items-stretch">
        {/* LEFT (40%): TODAY'S TARGET — Squarish, Minimal Box */}
        <div className="glass-card rounded-2xl p-5 border border-indigo-500/30 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">
                <Calendar className="w-3.5 h-3.5" />
                Today&apos;s Target
              </span>
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                Day {todayPlan.day}/60 · {todayPlan.displayDate}
              </span>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2">
              <button
                onClick={() => onOpenSubjectHub(todayPlan.subjectId)}
                className="inline-flex items-center gap-1.5 text-lg font-bold text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors"
              >
                <span>{todayPlan.subjectShort}</span>
                <ArrowRight className="w-4 h-4 text-indigo-500" />
              </button>
              <span className="text-xs font-mono px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {todayPlan.targetHours}h
              </span>
            </div>

            {/* Minimal Topic List */}
            <div className="mt-3 space-y-2">
              {todayTopics.map((t) => {
                const tp = getTopicProgress(progress, t.id);
                const done = tp.status === "completed" || tp.status === "revised";
                return (
                  <button
                    key={t.id}
                    onClick={() =>
                      onUpdateTopicProgress(t.id, {
                        status: done ? "not_started" : "completed",
                      })
                    }
                    title="Click to toggle topic completion"
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs transition-all text-left ${
                      done
                        ? "bg-emerald-500/15 border-emerald-500/35 text-emerald-800 dark:text-emerald-200"
                        : "bg-slate-50 dark:bg-slate-900/70 border-slate-200/80 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:border-indigo-400/60"
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <CheckCircle2
                        className={`w-3.5 h-3.5 shrink-0 ${
                          done ? "text-emerald-500" : "text-slate-400"
                        }`}
                      />
                      <span
                        className={`line-clamp-2 sm:truncate ${
                          done ? "line-through opacity-75 font-medium" : "font-medium"
                        }`}
                      >
                        {t.topic}
                      </span>
                    </span>
                    <span className="text-[10px] font-mono opacity-70 shrink-0">
                      Tier {t.tier}
                    </span>
                  </button>
                );
              })}

              {/* Daily GA from 60-Day Plan (when main subject isn't already GA) */}
              {todayPlan.subjectId !== "GA" && todayPlan.dailyGaTask && (
                <button
                  onClick={() => onOpenSubjectHub("GA")}
                  title="Open General Aptitude in Subject Hub"
                  className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/15 text-xs transition-all text-left"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 shrink-0">
                      + GA
                    </span>
                    <span className="line-clamp-2 sm:truncate font-medium text-emerald-900 dark:text-emerald-100">
                      {todayPlan.dailyGaTask.replace(/^\d+m\s*GA:\s*/i, "")}
                    </span>
                  </span>
                  <ArrowRight className="w-3 h-3 text-emerald-600 dark:text-emerald-300 shrink-0" />
                </button>
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-800/70 flex items-center justify-between gap-2">
            <button
              onClick={() => onNavigateTab("plan60")}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-300 hover:underline"
            >
              60-Day Plan →
            </button>
            <button
              onClick={() => onToggleDayComplete(todayPlan.day)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                progress.completedDays.includes(todayPlan.day)
                  ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35"
                  : "bg-indigo-600 hover:bg-indigo-500 text-white"
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {progress.completedDays.includes(todayPlan.day)
                ? `Day ${todayPlan.day} Done`
                : `Mark Day ${todayPlan.day} Done`}
            </button>
          </div>
        </div>

        {/* RIGHT (60%): 25-YEAR DECODED STATS + 5 THINGS TO KNOW */}
        <div className="glass-card rounded-2xl p-5 flex flex-col justify-between space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-500" />
                25 Years of GATE CS Decoded ({TWENTY_FIVE_YEAR_STATS.yearsSpan})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {TWENTY_FIVE_YEAR_STATS.totalQuestionsAnalyzed} questions analyzed ·{" "}
                {TWENTY_FIVE_YEAR_STATS.questionsPerPaper} Qs / {TWENTY_FIVE_YEAR_STATS.totalMarks} marks ·{" "}
                {TWENTY_FIVE_YEAR_STATS.tierAConcepts}/{TWENTY_FIVE_YEAR_STATS.groupedConcepts} Tier A ·{" "}
                {TWENTY_FIVE_YEAR_STATS.repeatFamilies} families ·{" "}
                {TWENTY_FIVE_YEAR_STATS.formulasCount} cold formulas
              </p>
            </div>
            <button
              onClick={() => onNavigateTab("formulas")}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-300 hover:underline shrink-0"
            >
              Formula Wall →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
            {FIVE_THINGS_TO_KNOW.map((item) => (
              <div
                key={item.id}
                className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800/80 p-3"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </span>
                </div>
                <div className="mt-0.5 text-[11px] font-mono font-semibold text-indigo-600 dark:text-indigo-300">
                  {item.metric}
                </div>
                <p className="mt-1 text-[11px] leading-snug text-slate-600 dark:text-slate-400">
                  {item.summary}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 5 Executive KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        <div className="glass-card rounded-2xl p-4 relative overflow-hidden">
          <div className="flex items-center justify-between text-xs font-medium text-indigo-600 dark:text-indigo-300/90 uppercase tracking-wider">
            <span>Biggest Core-CS</span>
            <Flame className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            {biggestCore.shortName}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <span className="text-indigo-600 dark:text-indigo-300 font-semibold">
              {formatNum(biggestCore.avgMarks, 1)}
            </span>{" "}
            marks / year on average
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs font-medium text-cyan-600 dark:text-cyan-300/90 uppercase tracking-wider">
            <span>Top-5 Subjects</span>
            <Award className="w-4 h-4 text-cyan-500 dark:text-cyan-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {formatNum(top5Marks, 1)}
            <span className="text-sm font-normal text-slate-500 dark:text-slate-400 ml-1">/ 100</span>
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            marks from just 5 subjects
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs font-medium text-emerald-600 dark:text-emerald-300/90 uppercase tracking-wider">
            <span>Quick-Win Marks</span>
            <Zap className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {formatNum(quickWinMarks, 1)}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            in only{" "}
            <span className="text-emerald-600 dark:text-emerald-300 font-semibold">
              {quickWinHours}
            </span>{" "}
            study hours
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs font-medium text-teal-600 dark:text-teal-300/90 uppercase tracking-wider">
            <span>Evergreen Topics</span>
            <Layers className="w-4 h-4 text-teal-500 dark:text-teal-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {tierACount}
            <span className="text-sm font-normal text-slate-500 dark:text-slate-400 ml-1">
              / {topics.length}
            </span>
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Tier A concepts appear almost every year
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs font-medium text-amber-600 dark:text-amber-300/90 uppercase tracking-wider">
            <span>Best Core ROI</span>
            <TrendingUp className="w-4 h-4 text-amber-500 dark:text-amber-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {bestRoiCore.shortName}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <span className="text-amber-600 dark:text-amber-300 font-semibold">
              {bestRoiCore.roi.toFixed(2)}
            </span>{" "}
            marks per 10 prep-hours
          </div>
        </div>
      </div>

      {/* Subject Selector Bar */}
      <div className="glass-card rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              <Sparkles className="w-3.5 h-3.5" />
              Interactive Subject Selector · {selectedSummary.completionPct}% Tracked
            </div>
            <h2 className="mt-1 text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              {selected.name}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => onOpenSubjectHub(selected.id)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors"
            >
              Open & Track {selected.shortName} <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <label
              htmlFor="subject-select"
              className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap"
            >
              Jump to:
            </label>
            <select
              id="subject-select"
              value={selected.id}
              onChange={(e) => onSelectSubject(e.target.value)}
              className="rounded-xl bg-slate-50 dark:bg-[#0B1222] border border-indigo-500/40 px-3.5 py-2 text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  #{s.rank} · {s.name} ({formatNum(s.avgMarks, 1)}m)
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Quick Pills */}
        <div className="mt-4 flex flex-wrap gap-2">
          {subjects.map((s) => {
            const active = s.id === selected.id;
            const sum = getSubjectCompletion(s, topics, progress);
            return (
              <button
                key={s.id}
                onClick={() => onSelectSubject(s.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                  active
                    ? "bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-200 border-indigo-400 dark:border-indigo-400/60 shadow-sm shadow-indigo-500/10 dark:shadow-indigo-500/20"
                    : "bg-slate-100/80 dark:bg-slate-900/60 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:text-slate-900 dark:hover:text-slate-200"
                }`}
              >
                {s.shortName}
                <span className="ml-1.5 text-[11px] opacity-75 font-mono tabular-nums">
                  {formatNum(s.avgMarks, 1)}m
                </span>
                {sum.completionPct > 0 && (
                  <span className="ml-1.5 text-[10px] font-mono text-emerald-600 dark:text-emerald-300">
                    ({sum.completionPct}%)
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Snapshot + Trend Chart + Topic Share */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Subject Snapshot */}
        <div className="xl:col-span-4 glass-card rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Subject Snapshot
              </h3>
              <CategoryBadge category={selected.category} />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800/80 p-3">
                <div className="text-xs text-slate-500 dark:text-slate-400">Avg Marks / Yr</div>
                <div className="mt-1 text-xl font-bold text-slate-900 dark:text-white font-mono tabular-nums">
                  {formatNum(selected.avgMarks, 1)}
                </div>
                <div className="text-[11px] text-slate-500 tabular-nums">
                  {(selected.paperShare * 100).toFixed(1)}% of paper
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800/80 p-3">
                <div className="text-xs text-slate-500 dark:text-slate-400">Rank (of 12)</div>
                <div className="mt-1 text-xl font-bold text-indigo-600 dark:text-indigo-300 font-mono tabular-nums">
                  #{selected.rank}
                </div>
                <div className="mt-0.5">
                  <TrendBadge trend={selected.trend25Yr} />
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800/80 p-3">
                <div className="text-xs text-slate-500 dark:text-slate-400">Ease Index (0–10)</div>
                <div className="mt-1 text-xl font-bold text-emerald-600 dark:text-emerald-300 font-mono tabular-nums">
                  {selected.easeIndex.toFixed(2)}
                </div>
                <div className="text-[11px] text-slate-500">
                  Diff {selected.difficulty}/10 · Pred {selected.predictability}/10
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800/80 p-3">
                <div className="text-xs text-slate-500 dark:text-slate-400">ROI / 10 Hours</div>
                <div className="mt-1 text-xl font-bold text-amber-600 dark:text-amber-300 font-mono tabular-nums">
                  {selected.roi.toFixed(2)}
                </div>
                <div className="text-[11px] text-slate-500 flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {selected.prepHours}h est. prep
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-500/25 p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
              <Target className="w-3.5 h-3.5" /> Preparation Strategy
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              {selected.approach}
            </p>
          </div>
        </div>

        {/* 2021-2025 Marks Trend Area Chart */}
        <div className="xl:col-span-4 glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                2021–2025 Marks Trend
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Min {selected.minMarks} · Max {selected.maxMarks} · Swing{" "}
                {selected.swing} marks
              </p>
            </div>
            <span className="text-xs font-mono text-indigo-700 dark:text-indigo-300 bg-indigo-500/10 px-2 py-1 rounded-md border border-indigo-500/20">
              Avg {formatNum(selected.avgMarks, 1)}
            </span>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={yearSeries}
                margin={{ top: 10, right: 12, left: -18, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="marksGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--chart-grid)"
                  vertical={false}
                />
                <XAxis
                  dataKey="year"
                  stroke="var(--chart-axis)"
                  fontSize={12}
                  tickLine={false}
                />
                <YAxis
                  stroke="var(--chart-axis)"
                  fontSize={12}
                  tickLine={false}
                  domain={[0, (dataMax: number) => Math.max(16, dataMax + 2)]}
                />
                <Tooltip content={<DarkChartTooltip suffix=" marks" />} />
                <ReferenceLine
                  y={selected.avgMarks}
                  stroke="#10b981"
                  strokeDasharray="4 4"
                  label={{
                    value: "5-Yr Avg",
                    position: "insideTopRight",
                    fill: "#10b981",
                    fontSize: 11,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="marks"
                  name={selected.shortName}
                  stroke="#6366f1"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#marksGrad)"
                  dot={{ r: 4, fill: "#6366f1", stroke: "var(--chart-surface)", strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: "#06b6d4" }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Selected Subject Topic Share Donut */}
        <div className="xl:col-span-4 glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Topic Marks Breakdown
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {subjectTopics.length} grouped concepts summing to{" "}
                {formatNum(selected.avgMarks, 1)} marks
              </p>
            </div>
          </div>

          <div className="h-60 w-full flex items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={topicChartData}
                  dataKey="marks"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={82}
                  paddingAngle={3}
                  stroke="var(--chart-surface)"
                  strokeWidth={2}
                >
                  {topicChartData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<DarkChartTooltip suffix=" m/yr" />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-600 dark:text-slate-300">
            {topicChartData.slice(0, 4).map((t, i) => (
              <div key={i} className="flex items-center gap-1.5 truncate max-w-[48%]">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: t.color }}
                />
                <span className="truncate">{t.name}</span>
                <span className="font-mono text-slate-500 dark:text-slate-400">({t.sharePct}%)</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* All Subjects vs Selected Subject Comparison Bar Chart */}
      <div className="glass-card rounded-2xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              All 12 Subjects vs {selected.shortName} (5-Year Avg Marks)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Click any bar to switch the active subject dashboard
            </p>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Highlighted:{" "}
            <strong className="text-cyan-600 dark:text-cyan-300">{selected.shortName}</strong>
          </span>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={comparisonData}
              margin={{ top: 8, right: 12, left: -16, bottom: 8 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--chart-grid)"
                vertical={false}
              />
              <XAxis
                dataKey="name"
                stroke="var(--chart-axis)"
                fontSize={11}
                tickLine={false}
                interval={0}
                angle={-18}
                textAnchor="end"
                height={48}
              />
              <YAxis stroke="var(--chart-axis)" fontSize={12} tickLine={false} />
              <Tooltip content={<DarkChartTooltip suffix=" avg marks" />} />
              <Bar
                dataKey="avgMarks"
                name="5-Yr Avg Marks"
                radius={[6, 6, 0, 0]}
                cursor="pointer"
                onClick={(data) => {
                  if (data?.id) onSelectSubject(data.id);
                }}
              >
                {comparisonData.map((entry) => (
                  <Cell
                    key={entry.id}
                    fill={entry.isSelected ? "#06b6d4" : "var(--chart-bar-muted)"}
                    stroke={entry.isSelected ? "#22d3ee" : "transparent"}
                    strokeWidth={1.5}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Topic Map for Selected Subject */}
      <div className="glass-card rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
            <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
              Topic Map for {selected.shortName} (25-Year Concept Groupings)
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Tier A = almost every year · Tier B = most years · Tier C = occasional
          </p>
        </div>

        {/* Mobile Cards (< md) */}
        <div className="md:hidden space-y-2.5">
          {subjectTopics.map((t) => {
            const tp = getTopicProgress(progress, t.id);
            const done = tp.status === "completed" || tp.status === "revised";
            return (
              <div
                key={t.id}
                className="rounded-xl border border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/50 p-3 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <TierBadge tier={t.tier} />
                    <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-300">
                      {formatNum(t.estMarksPerYear, 2)} m/yr
                    </span>
                  </div>
                  <button
                    onClick={() =>
                      onUpdateTopicProgress(t.id, {
                        status: done ? "not_started" : "completed",
                      })
                    }
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${
                      done
                        ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35"
                        : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    {done ? "✓ Done" : "Mark Done"}
                  </button>
                </div>
                <div className="text-xs font-semibold text-slate-900 dark:text-white">
                  {t.topic}
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-400">
                  {t.concept}
                </div>
                <div className="flex items-center justify-between gap-2 rounded-lg bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 font-mono text-[11px] text-cyan-800 dark:text-cyan-200">
                  <span className="break-all">{t.formulaTrick}</span>
                  <button
                    onClick={() => handleCopy(t.id, t.formulaTrick)}
                    className="text-slate-400 shrink-0"
                  >
                    {copiedId === t.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop Table (>= md) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Topic (Grouped Concept)</th>
                <th className="py-2.5 px-3">Tier</th>
                <th className="py-2.5 px-3 text-right">Est. Marks/Yr</th>
                <th className="py-2.5 px-3">Difficulty</th>
                <th className="py-2.5 px-3">Concept</th>
                <th className="py-2.5 px-3">Formula / Trick</th>
                <th className="py-2.5 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70 text-xs">
              {subjectTopics.map((t, idx) => {
                const tp = getTopicProgress(progress, t.id);
                const done = tp.status === "completed" || tp.status === "revised";
                return (
                  <tr
                    key={t.id}
                    className="hover:bg-slate-100/70 dark:hover:bg-slate-800/35 transition-colors align-top"
                  >
                    <td className="py-3 px-3 font-mono text-slate-500 dark:text-slate-400">
                      {idx + 1}
                    </td>
                    <td className="py-3 px-3 font-medium text-slate-900 dark:text-slate-100 max-w-[210px]">
                      <div>{t.topic}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5 font-mono">
                        {t.id} · {(t.shareOfSubject * 100).toFixed(0)}% share
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <TierBadge tier={t.tier} />
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-semibold text-emerald-600 dark:text-emerald-300 tabular-nums">
                      {formatNum(t.estMarksPerYear, 2)}
                    </td>
                    <td className="py-3 px-3">
                      <DifficultyDots level={t.difficulty} />
                    </td>
                    <td className="py-3 px-3 text-slate-600 dark:text-slate-300 max-w-[180px]">
                      {t.concept}
                    </td>
                    <td className="py-3 px-3 max-w-[240px]">
                      <div className="flex items-start justify-between gap-2 rounded-lg bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 font-mono text-[11px] text-cyan-800 dark:text-cyan-200">
                        <span>{t.formulaTrick}</span>
                        <button
                          onClick={() => handleCopy(t.id, t.formulaTrick)}
                          title="Copy formula"
                          className="text-slate-400 hover:text-slate-700 dark:hover:text-white shrink-0 mt-0.5"
                        >
                          {copiedId === t.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <button
                        onClick={() =>
                          onUpdateTopicProgress(t.id, {
                            status: done ? "not_started" : "completed",
                          })
                        }
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border whitespace-nowrap ${
                          done
                            ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35"
                            : tp.status === "in_progress"
                            ? "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/35"
                            : "bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700"
                        }`}
                      >
                        {done
                          ? "✓ Done"
                          : tp.status === "in_progress"
                          ? "Studying"
                          : "Mark Done"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
