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
import { Check, Copy, Filter, Search } from "lucide-react";
import { Tier } from "@/data/gateData";
import { ComputedSubject, ComputedTopic, formatNum } from "@/lib/gateCalculations";
import { DifficultyDots, TierBadge } from "@/components/ui/Badges";
import { DarkChartTooltip } from "@/components/charts/ChartTooltip";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface TopicsBankViewProps {
  subjects: ComputedSubject[];
  topics: ComputedTopic[];
}

export function TopicsBankView({ subjects, topics }: TopicsBankViewProps) {
  const [search, setSearch] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("ALL");
  const [tierFilter, setTierFilter] = useState<"ALL" | Tier>("ALL");
  const [maxDifficulty, setMaxDifficulty] = useState<number>(5);
  const [sortBy, setSortBy] = useState<"rank" | "difficulty" | "id">("rank");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return topics
      .filter((t) => {
        if (subjectFilter !== "ALL" && t.shortSubject !== subjectFilter) {
          return false;
        }
        if (tierFilter !== "ALL" && t.tier !== tierFilter) {
          return false;
        }
        if (t.difficulty > maxDifficulty) return false;
        if (!q) return true;
        return (
          t.topic.toLowerCase().includes(q) ||
          t.concept.toLowerCase().includes(q) ||
          t.formulaTrick.toLowerCase().includes(q) ||
          t.questionPattern.toLowerCase().includes(q) ||
          t.id.toLowerCase().includes(q) ||
          t.shortSubject.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === "rank") return a.rank - b.rank;
        if (sortBy === "difficulty") return a.difficulty - b.difficulty || a.rank - b.rank;
        return a.id.localeCompare(b.id);
      });
  }, [topics, search, subjectFilter, tierFilter, maxDifficulty, sortBy]);

  // Tier summary chart data
  const tierSummary = (["A", "B", "C"] as Tier[]).map((tier) => {
    const subset = topics.filter((t) => t.tier === tier);
    return {
      name: `Tier ${tier}`,
      count: subset.length,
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

  const filteredMarks = filtered.reduce((acc, t) => acc + t.estMarksPerYear, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Topics Bank — All 74 Grouped Concepts (25 Years)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Every concept grouped across ~25 years of GATE CS with share of subject, formulas, and question patterns.
          </p>
        </div>
        <div className="text-xs font-mono bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-1.5 rounded-xl text-slate-600 dark:text-slate-300 tabular-nums">
          Showing <strong className="text-slate-900 dark:text-white">{filtered.length}</strong> /{" "}
          {topics.length} concepts ·{" "}
          <strong className="text-emerald-600 dark:text-emerald-300">
            {formatNum(filteredMarks, 1)}
          </strong>{" "}
          est. marks
        </div>
      </div>

      {/* Summary Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 glass-card rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Marks by Frequency Tier
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
            Tier A (44 concepts) drives ~81% of total marks
          </p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={tierSummary}
                  dataKey="marks"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={78}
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
                  {t.count} topics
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
                <Bar
                  dataKey="tierA"
                  name="Tier A (Almost every yr)"
                  stackId="a"
                  fill="#10b981"
                />
                <Bar
                  dataKey="tierB"
                  name="Tier B (Most yrs)"
                  stackId="a"
                  fill="#38bdf8"
                />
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
            placeholder="Search topics, formulas, concepts, or IDs (e.g. AMAT, BCNF, COA-25)..."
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

        <div className="flex items-center gap-2 text-xs text-muted-foreground bg-background border border-input px-3 py-1.5 rounded-lg">
          <span>Max Diff: {maxDifficulty}/5</span>
          <input
            type="range"
            min={2}
            max={5}
            value={maxDifficulty}
            onChange={(e) => setMaxDifficulty(Number(e.target.value))}
            className="w-20 accent-indigo-500"
          />
        </div>

        <select
          value={sortBy}
          onChange={(e) =>
            setSortBy(e.target.value as "rank" | "difficulty" | "id")
          }
          className="h-9 sm:h-8 w-full sm:w-auto rounded-lg bg-background border border-input px-3 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="rank">Sort: Highest Est. Marks</option>
          <option value="difficulty">Sort: Easiest First</option>
          <option value="id">Sort: Workbook Order (ID)</option>
        </select>
      </div>

      {/* Topics View: Mobile Cards (< md) + Desktop shadcn Table (>= md) */}
      <div className="glass-card rounded-2xl p-4 md:p-5">
        {/* Mobile Cards (< md) */}
        <div className="md:hidden flex flex-col gap-2.5">
          {filtered.map((t) => (
            <div
              key={t.id}
              className="rounded-lg border border-border bg-muted/30 p-3 flex flex-col gap-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                    {t.id}
                  </span>
                  <span className="text-xs font-medium text-muted-foreground">
                    {t.shortSubject}
                  </span>
                  <TierBadge tier={t.tier} />
                </div>
                <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {formatNum(t.estMarksPerYear, 2)} m/yr · {(t.shareOfSubject * 100).toFixed(0)}%
                </span>
              </div>
              <div className="text-xs font-semibold text-foreground">
                {t.topic}
              </div>
              <div className="flex items-center justify-between gap-2">
                <DifficultyDots level={t.difficulty} />
              </div>
              <div className="text-[11px] text-muted-foreground">
                {t.concept}
              </div>
              <div className="flex items-start justify-between gap-2 rounded-md bg-muted/60 border border-border px-2.5 py-1.5 font-mono text-[11px] text-foreground">
                <span className="break-words">{t.formulaTrick}</span>
                <button
                  onClick={() => handleCopy(t.id, t.formulaTrick)}
                  title="Copy formula"
                  className="text-muted-foreground hover:text-foreground shrink-0 mt-0.5"
                >
                  {copiedId === t.id ? (
                    <Check className="size-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="size-3.5" />
                  )}
                </button>
              </div>
              <div className="text-[11px] text-muted-foreground">
                <strong className="text-foreground/80">Typical Q:</strong> {t.questionPattern}
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="py-10 text-center text-muted-foreground text-sm">
              No concepts match your current filters.
            </div>
          )}
        </div>

        {/* Desktop shadcn Table (>= md) */}
        <div className="hidden md:block">
        <Table className="min-w-[980px]">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>ID</TableHead>
              <TableHead>Subject</TableHead>
              <TableHead>Topic (Grouped Concept)</TableHead>
              <TableHead>Tier</TableHead>
              <TableHead className="text-right">Share</TableHead>
              <TableHead className="text-right">Est. Marks/Yr</TableHead>
              <TableHead>Diff</TableHead>
              <TableHead>Concept</TableHead>
              <TableHead>Formula / Trick</TableHead>
              <TableHead>Typical Question</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((t) => (
              <TableRow key={t.id} className="align-top">
                <TableCell className="font-mono text-indigo-600 dark:text-indigo-400 whitespace-nowrap">
                  {t.id}
                </TableCell>
                <TableCell className="text-muted-foreground whitespace-nowrap font-medium">
                  {t.shortSubject}
                </TableCell>
                <TableCell className="font-semibold text-foreground max-w-[200px]">
                  {t.topic}
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  <TierBadge tier={t.tier} />
                </TableCell>
                <TableCell className="text-right font-mono text-muted-foreground tabular-nums">
                  {(t.shareOfSubject * 100).toFixed(0)}%
                </TableCell>
                <TableCell className="text-right font-mono font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {formatNum(t.estMarksPerYear, 2)}
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  <DifficultyDots level={t.difficulty} />
                </TableCell>
                <TableCell className="text-muted-foreground max-w-[160px]">
                  {t.concept}
                </TableCell>
                <TableCell className="max-w-[230px]">
                  <div className="flex items-start justify-between gap-2 rounded-md bg-muted/60 border border-border px-2 py-1.5 font-mono text-[11px] text-foreground">
                    <span>{t.formulaTrick}</span>
                    <button
                      onClick={() => handleCopy(t.id, t.formulaTrick)}
                      title="Copy formula"
                      className="text-muted-foreground hover:text-foreground shrink-0 mt-0.5"
                    >
                      {copiedId === t.id ? (
                        <Check className="size-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="size-3.5" />
                      )}
                    </button>
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground max-w-[170px]">
                  {t.questionPattern}
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={10}
                  className="py-10 text-center text-muted-foreground text-sm"
                >
                  No concepts match your current filters.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        </div>
      </div>
    </div>
  );
}
