"use client";

import React, { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Clock, PlayCircle, RotateCcw } from "lucide-react";
import { QUESTION_FAMILIES, Tier } from "@/data/gateData";
import { TierBadge } from "@/components/ui/Badges";
import { DarkChartTooltip } from "@/components/charts/ChartTooltip";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

export function QuestionFamiliesView() {
  const [subjectFilter, setSubjectFilter] = useState("ALL");
  const [tierFilter, setTierFilter] = useState<"ALL" | Tier>("ALL");
  const [selectedIds, setSelectedIds] = useState<number[]>(() =>
    QUESTION_FAMILIES.map((q) => q.id)
  );

  const uniqueSubjects = Array.from(
    new Set(QUESTION_FAMILIES.map((q) => q.subject))
  );

  const filtered = useMemo(() => {
    return QUESTION_FAMILIES.filter((q) => {
      if (subjectFilter !== "ALL" && q.subject !== subjectFilter) return false;
      if (tierFilter !== "ALL" && q.tier !== tierFilter) return false;
      return true;
    });
  }, [subjectFilter, tierFilter]);

  const toggleId = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const selectFiltered = () => {
    const ids = filtered.map((f) => f.id);
    setSelectedIds((prev) => Array.from(new Set([...prev, ...ids])));
  };

  const clearSelection = () => setSelectedIds([]);
  const resetAll = () =>
    setSelectedIds(QUESTION_FAMILIES.map((q) => q.id));

  const totalDrillSec = QUESTION_FAMILIES.filter((q) =>
    selectedIds.includes(q.id)
  ).reduce((acc, q) => acc + q.targetTimeSec, 0);

  const fullSetMinutes =
    QUESTION_FAMILIES.reduce((acc, q) => acc + q.targetTimeSec, 0) / 60;

  // Chart: Target drill minutes per subject
  const subjectTimeData = uniqueSubjects.map((subj) => {
    const items = QUESTION_FAMILIES.filter((q) => q.subject === subj);
    const totalMin = items.reduce((a, b) => a + b.targetTimeSec, 0) / 60;
    return {
      subject: subj,
      minutes: Number(totalMin.toFixed(2)),
      count: items.length,
    };
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            36 Repeating Question Families — PYQ Drill Builder
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Each row is a recurring question template across ~25 years. Check templates to build a custom timed practice drill.
          </p>
        </div>

        {/* Drill Timer Summary Pill */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="glass-card rounded-xl px-4 py-2.5 flex items-center gap-3">
            <Clock className="w-4 h-4 text-cyan-500 dark:text-cyan-400" />
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Selected Drill Time ({selectedIds.length}/36 families)
              </div>
              <div className="text-sm font-bold font-mono text-slate-900 dark:text-white tabular-nums">
                {(totalDrillSec / 60).toFixed(2)} mins{" "}
                <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                  (Full 36-family drill: {fullSetMinutes.toFixed(2)} mins)
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Drill Time by Subject Bar Chart */}
      <div className="glass-card rounded-2xl p-5">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
          Drill Time & Template Count by Subject
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
          Total minutes required to attempt one question from every recurring family per subject
        </p>
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={subjectTimeData}
              margin={{ top: 10, right: 12, left: -16, bottom: 10 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--chart-grid)"
                vertical={false}
              />
              <XAxis
                dataKey="subject"
                stroke="var(--chart-axis)"
                fontSize={11}
                interval={0}
                angle={-18}
                textAnchor="end"
                height={46}
              />
              <YAxis stroke="var(--chart-axis)" fontSize={11} unit="m" />
              <Tooltip content={<DarkChartTooltip suffix=" mins" />} />
              <Bar dataKey="minutes" name="Drill Time" radius={[6, 6, 0, 0]}>
                {subjectTimeData.map((entry, idx) => (
                  <Cell
                    key={idx}
                    fill={entry.minutes >= 10 ? "#6366f1" : "#06b6d4"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Filters & Selection Controls */}
      <div className="glass-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="h-8 rounded-lg bg-background border border-input px-3 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="ALL">All Subjects (36)</option>
            {uniqueSubjects.map((s) => (
              <option key={s} value={s} className="bg-popover text-popover-foreground">
                {s}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1 rounded-lg bg-muted/60 border border-border p-1">
            {(["ALL", "A", "B"] as const).map((tier) => (
              <button
                key={tier}
                onClick={() => setTierFilter(tier)}
                className={cn(
                  "px-2.5 py-1 rounded-md text-xs font-medium transition-colors",
                  tierFilter === tier
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {tier === "ALL" ? "All Tiers" : `Tier ${tier}`}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button size="sm" variant="secondary" onClick={selectFiltered}>
            <PlayCircle data-icon="inline-start" /> Add Filtered to Drill
          </Button>
          <Button size="sm" variant="outline" onClick={clearSelection}>
            Clear
          </Button>
          <Button size="sm" variant="outline" onClick={resetAll}>
            <RotateCcw data-icon="inline-start" /> All 36
          </Button>
        </div>
      </div>

      {/* Question Families Table */}
      <div className="glass-card rounded-2xl p-4 md:p-5">
        {/* Mobile Cards (< md) */}
        <div className="md:hidden flex flex-col gap-2.5">
          {filtered.map((q) => {
            const checked = selectedIds.includes(q.id);
            return (
              <div
                key={q.id}
                onClick={() => toggleId(q.id)}
                className={cn(
                  "rounded-lg border p-3 flex flex-col gap-2 cursor-pointer transition-all",
                  checked
                    ? "bg-muted/40 border-border"
                    : "opacity-65 bg-background border-border"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Checkbox checked={checked} onCheckedChange={() => toggleId(q.id)} onClick={(e) => e.stopPropagation()} />
                    <span className="text-xs font-mono text-muted-foreground">#{q.id}</span>
                    <span className="text-xs font-semibold text-foreground">
                      {q.subject}
                    </span>
                    <TierBadge tier={q.tier} />
                  </div>
                  <div className="flex items-center gap-2 text-[11px] font-mono">
                    <span className="text-amber-600 dark:text-amber-400">
                      {q.marksPerQuestion}m
                    </span>
                    <span className="text-foreground font-semibold">
                      {q.targetTimeSec}s
                    </span>
                  </div>
                </div>
                <div className="text-xs font-semibold text-foreground">
                  {q.family}
                </div>
                <div className="text-[11px] text-muted-foreground">
                  {q.solveRecipe}
                </div>
                <div className="font-mono text-[11px] text-foreground bg-muted/60 border border-border rounded px-2 py-1">
                  {q.keyFormula}
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop shadcn Table (>= md) */}
        <div className="hidden md:block">
          <Table className="min-w-[920px]">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-10">Drill</TableHead>
                <TableHead className="w-10">#</TableHead>
                <TableHead>Question Family</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Tier</TableHead>
                <TableHead className="text-center">Marks</TableHead>
                <TableHead>Solve Recipe</TableHead>
                <TableHead>Key Formula / Trick</TableHead>
                <TableHead className="text-right">Target Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((q) => {
                const checked = selectedIds.includes(q.id);
                return (
                  <TableRow
                    key={q.id}
                    data-state={checked ? "selected" : undefined}
                    onClick={() => toggleId(q.id)}
                    className={cn(
                      "cursor-pointer align-top",
                      !checked && "opacity-60 hover:opacity-100"
                    )}
                  >
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <Checkbox checked={checked} onCheckedChange={() => toggleId(q.id)} />
                    </TableCell>
                    <TableCell className="font-mono text-muted-foreground">
                      {q.id}
                    </TableCell>
                    <TableCell className="font-semibold text-foreground max-w-[210px]">
                      {q.family}
                    </TableCell>
                    <TableCell className="text-muted-foreground whitespace-nowrap">
                      {q.subject}
                    </TableCell>
                    <TableCell>
                      <TierBadge tier={q.tier} />
                    </TableCell>
                    <TableCell className="text-center font-mono text-amber-600 dark:text-amber-400 whitespace-nowrap">
                      {q.marksPerQuestion}
                    </TableCell>
                    <TableCell className="text-muted-foreground max-w-[210px]">
                      {q.solveRecipe}
                    </TableCell>
                    <TableCell className="font-mono text-[11px] text-foreground max-w-[180px]">
                      {q.keyFormula}
                    </TableCell>
                    <TableCell className="text-right font-mono font-semibold text-foreground tabular-nums whitespace-nowrap">
                      {q.targetTimeSec}s
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
