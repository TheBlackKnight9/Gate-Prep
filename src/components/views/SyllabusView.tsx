"use client";

import React, { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Award,
  BookOpenCheck,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  ExternalLink,
  Filter,
  Flame,
  Layers,
  Search,
  Sparkles,
} from "lucide-react";
import { Tier } from "@/data/gateData";
import {
  GATE_2027_SYLLABUS_SECTIONS,
  SYLLABUS_SUBTOPICS,
} from "@/data/gateExtendedData";
import { ComputedSubject, ComputedTopic, formatNum } from "@/lib/gateCalculations";
import {
  TopicProgress,
  TopicStatus,
  UserProgressState,
  getOverallReadiness,
  getSubjectCompletion,
  getTopicProgress,
  getTopicScopeTag,
} from "@/lib/studyPlanner";
import { DifficultyDots, TierBadge } from "@/components/ui/Badges";
import { DarkChartTooltip } from "@/components/charts/ChartTooltip";

interface SyllabusViewProps {
  subjects: ComputedSubject[];
  topics: ComputedTopic[];
  progress: UserProgressState;
  onUpdateTopicProgress: (topicId: string, patch: Partial<TopicProgress>) => void;
  onToggleSubtopic: (key: string) => void;
  onInspectSubject: (subjectId: string) => void;
}

const STATUS_STYLE: Record<TopicStatus, string> = {
  not_started:
    "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700",
  in_progress:
    "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/35",
  completed:
    "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35",
  revised:
    "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/35",
};

