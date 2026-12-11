"use client";

import React, { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Clock,
  ExternalLink,
  Flame,
  Info,
  ListChecks,
  SlidersHorizontal,
  Sparkles,
  Trophy,
} from "lucide-react";
import {
  GATE_2027_SYLLABUS_SECTIONS,
  SYLLABUS_SUBTOPICS,
} from "@/data/gateExtendedData";
import {
  PlanConfig,
  PlanMode,
  PlanPhaseId,
  StudyDayTask,
  UserProgressState,
  generate60DayPlan,
  getDateAwarePlanStatus,
  getTopicProgress,
} from "@/lib/studyPlanner";
import { ComputedTopic } from "@/lib/gateCalculations";
import { DarkChartTooltip } from "@/components/charts/ChartTooltip";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface SixtyDayPlanViewProps {
  topics: ComputedTopic[];
  progress: UserProgressState;
  onUpdatePlanConfig: (patch: Partial<PlanConfig>) => void;
  onToggleDayComplete: (day: number) => void;
  onToggleSubtopic?: (key: string) => void;
  onInspectSubject: (subjectId: string) => void;
}

const PHASE_META_BY_MODE: Record<
  PlanMode,
  Array<{ id: PlanPhaseId; days: string; marks: string; color: string }>
> = {
  custom_cd_parsing_opt_toc: [
    { id: "Phase 1: Quick Wins", days: "Days 1–11", marks: "+28.2m", color: "#10b981" },
    {
      id: "Phase 2: Foundation + ROI",
      days: "Days 12–28",
      marks: "+29.0m (57.2)",
      color: "#6366f1",
    },
    {
      id: "Phase 3: High Score, Heavy",
      days: "Days 29–43",
      marks: "+24.6m (81.8)",
      color: "#f59e0b",
    },
    {
      id: "Phase 4: Selective Polish & PYQs",
      days: "Days 44–53",
      marks: "88.6 + 5.4 Opt.",
      color: "#06b6d4",
    },
    {
      id: "Phase 5: Final Mock & Formula Lock-In",
      days: "Days 54–60",
      marks: "Mocks #5–7 + Recall",
      color: "#ec4899",
    },
  ],
  balanced_all: [
    { id: "Phase 1: Quick Wins", days: "Days 1–12", marks: "+31.6m", color: "#10b981" },
    {
      id: "Phase 2: Foundation + ROI",
      days: "Days 13–28",
      marks: "+29.0m (60.6)",
      color: "#6366f1",
    },
    {
      id: "Phase 3: High Score, Heavy",
      days: "Days 29–46",
      marks: "+32.6m (93.2)",
      color: "#f59e0b",
    },
    {
      id: "Phase 4: Selective Polish & PYQs",
      days: "Days 47–53",
      marks: "+6.8m (100)",
      color: "#06b6d4",
    },
    {
      id: "Phase 5: Final Mock & Formula Lock-In",
      days: "Days 54–60",
      marks: "6 Mocks + Recall",
      color: "#ec4899",
    },
  ],
  tier_a_80plus: [
    { id: "Phase 1: Quick Wins", days: "Days 1–12", marks: "~26.2m (Tier A)", color: "#10b981" },
    {
      id: "Phase 2: Foundation + ROI",
      days: "Days 13–28",
      marks: "~48.0m (Tier A)",
      color: "#6366f1",
    },
    {
      id: "Phase 3: High Score, Heavy",
      days: "Days 29–46",
      marks: "~77.2m (Tier A)",
      color: "#f59e0b",
    },
    {
      id: "Phase 4: Selective Polish & PYQs",
      days: "Days 47–53",
      marks: "~81.4m (Tier A)",
      color: "#06b6d4",
    },
    {
      id: "Phase 5: Final Mock & Formula Lock-In",
      days: "Days 54–60",
      marks: "6 Mocks (80+ Tier A)",
      color: "#ec4899",
    },
  ],
};

const PHASE_COLOR_MAP: Record<PlanPhaseId, string> = {
  "Phase 1: Quick Wins": "#10b981",
  "Phase 2: Foundation + ROI": "#6366f1",
  "Phase 3: High Score, Heavy": "#f59e0b",
  "Phase 4: Selective Polish & PYQs": "#06b6d4",
  "Phase 5: Final Mock & Formula Lock-In": "#ec4899",
};

interface SubtopicChecklistProps {
  topicId: string;
  subtopics: string[];
  completedSubtopics: string[];
  onToggleSubtopic?: (key: string) => void;
  compact?: boolean;
}

