"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ComputedSubject, ComputedTopic, formatNum } from "@/lib/gateCalculations";
import { useIsMobile } from "@/lib/useIsMobile";
import { TierBadge } from "@/components/ui/Badges";
import { DarkChartTooltip } from "@/components/charts/ChartTooltip";

interface TopRankingsViewProps {
  subjects: ComputedSubject[];
  topics: ComputedTopic[];
  onInspectSubject: (id: string) => void;
}

export function TopRankingsView({
  subjects,
  topics,
  onInspectSubject,
}: TopRankingsViewProps) {
  const isMobile = useIsMobile();
  const rankedSubjects = [...subjects].sort((a, b) => a.rank - b.rank);

  let cumPct = 0;
  const paretoData = rankedSubjects.map((s) => {
    cumPct += s.paperShare * 100;
    return {
      id: s.id,
      name: s.shortName,
      avgMarks: Number(s.avgMarks.toFixed(2)),
      cumulativePct: Number(cumPct.toFixed(1)),
    };
  });

  const top15Topics = [...topics]
    .sort((a, b) => a.rank - b.rank)
    .slice(0, 15);

  const top15BarData = [...top15Topics]
    .reverse()
    .map((t) => ({
      name: `${t.shortSubject}: ${t.topic.split(":")[0]}`,
      marks: Number(t.estMarksPerYear.toFixed(2)),
      tier: t.tier,
    }));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Top Subjects & Top 15 Topics (Auto-Ranked)
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Pareto breakdown of marks concentration across subjects and highest-yield grouped concepts.
        </p>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Pareto Chart */}
        <div className="glass-card rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Subject Pareto Curve (Marks & Cumulative %)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
            Top 5 subjects capture 54.2% of the paper; Top 8 reach 77.2%
          </p>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={paretoData}
                margin={{ top: 10, right: 8, left: -16, bottom: 12 }}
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
                  angle={-22}
                  textAnchor="end"
                  height={52}
                />
                <YAxis
                  yAxisId="left"
                  stroke="#6366f1"
                  fontSize={11}
                  domain={[0, 18]}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  stroke="#10b981"
                  fontSize={11}
                  domain={[0, 100]}
                  unit="%"
                />
                <Tooltip content={<DarkChartTooltip />} />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Bar
                  yAxisId="left"
                  dataKey="avgMarks"
                  name="Avg Marks/Yr"
                  fill="#6366f1"
                  radius={[5, 5, 0, 0]}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="cumulativePct"
                  name="Cumulative %"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: "#10b981" }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top 15 Topics Horizontal Bar */}
        <div className="glass-card rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Top 15 High-Yield Topics (Est. Marks / Year)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
            All Top 15 concepts belong to Tier A (appear almost every year)
          </p>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={top15BarData}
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
                  width={isMobile ? 115 : 165}
                  stroke="var(--chart-axis-light)"
                  fontSize={isMobile ? 9.5 : 10.5}
                  tickLine={false}
                />
                <Tooltip content={<DarkChartTooltip suffix=" m/yr" />} />
                <Bar dataKey="marks" name="Est. Marks/Yr" radius={[0, 5, 5, 0]}>
                  {top15BarData.map((_, i) => (
                    <Cell
                      key={i}
                      fill={i >= 10 ? "#10b981" : i >= 5 ? "#06b6d4" : "#6366f1"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Auto-Ranked Tables */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Ranked Subjects */}
        <div className="xl:col-span-5 glass-card rounded-2xl p-5">
          <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-3">
            12 Subjects Ranked by Weightage
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-2 px-2">Rank</th>
                  <th className="py-2 px-2">Subject</th>
                  <th className="py-2 px-2 text-right">Avg Marks</th>
                  <th className="py-2 px-2 text-right">Cumulative</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
                {paretoData.map((row, idx) => (
                  <tr
                    key={row.id}
                    onClick={() => onInspectSubject(row.id)}
                    className="hover:bg-indigo-50/70 dark:hover:bg-indigo-500/10 cursor-pointer transition-colors"
                  >
                    <td className="py-2.5 px-2 font-mono text-indigo-600 dark:text-indigo-300 font-semibold">
                      #{idx + 1}
                    </td>
                    <td className="py-2.5 px-2 font-medium text-slate-900 dark:text-slate-100">
                      {row.name}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono tabular-nums text-slate-900 dark:text-white">
                      {formatNum(row.avgMarks, 1)}
                    </td>
                    <td className="py-2.5 px-2 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="w-16 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-emerald-500 dark:bg-emerald-400 rounded-full"
                            style={{ width: `${row.cumulativePct}%` }}
                          />
                        </div>
                        <span className="font-mono tabular-nums text-emerald-600 dark:text-emerald-300 w-11">
                          {row.cumulativePct}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top 15 Topics Table */}
        <div className="xl:col-span-7 glass-card rounded-2xl p-4 md:p-5">
          <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-3">
            Top 15 Topics Across All Subjects
          </h3>

          {/* Mobile Cards (< md) */}
          <div className="md:hidden space-y-2.5">
            {top15Topics.map((t) => (
              <div
                key={t.id}
                className="rounded-xl border border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/50 p-3 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-semibold text-indigo-600 dark:text-indigo-300">
                      #{t.rank}
                    </span>
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {t.shortSubject}
                    </span>
                    <TierBadge tier={t.tier} />
                  </div>
                  <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-300">
                    {formatNum(t.estMarksPerYear, 2)} m/yr
                  </span>
                </div>
                <div className="text-xs font-semibold text-slate-900 dark:text-white">
                  {t.topic}
                </div>
                <div className="font-mono text-[11px] text-cyan-700 dark:text-cyan-200 bg-white dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 rounded px-2 py-1 break-words">
                  {t.formulaTrick}
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table (>= md) */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-2 px-2">Rank</th>
                  <th className="py-2 px-2">Topic</th>
                  <th className="py-2 px-2">Subject</th>
                  <th className="py-2 px-2">Tier</th>
                  <th className="py-2 px-2 text-right">Marks/Yr</th>
                  <th className="py-2 px-2">Key Formula / Trick</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
                {top15Topics.map((t) => (
                  <tr
                    key={t.id}
                    className="hover:bg-slate-100/70 dark:hover:bg-slate-800/35 transition-colors align-top"
                  >
                    <td className="py-2.5 px-2 font-mono text-indigo-600 dark:text-indigo-300 font-semibold">
                      #{t.rank}
                    </td>
                    <td className="py-2.5 px-2 font-medium text-slate-900 dark:text-slate-100 max-w-[200px]">
                      {t.topic}
                    </td>
                    <td className="py-2.5 px-2 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {t.shortSubject}
                    </td>
                    <td className="py-2.5 px-2">
                      <TierBadge tier={t.tier} />
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono font-semibold text-emerald-600 dark:text-emerald-300 tabular-nums">
                      {formatNum(t.estMarksPerYear, 2)}
                    </td>
                    <td className="py-2.5 px-2 font-mono text-[11px] text-cyan-700 dark:text-cyan-200 max-w-[240px]">
                      {t.formulaTrick}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
