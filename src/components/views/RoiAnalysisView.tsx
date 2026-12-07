"use client";

import React from "react";
import {
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import { RotateCcw, Sliders } from "lucide-react";
import { RoiAssumptions, RoiCategory, SubjectData } from "@/data/gateData";
import { ComputedSubject, formatNum } from "@/lib/gateCalculations";
import { CategoryBadge } from "@/components/ui/Badges";

interface RoiAnalysisViewProps {
  subjects: ComputedSubject[];
  assumptions: RoiAssumptions;
  onUpdateAssumptions: (next: RoiAssumptions) => void;
  onUpdateSubjectParam: (
    id: string,
    field: keyof Pick<SubjectData, "prepHours" | "difficulty" | "predictability">,
    value: number
  ) => void;
  onResetAll: () => void;
}

const CATEGORY_COLOR: Record<RoiCategory, string> = {
  "Quick Win": "#10b981",
  "Smart Investment": "#6366f1",
  "High Score, Time-Hungry": "#f59e0b",
  "Selective Study": "#f43f5e",
};

interface ScatterTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: ComputedSubject }>;
}

function RoiScatterTooltip({ active, payload }: ScatterTooltipProps) {
  if (!active || !payload || !payload[0]) return null;
  const s = payload[0].payload;
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-[#0B1222]/95 p-3 shadow-xl dark:shadow-2xl text-xs space-y-1">
      <div className="font-bold text-slate-900 dark:text-white">{s.name}</div>
      <CategoryBadge category={s.category} />
      <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 pt-1 text-slate-600 dark:text-slate-300 font-mono tabular-nums">
        <span>Avg Marks:</span>
        <span className="text-right text-slate-900 dark:text-white">{formatNum(s.avgMarks, 1)}</span>
        <span>Ease Index:</span>
        <span className="text-right text-emerald-600 dark:text-emerald-300">{s.easeIndex.toFixed(2)}</span>
        <span>ROI / 10h:</span>
        <span className="text-right text-amber-600 dark:text-amber-300">{s.roi.toFixed(2)}</span>
        <span>Prep Hours:</span>
        <span className="text-right text-cyan-600 dark:text-cyan-300">{s.prepHours}h</span>
      </div>
    </div>
  );
}

