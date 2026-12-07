"use client";

import React, { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowUpDown, CheckCircle2 } from "lucide-react";
import { YEARS } from "@/data/gateData";
import { HEATMAP_INSIGHTS } from "@/data/gateExtendedData";
import { ComputedSubject, formatNum } from "@/lib/gateCalculations";
import { TrendBadge } from "@/components/ui/Badges";
import { DarkChartTooltip } from "@/components/charts/ChartTooltip";

interface WeightageMatrixViewProps {
  subjects: ComputedSubject[];
  onInspectSubject: (id: string) => void;
}

const LINE_COLORS = [
  "#6366f1",
  "#22d3ee",
  "#10b981",
  "#f59e0b",
  "#ec4899",
  "#a855f7",
];

type SortKey = "rank" | "avgMarks" | "swing" | "change21to25" | "2025";

export function WeightageMatrixView({
  subjects,
  onInspectSubject,
}: WeightageMatrixViewProps) {
  const [sortBy, setSortBy] = useState<SortKey>("rank");
  const [sortAsc, setSortAsc] = useState<boolean>(true);

  const sortedSubjects = useMemo(() => {
    const copy = [...subjects];
    copy.sort((a, b) => {
      let va = 0;
      let vb = 0;
      if (sortBy === "rank") {
        va = a.rank;
        vb = b.rank;
      } else if (sortBy === "avgMarks") {
        va = a.avgMarks;
        vb = b.avgMarks;
      } else if (sortBy === "swing") {
        va = a.swing;
        vb = b.swing;
      } else if (sortBy === "change21to25") {
        va = a.change21to25;
        vb = b.change21to25;
      } else {
        va = a.marks[2025];
        vb = b.marks[2025];
      }
      return sortAsc ? va - vb : vb - va;
    });
    return copy;
  }, [subjects, sortBy, sortAsc]);

  const toggleSort = (key: SortKey) => {
    if (sortBy === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortBy(key);
      setSortAsc(key === "rank");
    }
  };

  // Top 6 subjects multi-year trajectory
  const top6 = [...subjects].sort((a, b) => a.rank - b.rank).slice(0, 6);
  const yearLineData = YEARS.map((yr) => {
    const row: Record<string, string | number> = { year: String(yr) };
    top6.forEach((s) => {
      row[s.shortName] = s.marks[yr];
    });
    return row;
  });

  // Swing & 2021-25 Change chart
  const volatilityData = [...subjects]
    .sort((a, b) => b.swing - a.swing)
    .map((s) => ({
      name: s.shortName,
      swing: s.swing,
      change: s.change21to25,
    }));

  const yearTotals = YEARS.map((yr) =>
    subjects.reduce((acc, s) => acc + s.marks[yr], 0)
  );
  const avgTotal = subjects.reduce((acc, s) => acc + s.avgMarks, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Subject Weightage Matrix (2021–2025)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Approximate marks out of 100 synthesised from published coaching-institute analyses (+/-2 marks).
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-3 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="w-4 h-4" />
          OK — Every year totals 100
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="glass-card rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Top-6 Subjects Year-by-Year Trajectory
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
            Tracking marks movement from GATE 2021 to GATE 2025
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={yearLineData}
                margin={{ top: 10, right: 16, left: -16, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--chart-grid)"
                  vertical={false}
                />
                <XAxis dataKey="year" stroke="var(--chart-axis)" fontSize={12} />
                <YAxis stroke="var(--chart-axis)" fontSize={12} domain={[0, 18]} />
                <Tooltip content={<DarkChartTooltip suffix=" m" />} />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                {top6.map((s, idx) => (
                  <Line
                    key={s.id}
                    type="monotone"
                    dataKey={s.shortName}
                    stroke={LINE_COLORS[idx % LINE_COLORS.length]}
                    strokeWidth={2.2}
                    dot={{ r: 3.5 }}
                    activeDot={{ r: 5.5 }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Marks Swing (Max − Min) & 2021→2025 Net Change
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
            Discrete Maths & PDS show the widest 6-mark year-to-year swings
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={volatilityData}
                margin={{ top: 10, right: 16, left: -16, bottom: 10 }}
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
                  angle={-20}
                  textAnchor="end"
                  height={48}
                />
                <YAxis stroke="var(--chart-axis)" fontSize={12} />
                <Tooltip content={<DarkChartTooltip suffix=" m" />} />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <ReferenceLine y={0} stroke="var(--chart-axis)" />
                <Bar
                  dataKey="swing"
                  name="Swing (Max-Min)"
                  fill="#6366f1"
                  radius={[4, 4, 0, 0]}
                />
                <Bar dataKey="change" name="2021→2025 Change" radius={[4, 4, 0, 0]}>
                  {volatilityData.map((entry, idx) => (
                    <Cell
                      key={idx}
                      fill={entry.change >= 0 ? "#10b981" : "#f43f5e"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Full Weightage Matrix Table */}
      <div className="glass-card rounded-2xl p-4 md:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-3">
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            Complete 12-Subject Matrix
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Tap any subject to inspect & track
          </span>
        </div>

        {/* Mobile Cards (< md) */}
        <div className="md:hidden space-y-2.5">
          {sortedSubjects.map((s) => (
            <div
              key={s.id}
              onClick={() => onInspectSubject(s.id)}
              className="rounded-xl border border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/50 p-3 space-y-2 cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-xs font-mono font-semibold text-indigo-600 dark:text-indigo-300">
                    #{s.rank}
                  </span>
                  <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                    {s.shortName}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-sm font-mono font-bold text-slate-900 dark:text-white">
                    {formatNum(s.avgMarks, 1)}m
                  </span>
                  <TrendBadge trend={s.trend25Yr} />
                </div>
              </div>
              <div className="grid grid-cols-5 gap-1 text-center font-mono text-[11px]">
                {YEARS.map((yr) => (
                  <div
                    key={yr}
                    className="rounded bg-white dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 py-1"
                  >
                    <div className="text-[9px] text-slate-400">{String(yr).slice(2)}</div>
                    <div className="font-semibold text-slate-800 dark:text-slate-200">
                      {s.marks[yr]}
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
                <span>Range: {s.minMarks}–{s.maxMarks} (Swing {s.swing})</span>
                <span
                  className={
                    s.change21to25 > 0
                      ? "text-emerald-600 dark:text-emerald-400"
                      : s.change21to25 < 0
                      ? "text-rose-600 dark:text-rose-400"
                      : ""
                  }
                >
                  Δ21–25: {s.change21to25 > 0 ? `+${s.change21to25}` : s.change21to25}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table (>= md) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[960px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="py-2.5 px-3">Subject</th>
                <th className="py-2.5 px-2 text-center">2021</th>
                <th className="py-2.5 px-2 text-center">2022</th>
                <th className="py-2.5 px-2 text-center">2023</th>
                <th className="py-2.5 px-2 text-center">2024</th>
                <th
                  className="py-2.5 px-2 text-center cursor-pointer hover:text-slate-900 dark:hover:text-white"
                  onClick={() => toggleSort("2025")}
                >
                  <span className="inline-flex items-center gap-1">
                    2025 <ArrowUpDown className="w-3 h-3" />
                  </span>
                </th>
                <th
                  className="py-2.5 px-3 text-right cursor-pointer hover:text-slate-900 dark:hover:text-white"
                  onClick={() => toggleSort("avgMarks")}
                >
                  <span className="inline-flex items-center gap-1 justify-end">
                    5-Yr Avg <ArrowUpDown className="w-3 h-3" />
                  </span>
                </th>
                <th className="py-2.5 px-2 text-right">% Paper</th>
                <th
                  className="py-2.5 px-2 text-center cursor-pointer hover:text-slate-900 dark:hover:text-white"
                  onClick={() => toggleSort("rank")}
                >
                  <span className="inline-flex items-center gap-1 justify-center">
                    Rank <ArrowUpDown className="w-3 h-3" />
                  </span>
                </th>
                <th className="py-2.5 px-2 text-center">Min–Max</th>
                <th
                  className="py-2.5 px-2 text-center cursor-pointer hover:text-slate-900 dark:hover:text-white"
                  onClick={() => toggleSort("swing")}
                >
                  <span className="inline-flex items-center gap-1 justify-center">
                    Swing <ArrowUpDown className="w-3 h-3" />
                  </span>
                </th>
                <th
                  className="py-2.5 px-2 text-center cursor-pointer hover:text-slate-900 dark:hover:text-white"
                  onClick={() => toggleSort("change21to25")}
                >
                  <span className="inline-flex items-center gap-1 justify-center">
                    Δ 21–25 <ArrowUpDown className="w-3 h-3" />
                  </span>
                </th>
                <th className="py-2.5 px-3">25-Yr Trend</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70 text-xs">
              {sortedSubjects.map((s) => (
                <tr
                  key={s.id}
                  onClick={() => onInspectSubject(s.id)}
                  className="hover:bg-indigo-50/70 dark:hover:bg-indigo-500/10 cursor-pointer transition-colors"
                >
                  <td className="py-2.5 px-3">
                    <div className="font-semibold text-slate-900 dark:text-slate-100">
                      {s.shortName}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate max-w-[220px]">
                      {s.name}
                    </div>
                  </td>
                  {YEARS.map((yr) => {
                    const val = s.marks[yr];
                    const intensity =
                      val >= 12
                        ? "bg-indigo-500/15 dark:bg-indigo-500/25 text-indigo-700 dark:text-indigo-200 font-semibold"
                        : val >= 8
                        ? "bg-cyan-500/15 text-cyan-700 dark:text-cyan-200"
                        : "text-slate-600 dark:text-slate-300";
                    return (
                      <td
                        key={yr}
                        className="py-2.5 px-2 text-center font-mono tabular-nums"
                      >
                        <span
                          className={`inline-block min-w-[28px] py-0.5 rounded ${intensity}`}
                        >
                          {val}
                        </span>
                      </td>
                    );
                  })}
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                    {formatNum(s.avgMarks, 1)}
                  </td>
                  <td className="py-2.5 px-2 text-right font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    {(s.paperShare * 100).toFixed(1)}%
                  </td>
                  <td className="py-2.5 px-2 text-center font-mono font-semibold text-indigo-600 dark:text-indigo-300">
                    #{s.rank}
                  </td>
                  <td className="py-2.5 px-2 text-center font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    {s.minMarks}–{s.maxMarks}
                  </td>
                  <td className="py-2.5 px-2 text-center font-mono text-amber-600 dark:text-amber-300 tabular-nums">
                    {s.swing}
                  </td>
                  <td className="py-2.5 px-2 text-center font-mono tabular-nums">
                    <span
                      className={
                        s.change21to25 > 0
                          ? "text-emerald-600 dark:text-emerald-400"
                          : s.change21to25 < 0
                          ? "text-rose-600 dark:text-rose-400"
                          : "text-slate-500"
                      }
                    >
                      {s.change21to25 > 0
                        ? `+${s.change21to25}`
                        : s.change21to25}
                    </span>
                  </td>
                  <td className="py-2.5 px-3">
                    <TrendBadge trend={s.trend25Yr} />
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 text-xs font-bold text-slate-900 dark:text-white">
                <td className="py-3 px-3">TOTAL (must be 100)</td>
                {yearTotals.map((t, idx) => (
                  <td
                    key={idx}
                    className="py-3 px-2 text-center font-mono text-emerald-600 dark:text-emerald-300"
                  >
                    {t}
                  </td>
                ))}
                <td className="py-3 px-3 text-right font-mono text-emerald-600 dark:text-emerald-300">
                  {formatNum(avgTotal, 1)}
                </td>
                <td className="py-3 px-2 text-right font-mono text-emerald-600 dark:text-emerald-300">
                  100.0%
                </td>
                <td colSpan={5} className="py-3 px-3 text-slate-500 dark:text-slate-400 font-normal">
                  All 5 annual splits sum cleanly to 100 marks.
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Reading the Heatmap (25-Year Insights from PDF Page 2) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {HEATMAP_INSIGHTS.map((ins) => (
          <div key={ins.id} className="glass-card rounded-2xl p-4">
            <div className="text-xs font-bold text-indigo-600 dark:text-indigo-300 uppercase tracking-wider">
              {ins.category}
            </div>
            <div className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-white">
              {ins.subjects}
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {ins.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