export function SyllabusView({
  subjects,
  topics,
  progress,
  onUpdateTopicProgress,
  onToggleSubtopic,
  onInspectSubject,
}: SyllabusViewProps) {
  const [search, setSearch] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("ALL");
  const [tierFilter, setTierFilter] = useState<"ALL" | Tier>("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | TopicStatus>("ALL");
  const [onlyPendingTierA, setOnlyPendingTierA] = useState(false);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [viewOrder, setViewOrder] = useState<"weightage" | "learning_sequence">(
    "weightage"
  );

  const readiness = getOverallReadiness(subjects, topics, progress);
  const rankedSubjects = [...subjects].sort((a, b) => a.rank - b.rank);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return topics
      .filter((t) => {
        const tp = getTopicProgress(progress, t.id);
        if (subjectFilter !== "ALL" && t.shortSubject !== subjectFilter) {
          return false;
        }
        if (tierFilter !== "ALL" && t.tier !== tierFilter) return false;
        if (statusFilter !== "ALL" && tp.status !== statusFilter) return false;
        if (
          onlyPendingTierA &&
          (t.tier !== "A" || tp.status === "completed" || tp.status === "revised")
        ) {
          return false;
        }
        if (!q) return true;
        const subs = (SYLLABUS_SUBTOPICS[t.id] ?? []).join(" ").toLowerCase();
        return (
          t.topic.toLowerCase().includes(q) ||
          t.concept.toLowerCase().includes(q) ||
          t.formulaTrick.toLowerCase().includes(q) ||
          t.id.toLowerCase().includes(q) ||
          t.shortSubject.toLowerCase().includes(q) ||
          subs.includes(q)
        );
      })
      .sort((a, b) => a.rank - b.rank);
  }, [topics, progress, search, subjectFilter, tierFilter, statusFilter, onlyPendingTierA]);

  const learningSequenceGroups = useMemo(() => {
    const byId = new Map(filtered.map((t) => [t.id, t]));
    return GATE_2027_SYLLABUS_SECTIONS.map((section) => {
      const sectionTopics = section.topicIds
        .map((id) => byId.get(id))
        .filter((t): t is ComputedTopic => Boolean(t));
      const marks = sectionTopics.reduce(
        (acc, t) => acc + t.estMarksPerYear,
        0
      );
      return {
        section,
        topics: sectionTopics,
        marks,
      };
    }).filter((g) => g.topics.length > 0);
  }, [filtered]);

  const groupsToRender = useMemo(
    () =>
      viewOrder === "weightage"
        ? [{ section: null, topics: filtered, marks: 0 }]
        : learningSequenceGroups,
    [viewOrder, filtered, learningSequenceGroups]
  );

  // Tier summary chart data
  const tierSummary = (["A", "B", "C"] as Tier[]).map((tier) => {
    const subset = topics.filter((t) => t.tier === tier);
    const completedSubset = subset.filter((t) => {
      const st = getTopicProgress(progress, t.id).status;
      return st === "completed" || st === "revised";
    });
    return {
      name: `Tier ${tier}`,
      count: subset.length,
      completed: completedSubset.length,
      marks: Number(
        subset.reduce((acc, t) => acc + t.estMarksPerYear, 0).toFixed(1)
      ),
      color: tier === "A" ? "#10b981" : tier === "B" ? "#38bdf8" : "#f59e0b",
    };
  });

  // Subject Tier stacked marks
  const subjectTierData = subjects.map((s) => {
    const subTopics = topics.filter((t) => t.subjectName === s.name);
    const tierA = subTopics
      .filter((t) => t.tier === "A")
      .reduce((acc, t) => acc + t.estMarksPerYear, 0);
    const tierB = subTopics
      .filter((t) => t.tier === "B")
      .reduce((acc, t) => acc + t.estMarksPerYear, 0);
    const tierC = subTopics
      .filter((t) => t.tier === "C")
      .reduce((acc, t) => acc + t.estMarksPerYear, 0);
    return {
      name: s.shortName,
      tierA: Number(tierA.toFixed(2)),
      tierB: Number(tierB.toFixed(2)),
      tierC: Number(tierC.toFixed(2)),
    };
  });

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Syllabus Tracker & 74-Concept Bank
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Track where you stand across all 12 GATE CS subjects, 74 grouped concepts (44 Tier A), and official syllabus checkpoints.
          </p>
        </div>
        <button
          onClick={() => setOnlyPendingTierA(!onlyPendingTierA)}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
            onlyPendingTierA
              ? "bg-emerald-600 text-white border-emerald-600"
              : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-emerald-500/50"
          }`}
        >
          <Flame className="w-3.5 h-3.5" />
          {onlyPendingTierA ? "Showing Pending Tier A Only" : "Filter: Pending Tier A"}
        </button>
      </div>

      {/* 4 Readiness KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="glass-card rounded-2xl p-4 border border-emerald-500/25">
          <div className="flex items-center justify-between text-xs font-medium text-emerald-600 dark:text-emerald-300 uppercase tracking-wider">
            <span>Marks Unlocked</span>
            <Award className="w-4 h-4" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono text-slate-900 dark:text-white tabular-nums">
            {readiness.marksUnlocked.toFixed(1)}
            <span className="text-sm font-normal text-slate-500 ml-1">/ 100</span>
          </div>
          <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all"
              style={{ width: `${Math.min(100, readiness.marksUnlocked)}%` }}
            />
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            +{readiness.inProgressMarks.toFixed(1)}m currently in progress
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4 border border-indigo-500/25">
          <div className="flex items-center justify-between text-xs font-medium text-indigo-600 dark:text-indigo-300 uppercase tracking-wider">
            <span>Tier A Evergreen</span>
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono text-slate-900 dark:text-white tabular-nums">
            {readiness.tierACompleted}
            <span className="text-sm font-normal text-slate-500 ml-1">
              / {readiness.tierATotal}
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-indigo-500 rounded-full transition-all"
              style={{
                width: `${
                  readiness.tierATotal > 0
                    ? (readiness.tierACompleted / readiness.tierATotal) * 100
                    : 0
                }%`,
              }}
            />
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Tier A drives ~81% of paper marks
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4 border border-cyan-500/25">
          <div className="flex items-center justify-between text-xs font-medium text-cyan-600 dark:text-cyan-300 uppercase tracking-wider">
            <span>Overall Syllabus</span>
            <BookOpenCheck className="w-4 h-4" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono text-slate-900 dark:text-white tabular-nums">
            {readiness.completedTopics}
            <span className="text-sm font-normal text-slate-500 ml-1">
              / {readiness.totalTopics}
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-cyan-500 rounded-full transition-all"
              style={{ width: `${readiness.overallPct}%` }}
            />
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            {readiness.revisedTopics} marked Revised · {readiness.overallPct}% topics
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4 border border-amber-500/25">
          <div className="flex items-center justify-between text-xs font-medium text-amber-600 dark:text-amber-300 uppercase tracking-wider">
            <span>PYQ & Hours</span>
            <Layers className="w-4 h-4" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono text-slate-900 dark:text-white tabular-nums">
            {readiness.pyqSolvedTopics}
            <span className="text-sm font-normal text-slate-500 ml-1">
              / {readiness.totalTopics} PYQs
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-amber-500 rounded-full transition-all"
              style={{
                width: `${(readiness.pyqSolvedTopics / readiness.totalTopics) * 100}%`,
              }}
            />
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            {readiness.totalHoursLogged}h logged / {readiness.totalEstimatedHours}h est.
          </div>
        </div>
      </div>

      {/* Subject-Wise Progress Overview Grid */}
      <div className="glass-card rounded-2xl p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Subject-Wise Syllabus Position (All 12 Subjects)
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Click any subject card to open its dedicated Subject Hub
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {rankedSubjects.map((s) => {
            const sum = getSubjectCompletion(s, topics, progress);
            return (
              <div
                key={s.id}
                onClick={() => onInspectSubject(s.id)}
                className="cursor-pointer rounded-xl bg-slate-50/80 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/80 hover:border-indigo-400/60 p-3.5 transition-all group"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-[11px] font-mono text-indigo-600 dark:text-indigo-300 font-semibold">
                      #{s.rank}
                    </span>
                    <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {s.shortName}
                    </span>
                  </div>
                  <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-indigo-500 shrink-0" />
                </div>
                <div className="mt-2 flex items-baseline justify-between text-xs font-mono tabular-nums">
                  <span className="text-emerald-600 dark:text-emerald-300 font-semibold">
                    {formatNum(sum.marksUnlocked, 1)} / {formatNum(s.avgMarks, 1)}m
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    {sum.completionPct}%
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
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
                <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <span>
                    Tier A: {sum.tierACompleted}/{sum.tierATotal}
                  </span>
                  <span>
                    Topics: {sum.completedTopics}/{sum.totalTopics}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tier Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 glass-card rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Marks by Frequency Tier
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
            Tier A (44 concepts) drives ~81% of total marks
          </p>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={tierSummary}
                  dataKey="marks"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={44}
                  outerRadius={72}
                  paddingAngle={4}
                  stroke="var(--chart-surface)"
                  strokeWidth={2}
                >
                  {tierSummary.map((t, i) => (
                    <Cell key={i} fill={t.color} />
                  ))}
                </Pie>
                <Tooltip content={<DarkChartTooltip suffix=" marks/yr" />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center text-xs mt-1">
            {tierSummary.map((t) => (
              <div
                key={t.name}
                className="rounded-lg bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 p-2"
              >
                <div className="font-semibold" style={{ color: t.color }}>
                  {t.name}
                </div>
                <div className="text-slate-900 dark:text-slate-200 font-mono font-bold tabular-nums">
                  {t.marks}m
                </div>
                <div className="text-[10px] text-slate-500">
                  {t.completed}/{t.count} done
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-8 glass-card rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Tier Breakdown Across All 12 Subjects (Marks/Yr)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
            Spot which subjects rely most heavily on evergreen Tier A concepts
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={subjectTierData}
                margin={{ top: 10, right: 12, left: -18, bottom: 12 }}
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
                  interval={0}
                  angle={-18}
                  textAnchor="end"
                  height={46}
                />
                <YAxis stroke="var(--chart-axis)" fontSize={11} />
                <Tooltip content={<DarkChartTooltip suffix=" m/yr" />} />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Bar dataKey="tierA" name="Tier A (Almost every yr)" stackId="a" fill="#10b981" />
                <Bar dataKey="tierB" name="Tier B (Most yrs)" stackId="a" fill="#38bdf8" />
                <Bar
                  dataKey="tierC"
                  name="Tier C (Occasional)"
                  stackId="a"
                  fill="#f59e0b"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="glass-card rounded-2xl p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search syllabus topics, subtopics, formulas, or IDs (e.g. Cache, BCNF, COA-25)..."
            className="w-full rounded-lg bg-background border border-input pl-9 pr-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="rounded-lg bg-background border border-input px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="ALL">All 12 Subjects</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.shortName}>
                {s.shortName}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-muted/60 border border-border p-1">
          {(["ALL", "A", "B", "C"] as const).map((tier) => (
            <button
              key={tier}
              onClick={() => setTierFilter(tier)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                tierFilter === tier
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tier === "ALL" ? "All Tiers" : `Tier ${tier}`}
            </button>
          ))}
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as "ALL" | TopicStatus)}
          className="rounded-xl bg-slate-50 dark:bg-[#0B1222] border border-slate-200 dark:border-slate-700/80 px-3 py-2 text-xs text-slate-700 dark:text-slate-200 focus:outline-none"
        >
          <option value="ALL">All Statuses</option>
          <option value="not_started">Not Started</option>
          <option value="in_progress">Studying</option>
          <option value="completed">Completed</option>
          <option value="revised">Revised</option>
        </select>
      </div>

      {/* Interactive Syllabus List */}
      <div className="glass-card rounded-2xl p-3.5 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Showing {filtered.length} / {topics.length} Syllabus Topics (
            {viewOrder === "weightage"
              ? "Sorted by Est. Marks"
              : "GATE 2027 Learning Sequence"}
            )
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl p-0.5 bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/70">
              <button
                type="button"
                onClick={() => setViewOrder("weightage")}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                  viewOrder === "weightage"
                    ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                Weightage-Wise
              </button>
              <button
                type="button"
                onClick={() => setViewOrder("learning_sequence")}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                  viewOrder === "learning_sequence"
                    ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                Learning Sequence (GATE 2027)
              </button>
            </div>
            <span className="text-xs font-mono text-emerald-600 dark:text-emerald-300">
              {formatNum(
                filtered.reduce((acc, t) => acc + t.estMarksPerYear, 0),
                1
              )}{" "}
              marks in view
            </span>
          </div>
        </div>

        <div className="space-y-4">
          {groupsToRender.map((group, gIdx) => (
            <div
              key={group.section ? group.section.id : `weightage-${gIdx}`}
              className="space-y-2.5"
            >
              {group.section && (
                <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-100/90 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/70">
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-blue-500/15 text-blue-700 dark:text-blue-300 font-mono text-[10px]">
                        {group.section.sectionNumber}
                      </span>
                      <span>{group.section.title}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {group.section.subtitle}
                    </p>
                  </div>
                  <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-300">
                    {group.topics.length} topics · {formatNum(group.marks, 1)}m
                  </span>
                </div>
              )}

              {group.topics.map((t) => {
            const tp = getTopicProgress(progress, t.id);
            const scopeTag = getTopicScopeTag(t.id, progress.planConfig.mode);
            const subtopics = SYLLABUS_SUBTOPICS[t.id] ?? [];
            const checkedSubCount = subtopics.filter((st) =>
              progress.completedSubtopics.includes(`${t.id}::${st}`)
            ).length;
            const isOpen = Boolean(expanded[t.id]);

            return (
              <div
                key={t.id}
                className={`rounded-xl border border-slate-200/80 dark:border-slate-800/80 bg-slate-50/60 dark:bg-slate-900/50 overflow-hidden ${
                  scopeTag === "skipped" ? "opacity-60" : ""
                }`}
              >
                <div className="p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5 min-w-0 flex-1">
                    <button
                      onClick={() =>
                        setExpanded((prev) => ({ ...prev, [t.id]: !prev[t.id] }))
                      }
                      className="mt-0.5 p-1 rounded-md hover:bg-slate-200/70 dark:hover:bg-slate-800 text-slate-500"
                      title="Expand syllabus checkpoints"
                    >
                      {isOpen ? (
                        <ChevronDown className="w-4 h-4" />
                      ) : (
                        <ChevronRight className="w-4 h-4" />
                      )}
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-mono text-indigo-600 dark:text-indigo-300 font-semibold">
                          #{t.rank} · {t.id}
                        </span>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          {t.shortSubject}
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

                      <div className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                        {t.topic}
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                        <span>{t.concept}</span>
                        <span className="inline-flex items-center gap-1.5 rounded bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 px-2 py-0.5 font-mono text-[11px] text-cyan-800 dark:text-cyan-200 max-w-full break-words">
                          {t.formulaTrick}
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
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0 pl-0 sm:pl-7 lg:pl-0">
                    <select
                      value={tp.status}
                      onChange={(e) =>
                        onUpdateTopicProgress(t.id, {
                          status: e.target.value as TopicStatus,
                        })
                      }
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold focus:outline-none ${STATUS_STYLE[tp.status]}`}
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
                      {tp.pyqSolved ? "✓ PYQs" : "PYQs"}
                    </button>
                  </div>
                </div>

                {isOpen && subtopics.length > 0 && (
                  <div className="border-t border-slate-200/80 dark:border-slate-800/80 bg-white/70 dark:bg-slate-950/40 px-3 sm:px-4 py-3 pl-3 sm:pl-11">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {subtopics.map((sub) => {
                        const key = `${t.id}::${sub}`;
                        const checked = progress.completedSubtopics.includes(key);
                        return (
                          <label
                            key={key}
                            className="flex items-center gap-2 text-xs cursor-pointer select-none text-slate-700 dark:text-slate-300"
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
          ))}

          {filtered.length === 0 && (
            <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No syllabus topics match your current filters.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