/** Shared interactive checklist for a topic's official GATE 2027 subtopics. */
function SubtopicChecklist({
  topicId,
  subtopics,
  completedSubtopics,
  onToggleSubtopic,
  compact = false,
}: SubtopicChecklistProps) {
  if (subtopics.length === 0) return null;
  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-1",
        compact ? "pl-4 pt-1 border-t border-border/60" : "pl-1"
      )}
    >
      {subtopics.map((sub) => {
        const subKey = `${topicId}::${sub}`;
        const checked = completedSubtopics.includes(subKey);
        return (
          <label
            key={subKey}
            className={cn(
              "flex items-start gap-1.5 text-slate-600 dark:text-slate-300 cursor-pointer",
              compact ? "text-[10px]" : "text-[11px] gap-2"
            )}
          >
            <input
              type="checkbox"
              checked={checked}
              disabled={!onToggleSubtopic}
              onChange={() => onToggleSubtopic?.(subKey)}
              className="mt-0.5 rounded border-slate-300 dark:border-slate-700 text-emerald-600 focus:ring-emerald-500 shrink-0"
            />
            <span className={checked ? "line-through opacity-60" : ""}>
              {sub}
            </span>
          </label>
        );
      })}
    </div>
  );
}

export function SixtyDayPlanView({
  topics,
  progress,
  onUpdatePlanConfig,
  onToggleDayComplete,
  onToggleSubtopic,
  onInspectSubject,
}: SixtyDayPlanViewProps) {
  const [phaseFilter, setPhaseFilter] = useState<"ALL" | PlanPhaseId>("ALL");
  const [showFilter, setShowFilter] = useState<"all" | "pending" | "mocks">("all");
  const [showTierASubtopicsBoard, setShowTierASubtopicsBoard] = useState(true);

  const { planConfig, completedDays } = progress;
  const plan: StudyDayTask[] = useMemo(
    () => generate60DayPlan(planConfig),
    [planConfig]
  );
  const phaseList = PHASE_META_BY_MODE[planConfig.mode];

  const topicMap = useMemo(
    () => new Map(topics.map((t) => [t.id, t])),
    [topics]
  );

  const dateStatus = useMemo(
    () => getDateAwarePlanStatus(plan, progress),
    [plan, progress]
  );

  const nextDay = dateStatus.presentDayTask;

  const filteredDays = useMemo(() => {
    return plan.filter((d) => {
      if (phaseFilter !== "ALL" && d.phase !== phaseFilter) return false;
      if (showFilter === "pending" && completedDays.includes(d.day)) return false;
      if (showFilter === "mocks" && !d.isMockDay) return false;
      return true;
    });
  }, [plan, phaseFilter, showFilter, completedDays]);

  const chartData = plan.map((d) => ({
    day: `D${d.day}`,
    marks: d.projectedCumulativeMarks,
  }));

  const completionPct = Math.round((completedDays.length / 60) * 100);
  const totalSprintHours = 60 * planConfig.dailyHours;

  return (
    <div className="space-y-6">
      {/* Header & Configuration Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            60-Day GATE CS Master Study Plan
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {planConfig.mode === "custom_cd_parsing_opt_toc"
              ? "Your Custom Scope (~94m): ROI subject-wise days (CD Parsing Only + Optional TOC) with GATE 2027 syllabus topic order inside each subject."
              : planConfig.mode === "tier_a_80plus"
              ? "Tier 1 (80+ Marks): All 44 Tier-A topics & official subtopics in ROI subject-wise days, sequenced by GATE 2027 syllabus inside each subject."
              : "100-Mark Full Syllabus: All 74 topics in ROI subject-wise days with exact GATE 2027 syllabus topic order inside each subject."}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-2.5 text-xs">
          <div className="glass-card rounded-xl px-2.5 sm:px-3 py-2 flex items-center gap-1.5 sm:gap-2">
            <Calendar className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
            <span className="text-slate-500 dark:text-slate-400 hidden sm:inline">Start:</span>
            <input
              type="date"
              value={planConfig.startDate}
              onChange={(e) =>
                onUpdatePlanConfig({ startDate: e.target.value })
              }
              className="bg-transparent font-mono font-semibold text-slate-900 dark:text-white focus:outline-none w-full sm:w-auto min-w-0 text-[11px] sm:text-xs"
            />
          </div>

          <div className="glass-card rounded-xl px-2.5 sm:px-3 py-2 flex items-center gap-1.5 sm:gap-2">
            <Clock className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
            <span className="text-slate-500 dark:text-slate-400 hidden sm:inline">Hrs/Day:</span>
            <select
              value={planConfig.dailyHours}
              onChange={(e) =>
                onUpdatePlanConfig({ dailyHours: Number(e.target.value) })
              }
              className="bg-transparent font-mono font-semibold text-slate-900 dark:text-white focus:outline-none w-full sm:w-auto text-[11px] sm:text-xs"
            >
              {[5, 6, 7, 8, 9, 10, 12].map((h) => (
                <option key={h} value={h} className="dark:bg-slate-900">
                  {h}h ({h * 60}h total)
                </option>
              ))}
            </select>
          </div>

          <div className="col-span-2 glass-card rounded-xl px-2.5 sm:px-3 py-2 flex items-center gap-2">
            <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <select
              value={planConfig.mode}
              onChange={(e) =>
                onUpdatePlanConfig({
                  mode: e.target.value as PlanMode,
                })
              }
              className="bg-transparent font-semibold text-slate-900 dark:text-white focus:outline-none w-full sm:w-auto text-[11px] sm:text-xs"
            >
              <option value="custom_cd_parsing_opt_toc" className="dark:bg-slate-900">
                Your Scope: CD Parsing Only + Opt. TOC (~94m)
              </option>
              <option value="balanced_all" className="dark:bg-slate-900">
                Full 12 Subjects (100 Marks, Syllabus Topic Order)
              </option>
              <option value="tier_a_80plus" className="dark:bg-slate-900">
                Tier 1 (80+ Marks): Tier-A Subtopics in Syllabus Order
              </option>
            </select>
          </div>
        </div>
      </div>

      {/* Custom Scope Info Banner */}
      {planConfig.mode === "custom_cd_parsing_opt_toc" && (
        <div className="rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-500/30 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-start gap-2 text-slate-700 dark:text-slate-200">
            <Info className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <strong>Your Active Scope:</strong>{" "}
              <span className="text-emerald-700 dark:text-emerald-300 font-semibold">
                Compiler Design = Parsing only (Days 6–7, 1.8m)
              </span>{" "}
              ·{" "}
              <span className="text-amber-700 dark:text-amber-300 font-semibold">
                TOC = Skipped from core; DFA, Closure & Decidability only if time permits (Days 49–50, +5.4m)
              </span>{" "}
              · Freed days reinforce COA, PDS, DM, OS, Networks & 7 Mocks.
            </div>
          </div>
          <span className="font-mono text-[11px] font-bold text-indigo-700 dark:text-indigo-300 whitespace-nowrap">
            88.6m Core + 5.4m Opt.
          </span>
        </div>
      )}

      {/* Top Row: Next Day Spotlight + 60-Day Trajectory Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 glass-card rounded-2xl p-4 sm:p-5 border border-indigo-500/30 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                <Sparkles className="size-3.5" />
                {completedDays.length === 60
                  ? "60-Day Sprint Complete!"
                  : dateStatus.isBeforeStart
                  ? `Starts in ${dateStatus.daysUntilStart}d · Day 1`
                  : `Today · Day ${nextDay.day} of 60`}
              </span>
              <span className="text-xs font-mono px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {nextDay.displayDate}
              </span>
            </div>

            <h3 className="mt-2.5 text-lg font-bold text-slate-900 dark:text-white">
              {nextDay.subjectShort}: {nextDay.title}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              {nextDay.focusNote}
            </p>

            {/* Learning Sequence Topics for Spotlight Day */}
            <div className="mt-3 flex flex-col gap-1">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Learning Sequence
              </div>
              <div className="flex flex-wrap gap-1.5">
                {nextDay.topicIds.map((tid, idx) => {
                  const t = topicMap.get(tid);
                  if (!t) return null;
                  const st = getTopicProgress(progress, tid).status;
                  const isTopicDone = st === "completed" || st === "revised";
                  return (
                    <span
                      key={tid}
                      title={t.topic}
                      className={cn(
                        "inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md border",
                        isTopicDone
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 line-through"
                          : "bg-muted/60 text-foreground border-border"
                      )}
                    >
                      <span className="font-mono text-[10px] text-muted-foreground">
                        {idx + 1}.
                      </span>
                      <span className="font-medium truncate max-w-[190px] sm:max-w-[200px]">
                        {t.topic.split(":")[0]}
                      </span>
                      <span className="font-mono text-[10px] text-muted-foreground">
                        (Tier {t.tier})
                      </span>
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="mt-3 space-y-1.5 text-xs">
              <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/25 px-3 py-2 text-emerald-800 dark:text-emerald-200">
                <strong>Daily GA:</strong> {nextDay.dailyGaTask}
              </div>
              <div className="rounded-lg bg-cyan-500/10 border border-cyan-500/25 px-3 py-2 text-cyan-800 dark:text-cyan-200">
                <strong>Drill / Mock:</strong> {nextDay.drillOrMockTask}
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200/80 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-mono text-slate-600 dark:text-slate-300">
              Done:{" "}
              <strong className="text-emerald-600 dark:text-emerald-300">
                {completedDays.length}/60 days
              </strong>{" "}
              ({completionPct}%) · {totalSprintHours}h plan
            </div>
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <button
                onClick={() => onInspectSubject(nextDay.subjectId)}
                className="inline-flex items-center justify-center gap-1 px-2.5 py-2 sm:py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-indigo-400 flex-1 sm:flex-initial"
              >
                Open {nextDay.subjectShort} <ExternalLink className="w-3 h-3" />
              </button>
              <button
                onClick={() => onToggleDayComplete(nextDay.day)}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors flex-1 sm:flex-initial"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {completedDays.includes(nextDay.day)
                  ? "Completed"
                  : `Complete Day ${nextDay.day}`}
              </button>
            </div>
          </div>
        </div>

        {/* Cumulative Marks Curve Over 60 Days */}
        <div className="lg:col-span-7 glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Projected Marks Unlocked Across 60 Days
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {planConfig.mode === "custom_cd_parsing_opt_toc"
                  ? "Quick Wins (D1–11: 28.2m) → Backbone (D12–28: 57.2m) → Heavyweights (D29–43: 81.8m) → Algo + Opt TOC (D44–53: 94m) → 7 Full Mocks"
                  : planConfig.mode === "tier_a_80plus"
                  ? "All 44 Tier-A topics in ROI subject order (syllabus topic sequence): D1–12 (~26.2m) → D13–28 (~48m) → D29–46 (~77.2m) → D47–53 (~81.4m) → 6 Mocks"
                  : "Quick Wins (D1–12: 31.6m) → Backbone (D13–28: 60.6m) → Heavyweights (D29–46: 93.2m) → Algo (D47–53: 100m) → 6 Full Mocks"}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-mono text-emerald-600 dark:text-emerald-300 shrink-0">
              <Trophy className="w-3.5 h-3.5" /> {nextDay.projectedCumulativeMarks}m target
            </span>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{ top: 10, right: 14, left: -18, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="planMarksGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--chart-grid)"
                  vertical={false}
                />
                <XAxis
                  dataKey="day"
                  stroke="var(--chart-axis)"
                  fontSize={11}
                  interval={4}
                />
                <YAxis stroke="var(--chart-axis)" fontSize={11} domain={[0, 105]} />
                <Tooltip content={<DarkChartTooltip suffix=" marks" />} />
                <ReferenceLine
                  y={60}
                  stroke="#06b6d4"
                  strokeDasharray="4 4"
                  label={{ value: "60m", fill: "#06b6d4", fontSize: 10, position: "insideTopLeft" }}
                />
                <ReferenceLine
                  y={80}
                  stroke="#f59e0b"
                  strokeDasharray="4 4"
                  label={{ value: "80m", fill: "#f59e0b", fontSize: 10, position: "insideTopLeft" }}
                />
                <Area
                  type="monotone"
                  dataKey="marks"
                  name="Planned Cumulative Marks"
                  stroke="#10b981"
                  strokeWidth={2.2}
                  fill="url(#planMarksGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 5 Phase Filter Cards (swipeable horizontal row on mobile, unchanged grid on sm/lg) */}
      <div className="flex overflow-x-auto no-scrollbar gap-2.5 pb-1 sm:grid sm:grid-cols-2 lg:grid-cols-5 sm:gap-3 sm:overflow-visible sm:pb-0">
        {phaseList.map((ph) => {
          const active = phaseFilter === ph.id;
          const phaseDays = plan.filter((d) => d.phase === ph.id);
          const phaseDone = phaseDays.filter((d) =>
            completedDays.includes(d.day)
          ).length;

          return (
            <button
              key={ph.id}
              onClick={() => setPhaseFilter(active ? "ALL" : ph.id)}
              className={`min-w-[205px] sm:min-w-0 shrink-0 text-left glass-card rounded-2xl p-3.5 border transition-all ${
                active
                  ? "border-indigo-500 ring-2 ring-indigo-500/20"
                  : "border-slate-200/80 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700"
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-600 dark:text-slate-300">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: ph.color }}
                  />
                  {ph.days}
                </span>
                <span className="text-emerald-600 dark:text-emerald-300 font-bold">
                  {ph.marks}
                </span>
              </div>
              <div className="mt-1.5 text-xs font-bold text-slate-900 dark:text-white truncate">
                {ph.id}
              </div>
              <div className="mt-2 flex items-center gap-2">
                <div className="flex-1 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${(phaseDone / phaseDays.length) * 100}%`,
                      backgroundColor: ph.color,
                    }}
                  />
                </div>
                <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                  {phaseDone}/{phaseDays.length}d
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Filter Bar */}
      <div className="glass-card rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "all", label: `All Days (${plan.length})` },
              {
                id: "pending",
                label: `Pending (${60 - completedDays.length})`,
              },
              {
                id: "mocks",
                label: `Mock Test Days (${plan.filter((d) => d.isMockDay).length})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setShowFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                showFilter === tab.id
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
          {phaseFilter !== "ALL" && (
            <button
              onClick={() => setPhaseFilter("ALL")}
              className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30"
            >
              Clear Phase Filter ({phaseFilter})
            </button>
          )}
        </div>

        <span className="text-xs text-slate-500 dark:text-slate-400">
          Showing {filteredDays.length} days · Check off days as you finish them
        </span>
      </div>

      {/* Tier 1 (80+ Marks) Subtopics by Subject Breakdown in Exact GATE 2027 Order */}
      {planConfig.mode === "tier_a_80plus" && (
        <div className="glass-card rounded-2xl p-4 sm:p-5 border border-amber-500/30">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <ListChecks className="w-4 h-4 text-amber-500 shrink-0" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Tier 1 (80+ Marks) — Every Subject&apos;s Official Subtopics (GATE 2027 Order)
                </h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                All 44 Tier-A topics across Section 1 → Section 10 + General Aptitude with live subtopic checkboxes.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowTierASubtopicsBoard((v) => !v)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
            >
              {showTierASubtopicsBoard ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5" /> Collapse Subtopics
                </>
              ) : (
                <>
                  <ChevronDown className="w-3.5 h-3.5" /> Expand All Subjects
                </>
              )}
            </button>
          </div>

          {showTierASubtopicsBoard && (
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
              {GATE_2027_SYLLABUS_SECTIONS.map((sec) => {
                const secTierATopics = sec.topicIds
                  .map((tid) => topicMap.get(tid))
                  .filter((t): t is ComputedTopic => Boolean(t && t.tier === "A"));
                if (secTierATopics.length === 0) return null;

                return (
                  <div
                    key={sec.id}
                    className="rounded-xl border border-slate-200/80 dark:border-slate-800/80 bg-slate-50/60 dark:bg-slate-900/50 p-3 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-200/70 dark:border-slate-800/70">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 font-mono text-[10px] font-semibold shrink-0">
                          {sec.sectionNumber}
                        </span>
                        <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {sec.title}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-300 shrink-0">
                        {secTierATopics.length} Tier-A
                      </span>
                    </div>

                    <div className="space-y-2">
                      {secTierATopics.map((t) => {
                        const subtopics = SYLLABUS_SUBTOPICS[t.id] ?? [];
                        const st = getTopicProgress(progress, t.id).status;
                        const isTopicDone = st === "completed" || st === "revised";
                        return (
                          <div key={t.id} className="space-y-1">
                            <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-800 dark:text-slate-200">
                              <span className={cn(isTopicDone && "line-through text-emerald-600 dark:text-emerald-400")}>
                                {t.topic}
                              </span>
                              <span className="font-mono text-[10px] text-slate-500 shrink-0">
                                {t.id}
                              </span>
                            </div>
                            <SubtopicChecklist
                              topicId={t.id}
                              subtopics={subtopics}
                              completedSubtopics={progress.completedSubtopics}
                              onToggleSubtopic={onToggleSubtopic}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 60-Day Schedule Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredDays.map((d) => {
          const done = completedDays.includes(d.day);
          const isToday = !dateStatus.isBeforeStart && d.day === dateStatus.presentDayNumber;
          const isMissed = !dateStatus.isBeforeStart && d.day < dateStatus.presentDayNumber && !done;
          const phaseColor = PHASE_COLOR_MAP[d.phase];

          return (
            <div
              key={d.day}
              className={cn(
                "glass-card rounded-2xl p-3.5 sm:p-4 border transition-all",
                done
                  ? "opacity-75 border-emerald-500/35 bg-emerald-500/5"
                  : isToday
                  ? "border-primary ring-1 ring-primary/30"
                  : isMissed
                  ? "border-rose-500/40"
                  : d.isOptionalDay
                  ? "border-dashed border-cyan-500/50"
                  : d.isMockDay
                  ? "border-amber-500/40"
                  : "border-border"
              )}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 sm:gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="text-xs font-mono font-bold px-2 py-0.5 rounded-md text-white"
                      style={{ backgroundColor: phaseColor }}
                    >
                      Day {d.day}
                    </span>
                    <span className="text-xs font-mono text-muted-foreground">
                      {d.displayDate}
                    </span>
                    {isToday && (
                      <Badge className="font-mono text-[10px]">Today</Badge>
                    )}
                    {isMissed && (
                      <Badge variant="destructive" className="font-mono text-[10px]">
                        Missed
                      </Badge>
                    )}
                    <button
                      onClick={() => onInspectSubject(d.subjectId)}
                      className="text-xs font-semibold px-2 py-0.5 rounded-md bg-muted text-foreground hover:bg-accent"
                    >
                      {d.subjectShort}
                    </button>
                    {d.isMockDay && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/35">
                        <Flame className="w-3 h-3" /> Mock Day
                      </span>
                    )}
                    {d.isOptionalDay && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/35">
                        Optional · If Time
                      </span>
                    )}
                  </div>

                  <h4
                    className={`mt-2 text-sm font-bold text-slate-900 dark:text-white ${
                      done ? "line-through opacity-70" : ""
                    }`}
                  >
                    {d.title}
                  </h4>
                </div>

                <button
                  onClick={() => onToggleDayComplete(d.day)}
                  className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                    done
                      ? "bg-emerald-600 text-white border-emerald-600"
                      : "bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-500"
                  }`}
                >
                  {done ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" /> Done
                    </>
                  ) : (
                    <>
                      <Circle className="w-3.5 h-3.5" /> Mark Done
                    </>
                  )}
                </button>
              </div>

              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">
                {d.focusNote}
              </p>

              {/* Topic Sequence linked to live syllabus state (strict prerequisite learning order) */}
              <div className="mt-2.5 flex flex-col gap-1">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Topic Sequence (Learn in Order)
                </div>
                <div className="flex flex-col gap-1">
                  {d.topicIds.map((tid, idx) => {
                    const t = topicMap.get(tid);
                    if (!t) return null;
                    const st = getTopicProgress(progress, tid).status;
                    const isTopicDone = st === "completed" || st === "revised";
                    const subtopics = SYLLABUS_SUBTOPICS[tid] ?? [];
                    return (
                      <div
                        key={tid}
                        className={cn(
                          "rounded-md border px-2.5 py-1.5 space-y-1.5",
                          isTopicDone
                            ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30"
                            : "bg-muted/40 text-foreground border-border"
                        )}
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="flex items-center gap-1.5 min-w-0">
                            <span className="font-mono text-[10px] text-muted-foreground shrink-0">
                              {isTopicDone ? "✓" : `${idx + 1}.`}
                            </span>
                            <span
                              className={cn(
                                "whitespace-normal sm:truncate leading-snug font-medium",
                                isTopicDone && "line-through opacity-80"
                              )}
                            >
                              {t.topic}
                            </span>
                          </span>
                          <span className="font-mono text-[10px] text-muted-foreground shrink-0">
                            {tid} · Tier {t.tier}
                          </span>
                        </div>

                        {planConfig.mode === "tier_a_80plus" && (
                          <SubtopicChecklist
                            topicId={tid}
                            subtopics={subtopics}
                            completedSubtopics={progress.completedSubtopics}
                            onToggleSubtopic={onToggleSubtopic}
                            compact
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-200/70 dark:border-slate-800/70 space-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                <div>
                  <strong className="text-emerald-700 dark:text-emerald-300">
                    GA:
                  </strong>{" "}
                  {d.dailyGaTask}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span>
                    <strong className="text-cyan-700 dark:text-cyan-300">
                      Drill:
                    </strong>{" "}
                    {d.drillOrMockTask}
                  </span>
                  <span className="font-mono text-slate-600 dark:text-slate-300">
                    {d.targetHours}h · Cum: {d.projectedCumulativeMarks}m
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
