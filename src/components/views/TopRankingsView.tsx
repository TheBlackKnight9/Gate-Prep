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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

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
          <h3 className="text-base font-semibold text-foreground mb-3">
            12 Subjects Ranked by Weightage
          </h3>
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Rank</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead className="text-right">Avg Marks</TableHead>
                <TableHead className="text-right">Cumulative</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paretoData.map((row, idx) => (
                <TableRow
                  key={row.id}
                  onClick={() => onInspectSubject(row.id)}
                  className="cursor-pointer"
                >
                  <TableCell className="font-mono text-indigo-600 dark:text-indigo-400 font-semibold">
                    #{idx + 1}
                  </TableCell>
                  <TableCell className="font-medium text-foreground">
                    {row.name}
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums text-foreground">
                    {formatNum(row.avgMarks, 1)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 dark:bg-emerald-400 rounded-full"
                          style={{ width: `${row.cumulativePct}%` }}
                        />
                      </div>
                      <span className="font-mono tabular-nums text-emerald-600 dark:text-emerald-400 w-11">
                        {row.cumulativePct}%
                      </span>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Top 15 Topics Table */}
        <div className="xl:col-span-7 glass-card rounded-2xl p-4 md:p-5">
          <h3 className="text-base font-semibold text-foreground mb-3">
            Top 15 Topics Across All Subjects
          </h3>

          {/* Mobile Cards (< md) */}
          <div className="md:hidden flex flex-col gap-2.5">
            {top15Topics.map((t) => (
              <div
                key={t.id}
                className="rounded-lg border border-border bg-muted/30 p-3 flex flex-col gap-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                      #{t.rank}
                    </span>
                    <span className="text-xs font-semibold text-muted-foreground">
                      {t.shortSubject}
                    </span>
                    <TierBadge tier={t.tier} />
                  </div>
                  <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">
                    {formatNum(t.estMarksPerYear, 2)} m/yr
                  </span>
                </div>
                <div className="text-xs font-semibold text-foreground">
                  {t.topic}
                </div>
                <div className="font-mono text-[11px] text-foreground bg-muted/60 border border-border rounded px-2 py-1 break-words">
                  {t.formulaTrick}
                </div>
              </div>
            ))}
          </div>

          {/* Desktop shadcn Table (>= md) */}
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Rank</TableHead>
                  <TableHead>Topic</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Tier</TableHead>
                  <TableHead className="text-right">Marks/Yr</TableHead>
                  <TableHead>Key Formula / Trick</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {top15Topics.map((t) => (
                  <TableRow key={t.id} className="align-top">
                    <TableCell className="font-mono text-indigo-600 dark:text-indigo-400 font-semibold">
                      #{t.rank}
                    </TableCell>
                    <TableCell className="font-medium text-foreground max-w-[200px]">
                      {t.topic}
                    </TableCell>
                    <TableCell className="text-muted-foreground whitespace-nowrap">
                      {t.shortSubject}
                    </TableCell>
                    <TableCell>
                      <TierBadge tier={t.tier} />
                    </TableCell>
                    <TableCell className="text-right font-mono font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                      {formatNum(t.estMarksPerYear, 2)}
                    </TableCell>
                    <TableCell className="font-mono text-[11px] text-muted-foreground max-w-[240px]">
                      {t.formulaTrick}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </div>
  );
}