export function RoiAnalysisView({
  subjects,
  assumptions,
  onUpdateAssumptions,
  onUpdateSubjectParam,
  onResetAll,
}: RoiAnalysisViewProps) {
  const list1 = subjects.filter((s) => s.category === "Quick Win");
  const list2 = subjects.filter((s) => s.category === "High Score, Time-Hungry");
  const list3 = subjects.filter((s) => s.category === "Smart Investment");
  const list4 = subjects.filter((s) => s.category === "Selective Study");

  const listBlocks = [
    {
      title: "LIST 1 — Easy to Learn + High ROI (Start Here)",
      items: list1,
      accent: "border-emerald-500/35",
      badgeText: "text-emerald-700 dark:text-emerald-300",
    },
    {
      title: "LIST 2 — High-Scoring But Needs Time (Schedule Early)",
      items: list2,
      accent: "border-amber-500/35",
      badgeText: "text-amber-700 dark:text-amber-300",
    },
    {
      title: "LIST 3 — Smart Investment (Best Core ROI)",
      items: list3,
      accent: "border-indigo-500/35",
      badgeText: "text-indigo-700 dark:text-indigo-300",
    },
    {
      title: "LIST 4 — Selective Study (Cherry-Pick Cheap Topics)",
      items: list4,
      accent: "border-rose-500/35",
      badgeText: "text-rose-700 dark:text-rose-300",
    },
  ];

  const weightSum =
    assumptions.weightLowDifficulty +
    assumptions.weightPredictability +
    assumptions.weightShortPrepTime;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Easy vs Heavy: Live ROI & Ease Index Simulator
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            ROI = marks per 10 prep hours. Adjust assumptions or your personal prep hours/difficulty below — categories and lists update live.
          </p>
        </div>
        <button
          onClick={onResetAll}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-indigo-500/50 text-xs font-medium text-slate-700 dark:text-slate-200"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset Excel Defaults
        </button>
      </div>

      {/* Scatter Bubble Chart + Assumptions Simulator */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 glass-card rounded-2xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Strategic Quadrant: Ease Index vs Avg Marks (Bubble = Prep Hours)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Vertical line = Quick Win Ease threshold ({assumptions.quickWinMinEase}); Horizontal line = High Score ({assumptions.highScoreMinMarks}m)
              </p>
            </div>
            <div className="flex flex-wrap gap-3 text-[11px]">
              {(Object.keys(CATEGORY_COLOR) as RoiCategory[]).map((cat) => (
                <span key={cat} className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: CATEGORY_COLOR[cat] }}
                  />
                  {cat}
                </span>
              ))}
            </div>
          </div>

          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 16, right: 20, bottom: 16, left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                <XAxis
                  type="number"
                  dataKey="easeIndex"
                  name="Ease Index"
                  domain={[2.5, 8.5]}
                  stroke="var(--chart-axis)"
                  fontSize={11}
                  label={{
                    value: "Ease Index (0-10) -> Easier & Faster",
                    position: "insideBottom",
                    offset: -8,
                    fill: "var(--chart-axis)",
                    fontSize: 11,
                  }}
                />
                <YAxis
                  type="number"
                  dataKey="avgMarks"
                  name="Avg Marks"
                  domain={[3, 17]}
                  stroke="var(--chart-axis)"
                  fontSize={11}
                  label={{
                    value: "Avg Marks / Yr",
                    angle: -90,
                    position: "insideLeft",
                    offset: 18,
                    fill: "var(--chart-axis)",
                    fontSize: 11,
                  }}
                />
                <ZAxis
                  type="number"
                  dataKey="prepHours"
                  range={[120, 900]}
                  name="Prep Hours"
                />
                <Tooltip content={<RoiScatterTooltip />} />
                <ReferenceLine
                  x={assumptions.quickWinMinEase}
                  stroke="#10b981"
                  strokeDasharray="4 4"
                />
                <ReferenceLine
                  y={assumptions.highScoreMinMarks}
                  stroke="#f59e0b"
                  strokeDasharray="4 4"
                />
                <Scatter data={subjects}>
                  {subjects.map((s) => (
                    <Cell
                      key={s.id}
                      fill={CATEGORY_COLOR[s.category]}
                      fillOpacity={0.85}
                      stroke="var(--chart-surface)"
                      strokeOpacity={0.75}
                      strokeWidth={1.5}
                    />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Editable Assumptions Panel */}
        <div className="xl:col-span-4 glass-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
              <Sliders className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
              Editable Model Assumptions
            </div>
            <span
              className={`text-[11px] font-mono px-2 py-0.5 rounded ${
                Math.abs(weightSum - 1) < 0.01
                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                  : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
              }`}
            >
              Σ Weights = {weightSum.toFixed(2)}
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <div className="flex justify-between text-slate-600 dark:text-slate-300 mb-1">
                <span>Weight: Low Difficulty</span>
                <span className="font-mono text-indigo-600 dark:text-indigo-300">
                  {assumptions.weightLowDifficulty.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={assumptions.weightLowDifficulty}
                onChange={(e) =>
                  onUpdateAssumptions({
                    ...assumptions,
                    weightLowDifficulty: Number(e.target.value),
                  })
                }
                className="w-full accent-indigo-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-slate-600 dark:text-slate-300 mb-1">
                <span>Weight: Predictability</span>
                <span className="font-mono text-indigo-600 dark:text-indigo-300">
                  {assumptions.weightPredictability.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={assumptions.weightPredictability}
                onChange={(e) =>
                  onUpdateAssumptions({
                    ...assumptions,
                    weightPredictability: Number(e.target.value),
                  })
                }
                className="w-full accent-indigo-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-slate-600 dark:text-slate-300 mb-1">
                <span>Weight: Short Prep Time</span>
                <span className="font-mono text-indigo-600 dark:text-indigo-300">
                  {assumptions.weightShortPrepTime.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={assumptions.weightShortPrepTime}
                onChange={(e) =>
                  onUpdateAssumptions({
                    ...assumptions,
                    weightShortPrepTime: Number(e.target.value),
                  })
                }
                className="w-full accent-indigo-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
              <label className="block">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Quick Win Ease ≥
                </span>
                <input
                  type="number"
                  step={0.1}
                  value={assumptions.quickWinMinEase}
                  onChange={(e) =>
                    onUpdateAssumptions({
                      ...assumptions,
                      quickWinMinEase: Number(e.target.value),
                    })
                  }
                  className="mt-1 w-full rounded-lg bg-slate-50 dark:bg-[#0B1222] border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:text-white"
                />
              </label>

              <label className="block">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Smart Invest ROI ≥
                </span>
                <input
                  type="number"
                  step={0.1}
                  value={assumptions.smartInvestmentMinRoi}
                  onChange={(e) =>
                    onUpdateAssumptions({
                      ...assumptions,
                      smartInvestmentMinRoi: Number(e.target.value),
                    })
                  }
                  className="mt-1 w-full rounded-lg bg-slate-50 dark:bg-[#0B1222] border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:text-white"
                />
              </label>

              <label className="block">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  High Score Marks ≥
                </span>
                <input
                  type="number"
                  step={0.5}
                  value={assumptions.highScoreMinMarks}
                  onChange={(e) =>
                    onUpdateAssumptions({
                      ...assumptions,
                      highScoreMinMarks: Number(e.target.value),
                    })
                  }
                  className="mt-1 w-full rounded-lg bg-slate-50 dark:bg-[#0B1222] border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:text-white"
                />
              </label>

              <label className="block">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Time-Hungry Hrs ≥
                </span>
                <input
                  type="number"
                  step={5}
                  value={assumptions.timeHungryMinHours}
                  onChange={(e) =>
                    onUpdateAssumptions({
                      ...assumptions,
                      timeHungryMinHours: Number(e.target.value),
                    })
                  }
                  className="mt-1 w-full rounded-lg bg-slate-50 dark:bg-[#0B1222] border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:text-white"
                />
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Editable Subject ROI Table */}
      <div className="glass-card rounded-2xl p-4 md:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            All 12 Subjects — Interactive Inputs (Prep Hours, Difficulty, Predictability)
          </h3>
          <span className="text-xs text-sky-600 dark:text-sky-300">
            Blue-bordered fields are editable just like the Excel blue cells
          </span>
        </div>

        {/* Mobile Cards (< md) */}
        <div className="md:hidden space-y-3">
          {subjects.map((s) => (
            <div
              key={s.id}
              className="rounded-xl border border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/50 p-3 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  {s.shortName} ·{" "}
                  <span className="font-mono text-slate-500">
                    {formatNum(s.avgMarks, 1)}m
                  </span>
                </span>
                <CategoryBadge category={s.category} />
              </div>
              <div className="grid grid-cols-3 gap-2 text-[11px]">
                <label className="block">
                  <span className="text-slate-500 dark:text-slate-400">Prep Hrs</span>
                  <input
                    type="number"
                    min={5}
                    max={250}
                    step={5}
                    value={s.prepHours}
                    onChange={(e) =>
                      onUpdateSubjectParam(
                        s.id,
                        "prepHours",
                        Math.max(5, Number(e.target.value))
                      )
                    }
                    className="mt-1 w-full rounded-lg bg-sky-50/70 dark:bg-[#0B1222] border border-sky-400/60 dark:border-sky-500/40 px-2 py-1 text-center font-mono text-sky-700 dark:text-sky-300"
                  />
                </label>
                <label className="block">
                  <span className="text-slate-500 dark:text-slate-400">Diff (1-10)</span>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={s.difficulty}
                    onChange={(e) =>
                      onUpdateSubjectParam(
                        s.id,
                        "difficulty",
                        Math.min(10, Math.max(1, Number(e.target.value)))
                      )
                    }
                    className="mt-1 w-full rounded-lg bg-sky-50/70 dark:bg-[#0B1222] border border-sky-400/60 dark:border-sky-500/40 px-2 py-1 text-center font-mono text-sky-700 dark:text-sky-300"
                  />
                </label>
                <label className="block">
                  <span className="text-slate-500 dark:text-slate-400">Pred (1-10)</span>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={s.predictability}
                    onChange={(e) =>
                      onUpdateSubjectParam(
                        s.id,
                        "predictability",
                        Math.min(10, Math.max(1, Number(e.target.value)))
                      )
                    }
                    className="mt-1 w-full rounded-lg bg-sky-50/70 dark:bg-[#0B1222] border border-sky-400/60 dark:border-sky-500/40 px-2 py-1 text-center font-mono text-sky-700 dark:text-sky-300"
                  />
                </label>
              </div>
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-amber-600 dark:text-amber-300">
                  ROI: {s.roi.toFixed(2)}
                </span>
                <span className="text-emerald-600 dark:text-emerald-300">
                  Ease: {s.easeIndex.toFixed(2)}
                </span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">
                {s.approach}
              </p>
            </div>
          ))}
        </div>

        {/* Desktop Table (>= md) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[960px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="py-2.5 px-2.5">Subject</th>
                <th className="py-2.5 px-2.5 text-right">Avg Marks</th>
                <th className="py-2.5 px-2.5 text-center">Prep Hrs</th>
                <th className="py-2.5 px-2.5 text-center">Diff (1–10)</th>
                <th className="py-2.5 px-2.5 text-center">Pred (1–10)</th>
                <th className="py-2.5 px-2.5 text-right">ROI / 10h</th>
                <th className="py-2.5 px-2.5 text-right">Ease Index</th>
                <th className="py-2.5 px-2.5">Category</th>
                <th className="py-2.5 px-2.5">How to Approach It</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70 text-xs">
              {subjects.map((s) => (
                <tr key={s.id} className="hover:bg-slate-100/70 dark:hover:bg-slate-800/35">
                  <td className="py-2.5 px-2.5 font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                    {s.shortName}
                  </td>
                  <td className="py-2.5 px-2.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-200">
                    {formatNum(s.avgMarks, 1)}
                  </td>
                  <td className="py-2.5 px-2.5 text-center">
                    <input
                      type="number"
                      min={5}
                      max={250}
                      step={5}
                      value={s.prepHours}
                      onChange={(e) =>
                        onUpdateSubjectParam(
                          s.id,
                          "prepHours",
                          Math.max(5, Number(e.target.value))
                        )
                      }
                      className="w-16 rounded-lg bg-sky-50/70 dark:bg-[#0B1222] border border-sky-400/60 dark:border-sky-500/40 px-2 py-1 text-center font-mono text-sky-700 dark:text-sky-300 focus:outline-none focus:ring-1 focus:ring-sky-400"
                    />
                  </td>
                  <td className="py-2.5 px-2.5 text-center">
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={s.difficulty}
                      onChange={(e) =>
                        onUpdateSubjectParam(
                          s.id,
                          "difficulty",
                          Math.min(10, Math.max(1, Number(e.target.value)))
                        )
                      }
                      className="w-14 rounded-lg bg-sky-50/70 dark:bg-[#0B1222] border border-sky-400/60 dark:border-sky-500/40 px-2 py-1 text-center font-mono text-sky-700 dark:text-sky-300 focus:outline-none focus:ring-1 focus:ring-sky-400"
                    />
                  </td>
                  <td className="py-2.5 px-2.5 text-center">
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={s.predictability}
                      onChange={(e) =>
                        onUpdateSubjectParam(
                          s.id,
                          "predictability",
                          Math.min(10, Math.max(1, Number(e.target.value)))
                        )
                      }
                      className="w-14 rounded-lg bg-sky-50/70 dark:bg-[#0B1222] border border-sky-400/60 dark:border-sky-500/40 px-2 py-1 text-center font-mono text-sky-700 dark:text-sky-300 focus:outline-none focus:ring-1 focus:ring-sky-400"
                    />
                  </td>
                  <td className="py-2.5 px-2.5 text-right font-mono font-semibold text-amber-600 dark:text-amber-300 tabular-nums">
                    {s.roi.toFixed(2)}
                  </td>
                  <td className="py-2.5 px-2.5 text-right font-mono font-semibold text-emerald-600 dark:text-emerald-300 tabular-nums">
                    {s.easeIndex.toFixed(2)}
                  </td>
                  <td className="py-2.5 px-2.5">
                    <CategoryBadge category={s.category} />
                  </td>
                  <td className="py-2.5 px-2.5 text-slate-600 dark:text-slate-300 max-w-[280px]">
                    {s.approach}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4 Live Categorized Lists */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {listBlocks.map((block) => {
          const totalMarks = block.items.reduce((a, b) => a + b.avgMarks, 0);
          const totalHours = block.items.reduce((a, b) => a + b.prepHours, 0);
          return (
            <div
              key={block.title}
              className={`glass-card rounded-2xl p-5 border ${block.accent}`}
            >
              <div className="flex items-start justify-between gap-2 mb-3">
                <h4 className={`text-sm font-bold ${block.badgeText}`}>
                  {block.title}
                </h4>
                <span className="text-xs font-mono text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-800 whitespace-nowrap tabular-nums">
                  {formatNum(totalMarks, 1)}m · {totalHours}h
                </span>
              </div>
              {block.items.length === 0 ? (
                <p className="text-xs text-slate-500 italic">
                  No subjects match this bucket under current assumptions.
                </p>
              ) : (
                <div className="space-y-2">
                  {block.items.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800/80 p-3 text-xs"
                    >
                      <div className="flex items-center justify-between font-semibold text-slate-900 dark:text-white">
                        <span>{item.shortName}</span>
                        <span className="font-mono text-slate-600 dark:text-slate-300 tabular-nums">
                          {formatNum(item.avgMarks, 1)}m · {item.prepHours}h · ROI{" "}
                          {item.roi.toFixed(2)} · Ease {item.easeIndex.toFixed(2)}
                        </span>
                      </div>
                      <p className="mt-1 text-slate-500 dark:text-slate-400">{item.approach}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
