"use client";

import React, { useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  BookCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Copy,
  Flame,
  ListChecks,
  NotebookPen,
  Plus,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import { QUESTION_FAMILIES, YEARS } from "@/data/gateData";
import { FORMULA_WALL, SYLLABUS_SUBTOPICS } from "@/data/gateExtendedData";
import { ComputedSubject, ComputedTopic, formatNum } from "@/lib/gateCalculations";
import { useIsMobile } from "@/lib/useIsMobile";
import {
  SubjectCompletionSummary,
  SubjectTracking,
  TopicProgress,
  TopicStatus,
  UserProgressState,
  getSubjectCompletion,
  getSubjectTracking,
  getTopicProgress,
  getTopicScopeTag,
} from "@/lib/studyPlanner";
import {
  CategoryBadge,
  DifficultyDots,
  TierBadge,
  TrendBadge,
} from "@/components/ui/Badges";
import { DarkChartTooltip } from "@/components/charts/ChartTooltip";

interface SubjectDetailViewProps {
  subjects: ComputedSubject[];
  topics: ComputedTopic[];
  selectedSubjectId: string;
  onSelectSubject: (id: string) => void;
  progress: UserProgressState;
  onUpdateTopicProgress: (topicId: string, patch: Partial<TopicProgress>) => void;
  onToggleSubtopic: (key: string) => void;
  onUpdateSubjectTracking: (
    subjectId: string,
    patch: Partial<SubjectTracking>
  ) => void;
  onToggleFamilyPracticed: (familyId: number) => void;
  onToggleFormulaMastered: (formulaId: string) => void;
  onMarkSubjectTierADone: (subjectName: string) => void;
}

const STATUS_META: Record<
  TopicStatus,
  { label: string; badgeClass: string }
> = {
  not_started: {
    label: "Not Started",
    badgeClass:
      "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700",
  },
  in_progress: {
    label: "Studying",
    badgeClass:
      "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/35",
  },
  completed: {
    label: "Completed",
    badgeClass:
      "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35",
  },
  revised: {
    label: "Revised",
    badgeClass:
      "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/35",
  },
};

export function SubjectDetailView({
  subjects,
  topics,
  selectedSubjectId,
  onSelectSubject,
  progress,
  onUpdateTopicProgress,
  onToggleSubtopic,
  onUpdateSubjectTracking,
  onToggleFamilyPracticed,
  onToggleFormulaMastered,
  onMarkSubjectTierADone,
}: SubjectDetailViewProps) {
  const [expandedTopics, setExpandedTopics] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const isMobile = useIsMobile();

  const rankedSubjects = [...subjects].sort((a, b) => a.rank - b.rank);
  const selected =
    subjects.find((s) => s.id === selectedSubjectId) ?? rankedSubjects[0];

  const subjectTopics = topics
    .filter((t) => t.subjectName === selected.name)
    .sort((a, b) => b.estMarksPerYear - a.estMarksPerYear);

  const summary: SubjectCompletionSummary = getSubjectCompletion(
    selected,
    topics,
    progress
  );
  const tracking = getSubjectTracking(progress, selected.id);

  const subjectFamilies = QUESTION_FAMILIES.filter(
    (q) => q.subject === selected.shortName
  );
  const subjectFormulas = FORMULA_WALL.filter(
    (f) => f.subjectId === selected.id
  );

  const yearSeries = YEARS.map((y) => ({
    year: String(y),
    marks: selected.marks[y],
  }));

  const topicBarData = [...subjectTopics]
    .reverse()
    .map((t) => {
      const maxLen = isMobile ? 20 : 34;
      return {
        name:
          t.topic.length > maxLen
            ? `${t.topic.slice(0, maxLen - 1)}…`
            : t.topic,
        marks: Number(t.estMarksPerYear.toFixed(2)),
        tier: t.tier,
      };
    });

  const toggleExpand = (id: string) => {
    setExpandedTopics((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="space-y-6">
      {/* Quick 12-Subject Switcher Strip */}
      <div className="glass-card rounded-2xl p-3.5">
        <div className="flex items-center justify-between gap-2 mb-2.5 px-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            All 12 Subjects · Click any subject to inspect & track
          </span>
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            Sorted by 5-yr weightage rank
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
          {rankedSubjects.map((s) => {
            const sum = getSubjectCompletion(s, topics, progress);
            const active = s.id === selected.id;
            return (
              <button
                key={s.id}
                onClick={() => onSelectSubject(s.id)}
                className={`text-left rounded-xl p-2.5 border transition-all ${
                  active
                    ? "bg-indigo-50 dark:bg-indigo-500/20 border-indigo-400 dark:border-indigo-400/60 shadow-sm"
                    : "bg-slate-50/80 dark:bg-slate-900/60 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className={`text-xs font-bold truncate ${
                      active
                        ? "text-indigo-700 dark:text-indigo-200"
                        : "text-slate-800 dark:text-slate-200"
                    }`}
                  >
                    #{s.rank} {s.shortName}
                  </span>
                  <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                    {formatNum(s.avgMarks, 1)}m
                  </span>
                </div>
                <div className="mt-1.5 flex items-center gap-1.5">
                  <div className="flex-1 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        sum.completionPct >= 80
                          ? "bg-emerald-500"
                          : sum.completionPct > 0
                          ? "bg-indigo-500"
                          : "bg-transparent"
                      }`}
                      style={{ width: `${sum.completionPct}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    {sum.completionPct}%
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Subject Title & Top 5 KPIs (PDF Pages 9-20 Style) */}
      <div className="glass-card rounded-2xl p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded-md bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30">
                Rank #{selected.rank} of 12
              </span>
              <TrendBadge trend={selected.trend25Yr} />
              <CategoryBadge category={selected.category} />
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {selected.isCoreCS ? "Core CS" : "Aptitude / Maths"}
              </span>
            </div>
            <h2 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              {selected.name}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => onMarkSubjectTierADone(selected.name)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-xs font-semibold text-emerald-700 dark:text-emerald-300 transition-colors"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Mark All Tier A Completed ({summary.tierACompleted}/{summary.tierATotal})
            </button>
          </div>
        </div>

        {/* 5 Stat Cards */}
        <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800/80 p-3.5">
            <div className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Avg Marks / Yr
            </div>
            <div className="mt-1 text-2xl font-bold font-mono text-slate-900 dark:text-white tabular-nums">
              {formatNum(selected.avgMarks, 1)}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {(selected.paperShare * 100).toFixed(0)}% of paper · Swing {selected.swing}m
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800/80 p-3.5">
            <div className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Ease Index
            </div>
            <div className="mt-1 text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-300 tabular-nums">
              {selected.easeIndex.toFixed(1)}
              <span className="text-sm font-normal text-slate-400">/10</span>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Diff {selected.difficulty}/10 · Pred {selected.predictability}/10
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800/80 p-3.5">
            <div className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              ROI (Marks / 10h)
            </div>
            <div className="mt-1 text-2xl font-bold font-mono text-amber-600 dark:text-amber-300 tabular-nums">
              {selected.roi.toFixed(2)}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {selected.prepHours} hrs est. prep
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800/80 p-3.5">
            <div className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Marks Unlocked
            </div>
            <div className="mt-1 text-2xl font-bold font-mono text-cyan-600 dark:text-cyan-300 tabular-nums">
              {formatNum(summary.marksUnlocked, 1)}
              <span className="text-sm font-normal text-slate-400">
                /{formatNum(selected.avgMarks, 1)}
              </span>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {summary.completedTopics}/{summary.totalTopics} topics · {summary.completionPct}% done
            </div>
          </div>

          <div className="col-span-2 sm:col-span-1 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/80 dark:border-indigo-500/30 p-3.5">
            <div className="text-[11px] uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
              Hours Logged
            </div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-2xl font-bold font-mono text-indigo-700 dark:text-indigo-200 tabular-nums">
                {tracking.hoursLogged}h
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                / {selected.prepHours}h
              </span>
            </div>
            <div className="mt-1.5 flex items-center gap-1">
              {[1, 2, 5].map((inc) => (
                <button
                  key={inc}
                  onClick={() =>
                    onUpdateSubjectTracking(selected.id, {
                      hoursLogged: Number((tracking.hoursLogged + inc).toFixed(1)),
                    })
                  }
                  className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-indigo-300 dark:border-indigo-500/40 text-[10px] font-mono text-indigo-700 dark:text-indigo-200 hover:bg-indigo-100 dark:hover:bg-indigo-500/25"
                >
                  <Plus className="w-2.5 h-2.5" />
                  {inc}h
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Strategy Callout */}
        <div className="mt-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-500/25 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Target className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <span className="text-xs font-bold text-indigo-800 dark:text-indigo-200">
                Subject Strategy:{" "}
              </span>
              <span className="text-xs text-slate-700 dark:text-slate-300">
                {selected.approach}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0 text-xs">
            <span className="text-slate-500 dark:text-slate-400">10-15 Yr PYQ Passes:</span>
            {[0, 1, 2].map((pass) => (
              <button
                key={pass}
                onClick={() =>
                  onUpdateSubjectTracking(selected.id, { pyqPassCount: pass })
                }
                className={`px-2 py-1 rounded-md font-mono text-[11px] border ${
                  tracking.pyqPassCount === pass
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                }`}
              >
                {pass}x
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Row: Topic Marks Horizontal Bar + 2021-2025 Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Estimated Marks per Year by Topic (Tier Coloured)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Green = Tier A (almost every year) · Blue = Tier B · Amber = Tier C
              </p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={topicBarData}
                margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--chart-grid)"
                  horizontal={false}
                />
                <XAxis type="number" stroke="var(--chart-axis)" fontSize={11} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={isMobile ? 115 : 185}
                  stroke="var(--chart-axis-light)"
                  fontSize={isMobile ? 9.5 : 10.5}
                  tickLine={false}
                />
                <Tooltip content={<DarkChartTooltip suffix=" m/yr" />} />
                <Bar dataKey="marks" name="Est. Marks/Yr" radius={[0, 5, 5, 0]}>
                  {topicBarData.map((entry, idx) => (
                    <Cell
                      key={idx}
                      fill={
                        entry.tier === "A"
                          ? "#10b981"
                          : entry.tier === "B"
                          ? "#3b82f6"
                          : "#f59e0b"
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Marks per Year (2021–2025)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Min {selected.minMarks} · Max {selected.maxMarks} · Δ 21→25:{" "}
                {selected.change21to25 > 0
                  ? `+${selected.change21to25}`
                  : selected.change21to25}
              </p>
            </div>
            <span className="text-xs font-mono text-indigo-700 dark:text-indigo-300 bg-indigo-500/10 px-2 py-1 rounded-md border border-indigo-500/20">
              Avg {formatNum(selected.avgMarks, 1)}m
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={yearSeries}
                margin={{ top: 12, right: 14, left: -18, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="subjMarksGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--chart-grid)"
                  vertical={false}
                />
                <XAxis dataKey="year" stroke="var(--chart-axis)" fontSize={12} />
                <YAxis
                  stroke="var(--chart-axis)"
                  fontSize={12}
                  domain={[0, (dataMax: number) => Math.max(16, dataMax + 2)]}
                />
                <Tooltip content={<DarkChartTooltip suffix=" marks" />} />
                <ReferenceLine
                  y={selected.avgMarks}
                  stroke="#10b981"
                  strokeDasharray="4 4"
                  label={{
                    value: `Avg ${formatNum(selected.avgMarks, 1)}`,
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
                  fill="url(#subjMarksGrad)"
                  dot={{ r: 4.5, fill: "#6366f1", stroke: "var(--chart-surface)", strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: "#06b6d4" }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Interactive Topic & Syllabus Tracker for This Subject */}
      <div className="glass-card rounded-2xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <BookCheck className="w-4 h-4 text-emerald-500" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              {selected.shortName} Topics & Official Syllabus Tracker ({summary.completedTopics}/{summary.totalTopics} Done)
            </h3>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Click a topic row arrow to expand syllabus sub-checkpoints
          </span>
        </div>

        <div className="space-y-3">
          {subjectTopics.map((t) => {
            const tp = getTopicProgress(progress, t.id);
            const scopeTag = getTopicScopeTag(t.id, progress.planConfig.mode);
            const subtopics = SYLLABUS_SUBTOPICS[t.id] ?? [];
            const checkedSubCount = subtopics.filter((st) =>
              progress.completedSubtopics.includes(`${t.id}::${st}`)
            ).length;
            const isExpanded = Boolean(expandedTopics[t.id]);

            return (
              <div
                key={t.id}
                className={`rounded-xl border border-slate-200/80 dark:border-slate-800/80 bg-slate-50/60 dark:bg-slate-900/50 overflow-hidden ${
                  scopeTag === "skipped" ? "opacity-60" : ""
                }`}
              >
                <div className="p-3.5 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5 min-w-0 flex-1">
                    <button
                      onClick={() => toggleExpand(t.id)}
                      className="mt-0.5 p-1 rounded-md hover:bg-slate-200/70 dark:hover:bg-slate-800 text-slate-500"
                      title="Expand syllabus subtopics"
                    >
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4" />
                      ) : (
                        <ChevronRight className="w-4 h-4" />
                      )}
                    </button>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-mono text-indigo-600 dark:text-indigo-300">
                          {t.id}
                        </span>
                        <TierBadge tier={t.tier} />
                        {scopeTag === "skipped" && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30">
                            Skipped in 60d Plan
                          </span>
                        )}
                        {scopeTag === "optional" && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30">
                            Optional · If Time
                          </span>
                        )}
                        <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-300">
                          {formatNum(t.estMarksPerYear, 2)} m/yr
                        </span>
                        <DifficultyDots level={t.difficulty} />
                        {subtopics.length > 0 && (
                          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                            · {checkedSubCount}/{subtopics.length} subtopics
                          </span>
                        )}
                      </div>
                      <h4 className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                        {t.topic}
                      </h4>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                        <strong className="text-slate-700 dark:text-slate-200">Concept:</strong>{" "}
                        {t.concept} ·{" "}
                        <strong className="text-slate-700 dark:text-slate-200">Typical Q:</strong>{" "}
                        {t.questionPattern}
                      </p>
                      <div className="mt-2 inline-flex items-center gap-2 rounded-lg bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 px-2.5 py-1 font-mono text-[11px] text-cyan-800 dark:text-cyan-200">
                        <span>{t.formulaTrick}</span>
                        <button
                          onClick={() => handleCopy(t.id, t.formulaTrick)}
                          className="text-slate-400 hover:text-slate-700 dark:hover:text-white"
                          title="Copy formula"
                        >
                          {copiedId === t.id ? (
                            <Check className="w-3 h-3 text-emerald-500" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Interactive Tracking Controls */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0 pl-7 xl:pl-0">
                    <select
                      value={tp.status}
                      onChange={(e) =>
                        onUpdateTopicProgress(t.id, {
                          status: e.target.value as TopicStatus,
                        })
                      }
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold focus:outline-none ${STATUS_META[tp.status].badgeClass}`}
                    >
                      <option value="not_started">Not Started</option>
                      <option value="in_progress">Studying</option>
                      <option value="completed">Completed</option>
                      <option value="revised">Revised</option>
                    </select>

                    <button
                      onClick={() =>
                        onUpdateTopicProgress(t.id, { pyqSolved: !tp.pyqSolved })
                      }
                      className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                        tp.pyqSolved
                          ? "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/35"
                          : "bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700"
                      }`}
                    >
                      {tp.pyqSolved ? "✓ PYQs Done" : "Mark PYQs"}
                    </button>

                    <div
                      className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5"
                      title="Confidence level (1=Low, 2=Med, 3=High)"
                    >
                      {([1, 2, 3] as const).map((lvl) => (
                        <button
                          key={lvl}
                          onClick={() =>
                            onUpdateTopicProgress(t.id, { confidence: lvl })
                          }
                          className={`px-2 py-1 rounded text-[11px] font-mono ${
                            tp.confidence === lvl
                              ? lvl === 3
                                ? "bg-emerald-600 text-white"
                                : lvl === 2
                                ? "bg-amber-500 text-white"
                                : "bg-rose-500 text-white"
                              : "text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                          }`}
                        >
                          C{lvl}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Expanded Syllabus Subtopics Checklist */}
                {isExpanded && subtopics.length > 0 && (
                  <div className="border-t border-slate-200/80 dark:border-slate-800/80 bg-white/70 dark:bg-slate-950/40 px-4 py-3 pl-11">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                      Official GATE CS Syllabus Checkpoints
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {subtopics.map((sub) => {
                        const key = `${t.id}::${sub}`;
                        const checked = progress.completedSubtopics.includes(key);
                        return (
                          <label
                            key={key}
                            className="flex items-center gap-2 text-xs cursor-pointer select-none text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => onToggleSubtopic(key)}
                              className="rounded accent-emerald-500 w-3.5 h-3.5"
                            />
                            <span className={checked ? "line-through opacity-60" : ""}>
                              {sub}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Grid: 3 Must-Know Formulas + Repeat Question Families + Subject Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* 3 Must-Know Formula Wall Cards */}
        <div className="lg:col-span-5 glass-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-500" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Formula Wall: 3 Must-Know Cold ({selected.shortName})
              </h3>
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              5-sec recall goal
            </span>
          </div>

          <div className="space-y-2.5">
            {subjectFormulas.map((f) => {
              const mastered = progress.masteredFormulas.includes(f.id);
              return (
                <div
                  key={f.id}
                  onClick={() => onToggleFormulaMastered(f.id)}
                  className={`cursor-pointer rounded-xl border p-3 transition-all ${
                    mastered
                      ? "bg-emerald-500/10 border-emerald-500/35"
                      : "bg-slate-50 dark:bg-slate-900/70 border-slate-200 dark:border-slate-800 hover:border-indigo-400/50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900 dark:text-white">
                      {f.label}
                    </span>
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                        mastered
                          ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300"
                          : "bg-slate-200/70 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      {mastered ? "✓ Mastered" : "Click to mark"}
                    </span>
                  </div>
                  <div className="mt-1.5 font-mono text-xs text-cyan-700 dark:text-cyan-300 bg-white dark:bg-slate-950/60 px-2.5 py-1.5 rounded-lg border border-slate-200/80 dark:border-slate-800">
                    {f.formula}
                  </div>
                  <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {f.tip}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Repeat Question Families + Subject Notes */}
        <div className="lg:col-span-7 space-y-5">
          <div className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <ListChecks className="w-4 h-4 text-indigo-500" />
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Repeat Question Families ({subjectFamilies.length} templates)
                </h3>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Click to mark practiced
              </span>
            </div>

            <div className="space-y-2.5">
              {subjectFamilies.map((q) => {
                const done = progress.practicedFamilies.includes(q.id);
                return (
                  <div
                    key={q.id}
                    onClick={() => onToggleFamilyPracticed(q.id)}
                    className={`cursor-pointer rounded-xl border p-3 transition-all ${
                      done
                        ? "bg-indigo-500/10 border-indigo-400/40"
                        : "bg-slate-50 dark:bg-slate-900/70 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-indigo-600 dark:text-indigo-300">
                          #{q.id}
                        </span>
                        <TierBadge tier={q.tier} />
                        <span className="text-xs font-semibold text-slate-900 dark:text-white">
                          {q.family}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-[11px] font-mono">
                        <span className="text-amber-600 dark:text-amber-300">
                          {q.marksPerQuestion}m
                        </span>
                        <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                          <Clock className="w-3 h-3" /> {q.targetTimeSec}s
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full ${
                            done
                              ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300"
                              : "bg-slate-200/70 dark:bg-slate-800 text-slate-500"
                          }`}
                        >
                          {done ? "✓ Practiced" : "Pending"}
                        </span>
                      </div>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">
                      <strong>Recipe:</strong> {q.solveRecipe}{" "}
                      <span className="font-mono text-cyan-700 dark:text-cyan-300 ml-1">
                        [{q.keyFormula}]
                      </span>
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Personal Subject Notes & Error Log */}
          <div className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <NotebookPen className="w-4 h-4 text-cyan-500" />
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {selected.shortName} Error Log & Study Notes
                </h3>
              </div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Auto-saved locally
              </span>
            </div>
            <textarea
              rows={3}
              value={tracking.notes}
              onChange={(e) =>
                onUpdateSubjectTracking(selected.id, { notes: e.target.value })
              }
              placeholder={`Write traps, weak concepts, or PYQ years to re-solve for ${selected.shortName}...`}
              className="w-full rounded-xl bg-slate-50 dark:bg-[#0B1222] border border-slate-200 dark:border-slate-800 p-3 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
