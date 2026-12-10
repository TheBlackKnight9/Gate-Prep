"use client";

import React from "react";
import {
  Area,
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Flag, Layers, Timer } from "lucide-react";
import { MilestoneTargets } from "@/data/gateData";
import {
  ComputedRoadmapRow,
  findMilestoneHours,
  formatNum,
} from "@/lib/gateCalculations";
import { DarkChartTooltip } from "@/components/charts/ChartTooltip";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface RoadmapViewProps {
  roadmap: ComputedRoadmapRow[];
  milestones: MilestoneTargets;
  onUpdateMilestones: (next: MilestoneTargets) => void;
}

const PHASE_COLORS: Record<string, string> = {
  "Phase 1: Quick Wins": "#10b981",
  "Phase 2: Foundation + ROI": "#6366f1",
  "Phase 3: High Score, Heavy": "#f59e0b",
  "Phase 4: Selective Polish": "#f43f5e",
};

export function RoadmapView({
  roadmap,
  milestones,
  onUpdateMilestones,
}: RoadmapViewProps) {
  const hitA = findMilestoneHours(roadmap, milestones.targetA);
  const hitB = findMilestoneHours(roadmap, milestones.targetB);
  const hitC = findMilestoneHours(roadmap, milestones.targetC);

  const lastRow = roadmap[roadmap.length - 1];

  const phases = Array.from(new Set(roadmap.map((r) => r.phase))).map(
    (phase) => {
      const items = roadmap.filter((r) => r.phase === phase);
      const hours = items.reduce((a, b) => a + b.hours, 0);
      const marks = items.reduce((a, b) => a + b.avgMarks, 0);
      return {
        phase,
        hours,
        marks,
        subjects: items.map((i) => i.shortName),
        color: PHASE_COLORS[phase] ?? "#6366f1",
      };
    }
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Study Roadmap — Marks Unlocked per Hour Invested
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Order: quick wins first → foundation + ROI → high-scoring heavyweights → selective polish. Linked live to your ROI prep hours.
        </p>
      </div>

      {/* Editable Milestones & Diminishing Return Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card rounded-2xl p-4 border border-emerald-500/30">
          <div className="flex items-center justify-between text-xs text-emerald-700 dark:text-emerald-300 font-semibold">
            <span className="flex items-center gap-1.5">
              <Flag className="w-3.5 h-3.5" /> Target A (Marks)
            </span>
            <input
              type="number"
              min={15}
              max={100}
              value={milestones.targetA}
              onChange={(e) =>
                onUpdateMilestones({
                  ...milestones,
                  targetA: Math.min(100, Math.max(10, Number(e.target.value))),
                })
              }
              className="w-16 rounded-md bg-background border border-input px-2 py-0.5 text-right font-mono text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono text-slate-900 dark:text-white tabular-nums">
            {hitA.hours !== null ? `${hitA.hours} hrs` : "100+"}
          </div>
          <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Reached after <strong className="text-slate-800 dark:text-slate-200">{hitA.subject ?? "-"}</strong>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4 border border-cyan-500/30">
          <div className="flex items-center justify-between text-xs text-cyan-700 dark:text-cyan-300 font-semibold">
            <span className="flex items-center gap-1.5">
              <Flag className="w-3.5 h-3.5" /> Target B (Marks)
            </span>
            <input
              type="number"
              min={15}
              max={100}
              value={milestones.targetB}
              onChange={(e) =>
                onUpdateMilestones({
                  ...milestones,
                  targetB: Math.min(100, Math.max(10, Number(e.target.value))),
                })
              }
              className="w-16 rounded-md bg-background border border-input px-2 py-0.5 text-right font-mono text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono text-slate-900 dark:text-white tabular-nums">
            {hitB.hours !== null ? `${hitB.hours} hrs` : "100+"}
          </div>
          <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Reached after <strong className="text-slate-800 dark:text-slate-200">{hitB.subject ?? "-"}</strong>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4 border border-amber-500/30">
          <div className="flex items-center justify-between text-xs text-amber-700 dark:text-amber-300 font-semibold">
            <span className="flex items-center gap-1.5">
              <Flag className="w-3.5 h-3.5" /> Target C (Marks)
            </span>
            <input
              type="number"
              min={15}
              max={100}
              value={milestones.targetC}
              onChange={(e) =>
                onUpdateMilestones({
                  ...milestones,
                  targetC: Math.min(100, Math.max(10, Number(e.target.value))),
                })
              }
              className="w-16 rounded-md bg-background border border-input px-2 py-0.5 text-right font-mono text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono text-slate-900 dark:text-white tabular-nums">
            {hitC.hours !== null ? `${hitC.hours} hrs` : "100+"}
          </div>
          <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Reached after <strong className="text-slate-800 dark:text-slate-200">{hitC.subject ?? "-"}</strong>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4 border border-rose-500/30">
          <div className="flex items-center justify-between text-xs text-rose-700 dark:text-rose-300 font-semibold">
            <span className="flex items-center gap-1.5">
              <Timer className="w-3.5 h-3.5" /> Final Subject Effort
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold font-mono text-slate-900 dark:text-white tabular-nums">
            {lastRow?.hours} hrs
          </div>
          <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            for {formatNum(lastRow?.avgMarks ?? 0, 1)} marks ({lastRow?.shortName})
          </div>
        </div>
      </div>

      {/* Marks Unlocked Curve + Marginal ROI Chart */}
      <div className="glass-card rounded-2xl p-5">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
          Cumulative Marks Unlocked & Marginal ROI Curve
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
          Watch how Phase 1 unlocks 31.6 marks in 155 hours before diminishing returns kick in
        </p>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={roadmap}
              margin={{ top: 14, right: 16, left: -12, bottom: 16 }}
            >
              <defs>
                <linearGradient id="cumMarksGrad" x1="0" y1="0" x2="0" y2="1">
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
                dataKey="shortName"
                stroke="var(--chart-axis)"
                fontSize={11}
                interval={0}
                angle={-18}
                textAnchor="end"
                height={48}
              />
              <YAxis
                yAxisId="left"
                stroke="#10b981"
                fontSize={11}
                domain={[0, 105]}
                unit="m"
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                stroke="#6366f1"
                fontSize={11}
                domain={[0, 6]}
              />
              <Tooltip content={<DarkChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: "11px" }} />
              <ReferenceLine
                yAxisId="left"
                y={milestones.targetA}
                stroke="#06b6d4"
                strokeDasharray="4 4"
                label={{
                  value: `Target A (${milestones.targetA}m)`,
                  fill: "#06b6d4",
                  fontSize: 10,
                  position: "insideTopLeft",
                }}
              />
              <ReferenceLine
                yAxisId="left"
                y={milestones.targetB}
                stroke="#f59e0b"
                strokeDasharray="4 4"
                label={{
                  value: `Target B (${milestones.targetB}m)`,
                  fill: "#f59e0b",
                  fontSize: 10,
                  position: "insideTopLeft",
                }}
              />
              <ReferenceLine
                yAxisId="left"
                y={milestones.targetC}
                stroke="#f43f5e"
                strokeDasharray="4 4"
                label={{
                  value: `Target C (${milestones.targetC}m)`,
                  fill: "#f43f5e",
                  fontSize: 10,
                  position: "insideTopLeft",
                }}
              />
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="cumulativeMarks"
                name="Cumulative Marks"
                stroke="#10b981"
                strokeWidth={2.5}
                fill="url(#cumMarksGrad)"
                dot={{ r: 3.5, fill: "#10b981" }}
              />
              <Bar
                yAxisId="right"
                dataKey="marginalRoi"
                name="Marginal ROI (marks / 10h)"
                radius={[4, 4, 0, 0]}
                barSize={22}
              >
                {roadmap.map((r, i) => (
                  <Cell
                    key={i}
                    fill={PHASE_COLORS[r.phase] ?? "#6366f1"}
                    fillOpacity={0.75}
                  />
                ))}
              </Bar>
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 4 Phase Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {phases.map((p) => (
          <div key={p.phase} className="glass-card rounded-2xl p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: p.color }}
              />
              {p.phase}
            </div>
            <div className="mt-2 flex items-baseline justify-between font-mono tabular-nums">
              <span className="text-lg font-bold text-slate-900 dark:text-white">
                +{formatNum(p.marks, 1)}m
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">{p.hours} hours</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-1">
              {p.subjects.map((sub) => (
                <span
                  key={sub}
                  className="text-[11px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                >
                  {sub}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Full Roadmap Table */}
      <div className="glass-card rounded-2xl p-4 md:p-5">
        <div className="flex items-center gap-2 mb-3">
          <Layers className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            12-Step Execution Sequence
          </h3>
        </div>

        {/* Mobile Cards (< md) */}
        <div className="md:hidden space-y-2.5">
          {roadmap.map((r) => (
            <div
              key={r.order}
              className="rounded-xl border border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/50 p-3 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{
                      backgroundColor: PHASE_COLORS[r.phase] ?? "#6366f1",
                    }}
                  />
                  <span className="text-xs font-mono text-slate-500">
                    #{r.order}
                  </span>
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    {r.shortName}
                  </span>
                </div>
                <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-300">
                  Cum: {formatNum(r.cumulativeMarks, 1)}m
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-600 dark:text-slate-300">
                <span>
                  +{formatNum(r.avgMarks, 1)}m · {r.hours}h (Cum {r.cumulativeHours}h)
                </span>
                <span className="text-amber-600 dark:text-amber-300">
                  ROI {r.marginalRoi.toFixed(2)}
                </span>
              </div>
              {r.milestoneLabel && (
                <div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-indigo-500/15 text-indigo-700 dark:text-indigo-200 border border-indigo-500/30">
                    {r.milestoneLabel}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Desktop shadcn Table (>= md) */}
        <div className="hidden md:block">
          <Table className="min-w-[860px]">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Order</TableHead>
                <TableHead>Phase</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead className="text-right">Hours</TableHead>
                <TableHead className="text-right">Avg Marks</TableHead>
                <TableHead className="text-right">Cum. Hours</TableHead>
                <TableHead className="text-right">Cum. Marks</TableHead>
                <TableHead className="text-right">Paper Covered</TableHead>
                <TableHead className="text-right">Marginal ROI</TableHead>
                <TableHead>Milestone</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {roadmap.map((r) => (
                <TableRow key={r.order}>
                  <TableCell className="font-mono text-muted-foreground">
                    {r.order}
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                      <span
                        className="size-2 rounded-full shrink-0"
                        style={{
                          backgroundColor: PHASE_COLORS[r.phase] ?? "#6366f1",
                        }}
                      />
                      {r.phase}
                    </span>
                  </TableCell>
                  <TableCell className="font-semibold text-foreground">
                    {r.shortName}
                  </TableCell>
                  <TableCell className="text-right font-mono text-muted-foreground tabular-nums">
                    {r.hours}h
                  </TableCell>
                  <TableCell className="text-right font-mono text-foreground tabular-nums">
                    {formatNum(r.avgMarks, 1)}
                  </TableCell>
                  <TableCell className="text-right font-mono text-cyan-600 dark:text-cyan-400 tabular-nums">
                    {r.cumulativeHours}h
                  </TableCell>
                  <TableCell className="text-right font-mono font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {formatNum(r.cumulativeMarks, 1)}
                  </TableCell>
                  <TableCell className="text-right font-mono text-muted-foreground tabular-nums">
                    {r.paperCoveredPct.toFixed(1)}%
                  </TableCell>
                  <TableCell className="text-right font-mono text-amber-600 dark:text-amber-400 tabular-nums">
                    {r.marginalRoi.toFixed(2)}
                  </TableCell>
                  <TableCell>
                    {r.milestoneLabel ? (
                      <Badge variant="secondary" className="font-medium">
                        {r.milestoneLabel}
                      </Badge>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
