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
import { CheckSquare, Clock, PlayCircle, RotateCcw, Square } from "lucide-react";
import { QUESTION_FAMILIES, Tier } from "@/data/gateData";
import { TierBadge } from "@/components/ui/Badges";
import { DarkChartTooltip } from "@/components/charts/ChartTooltip";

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
            className="rounded-xl bg-slate-50 dark:bg-[#0B1222] border border-slate-200 dark:border-slate-700/80 px-3 py-2 text-xs text-slate-700 dark:text-slate-200 focus:outline-none"
          >
            <option value="ALL">All Subjects (36)</option>
            {uniqueSubjects.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-[#0B1222] border border-slate-200 dark:border-slate-700/80 p-1">
            {(["ALL", "A", "B"] as const).map((tier) => (
              <button
                key={tier}
                onClick={() => setTierFilter(tier)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                  tierFilter === tier
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {tier === "ALL" ? "All Tiers" : `Tier ${tier}`}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={selectFiltered}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-500/20 border border-indigo-300 dark:border-indigo-500/40 text-xs font-medium text-indigo-700 dark:text-indigo-200 hover:bg-indigo-100 dark:hover:bg-indigo-500/30"
          >
            <PlayCircle className="w-3.5 h-3.5" /> Add Filtered to Drill
          </button>
          <button
            onClick={clearSelection}
            className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
          >
            Clear
          </button>
          <button
            onClick={resetAll}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
          >
            <RotateCcw className="w-3 h-3" /> All 36
          </button>
        </div>
      </div>

      {/* Question Families Table */}
      <div className="glass-card rounded-2xl p-4 md:p-5">
        {/* Mobile Cards (< md) */}
        <div className="md:hidden space-y-2.5">
          {filtered.map((q) => {
            const checked = selectedIds.includes(q.id);
            return (
              <div
                key={q.id}
                onClick={() => toggleId(q.id)}
                className={`rounded-xl border p-3 space-y-2 cursor-pointer transition-all ${
                  checked
                    ? "bg-indigo-50/70 dark:bg-indigo-500/10 border-indigo-400/50"
                    : "opacity-65 bg-slate-50/70 dark:bg-slate-900/50 border-slate-200/80 dark:border-slate-800/80"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {checked ? (
                      <CheckSquare className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-400 dark:text-slate-600 shrink-0" />
                    )}
                    <span className="text-xs font-mono text-slate-500">#{q.id}</span>
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {q.subject}
                    </span>
                    <TierBadge tier={q.tier} />
                  </div>
                  <div className="flex items-center gap-2 text-[11px] font-mono">
                    <span className="text-amber-600 dark:text-amber-300">
                      {q.marksPerQuestion}m
                    </span>
                    <span className="text-slate-700 dark:text-slate-200 font-semibold">
                      {q.targetTimeSec}s
                    </span>
                  </div>
                </div>
                <div className="text-xs font-semibold text-slate-900 dark:text-white">
                  {q.family}
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-300">
                  {q.solveRecipe}
                </div>
                <div className="font-mono text-[11px] text-cyan-700 dark:text-cyan-200 bg-white dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 rounded px-2 py-1">
                  {q.keyFormula}
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop Table (>= md) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[920px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="py-2.5 px-2.5">Drill</th>
                <th className="py-2.5 px-2.5">#</th>
                <th className="py-2.5 px-2.5">Question Family</th>
                <th className="py-2.5 px-2.5">Subject</th>
                <th className="py-2.5 px-2.5">Tier</th>
                <th className="py-2.5 px-2.5 text-center">Marks</th>
                <th className="py-2.5 px-2.5">Solve Recipe</th>
                <th className="py-2.5 px-2.5">Key Formula / Trick</th>
                <th className="py-2.5 px-2.5 text-right">Target Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70 text-xs">
              {filtered.map((q) => {
                const checked = selectedIds.includes(q.id);
                return (
                  <tr
                    key={q.id}
                    onClick={() => toggleId(q.id)}
                    className={`cursor-pointer transition-colors align-top ${
                      checked
                        ? "bg-indigo-50/60 dark:bg-indigo-500/5 hover:bg-indigo-100/60 dark:hover:bg-indigo-500/10"
                        : "opacity-60 hover:opacity-100 hover:bg-slate-100/70 dark:hover:bg-slate-800/30"
                    }`}
                  >
                    <td className="py-3 px-2.5">
                      {checked ? (
                        <CheckSquare className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400 dark:text-slate-600" />
                      )}
                    </td>
                    <td className="py-3 px-2.5 font-mono text-slate-500 dark:text-slate-400">
                      {q.id}
                    </td>
                    <td className="py-3 px-2.5 font-semibold text-slate-900 dark:text-slate-100 max-w-[210px]">
                      {q.family}
                    </td>
                    <td className="py-3 px-2.5 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {q.subject}
                    </td>
                    <td className="py-3 px-2.5">
                      <TierBadge tier={q.tier} />
                    </td>
                    <td className="py-3 px-2.5 text-center font-mono text-amber-600 dark:text-amber-300 whitespace-nowrap">
                      {q.marksPerQuestion}
                    </td>
                    <td className="py-3 px-2.5 text-slate-600 dark:text-slate-300 max-w-[210px]">
                      {q.solveRecipe}
                    </td>
                    <td className="py-3 px-2.5 font-mono text-[11px] text-cyan-700 dark:text-cyan-200 max-w-[180px]">
                      {q.keyFormula}
                    </td>
                    <td className="py-3 px-2.5 text-right font-mono font-semibold text-slate-900 dark:text-slate-200 tabular-nums whitespace-nowrap">
                      {q.targetTimeSec}s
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
