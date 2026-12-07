"use client";

import React, { useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { Calculator, Info, ShieldAlert } from "lucide-react";
import { NOTES_METHOD_LIMITS } from "@/data/gateData";
import { DarkChartTooltip } from "@/components/charts/ChartTooltip";

const GATE_2026_SPLIT = [
  { name: "Core CS Subjects", value: 72, color: "#6366f1" },
  { name: "General Aptitude (GA)", value: 15, color: "#10b981" },
  { name: "Engg & Discrete Maths", value: 13, color: "#22d3ee" },
];

export function NotesView() {
  // Interactive Marking Scheme Simulator
  const [mcq1Right, setMcq1Right] = useState(14);
  const [mcq1Wrong, setMcq1Wrong] = useState(3);
  const [mcq2Right, setMcq2Right] = useState(14);
  const [mcq2Wrong, setMcq2Wrong] = useState(3);
  const [msqNat1Right, setMsqNat1Right] = useState(6);
  const [msqNat2Right, setMsqNat2Right] = useState(8);

  const positive =
    mcq1Right * 1 + mcq2Right * 2 + msqNat1Right * 1 + msqNat2Right * 2;
  const penalty = mcq1Wrong * (1 / 3) + mcq2Wrong * (2 / 3);
  const netScore = positive - penalty;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Notes, Methodology & Honest Limits
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Read once so you know exactly how far to trust each number, how estimates were built, and GATE marking rules.
        </p>
      </div>

      {/* Top Row: GATE 2026 Official Split Donut + Marking Scheme Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 glass-card rounded-2xl p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
            <Info className="w-4 h-4 text-cyan-500 dark:text-cyan-400" />
            Official GATE CS Paper Split (100 Marks · 65 Qs)
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            GATE 2026 official pattern: 15 GA + 13 Engg Maths (incl. Discrete) + 72 Core CS
          </p>
          <div className="h-56 w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={GATE_2026_SPLIT}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={82}
                  paddingAngle={4}
                  stroke="var(--chart-surface)"
                  strokeWidth={2}
                >
                  {GATE_2026_SPLIT.map((item, idx) => (
                    <Cell key={idx} fill={item.color} />
                  ))}
                </Pie>
                <Tooltip content={<DarkChartTooltip suffix=" marks" />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            {GATE_2026_SPLIT.map((item) => (
              <div
                key={item.name}
                className="rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 p-2"
              >
                <div
                  className="font-mono text-sm sm:text-base font-bold"
                  style={{ color: item.color }}
                >
                  {item.value}m
                </div>
                <div className="text-[10px] sm:text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-tight">
                  {item.name}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive Marking Scheme Calculator */}
        <div className="lg:col-span-7 glass-card rounded-2xl p-4 md:p-5 flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                <Calculator className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
                GATE Marking Scheme & Negative Penalty Simulator
              </div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                MCQ: −1/3 & −2/3 · MSQ/NAT: 0 penalty
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-3 block">
                <div className="flex justify-between text-slate-700 dark:text-slate-300">
                  <span>1-Mark MCQ Correct</span>
                  <span className="font-mono text-emerald-600 dark:text-emerald-300">+{mcq1Right}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={25}
                  value={mcq1Right}
                  onChange={(e) => setMcq1Right(Number(e.target.value))}
                  className="mt-2 w-full accent-emerald-500"
                />
              </label>

              <label className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-3 block">
                <div className="flex justify-between text-slate-700 dark:text-slate-300">
                  <span>1-Mark MCQ Wrong (−1/3)</span>
                  <span className="font-mono text-rose-600 dark:text-rose-300">
                    −{(mcq1Wrong / 3).toFixed(2)} ({mcq1Wrong} Qs)
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={20}
                  value={mcq1Wrong}
                  onChange={(e) => setMcq1Wrong(Number(e.target.value))}
                  className="mt-2 w-full accent-rose-500"
                />
              </label>

              <label className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-3 block">
                <div className="flex justify-between text-slate-700 dark:text-slate-300">
                  <span>2-Mark MCQ Correct</span>
                  <span className="font-mono text-emerald-600 dark:text-emerald-300">
                    +{mcq2Right * 2} ({mcq2Right} Qs)
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={25}
                  value={mcq2Right}
                  onChange={(e) => setMcq2Right(Number(e.target.value))}
                  className="mt-2 w-full accent-emerald-500"
                />
              </label>

              <label className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-3 block">
                <div className="flex justify-between text-slate-700 dark:text-slate-300">
                  <span>2-Mark MCQ Wrong (−2/3)</span>
                  <span className="font-mono text-rose-600 dark:text-rose-300">
                    −{((mcq2Wrong * 2) / 3).toFixed(2)} ({mcq2Wrong} Qs)
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={20}
                  value={mcq2Wrong}
                  onChange={(e) => setMcq2Wrong(Number(e.target.value))}
                  className="mt-2 w-full accent-rose-500"
                />
              </label>

              <label className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-3 block">
                <div className="flex justify-between text-slate-700 dark:text-slate-300">
                  <span>1-Mark MSQ / NAT Correct</span>
                  <span className="font-mono text-cyan-600 dark:text-cyan-300">+{msqNat1Right}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={15}
                  value={msqNat1Right}
                  onChange={(e) => setMsqNat1Right(Number(e.target.value))}
                  className="mt-2 w-full accent-cyan-500"
                />
              </label>

              <label className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-3 block">
                <div className="flex justify-between text-slate-700 dark:text-slate-300">
                  <span>2-Mark MSQ / NAT Correct</span>
                  <span className="font-mono text-cyan-600 dark:text-cyan-300">
                    +{msqNat2Right * 2} ({msqNat2Right} Qs)
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={15}
                  value={msqNat2Right}
                  onChange={(e) => setMsqNat2Right(Number(e.target.value))}
                  className="mt-2 w-full accent-cyan-500"
                />
              </label>
            </div>
          </div>

          <div className="mt-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-500/30 p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-700 dark:text-slate-300">
              Gross: <strong className="text-slate-900 dark:text-white font-mono">+{positive}</strong> ·
              Negative Penalty:{" "}
              <strong className="text-rose-600 dark:text-rose-300 font-mono">
                −{penalty.toFixed(2)}
              </strong>{" "}
              · MSQ/NAT wrong = <strong className="text-emerald-600 dark:text-emerald-300">0</strong>{" "}
              (no partial credit on MSQ)
            </div>
            <div className="text-lg font-bold font-mono text-emerald-600 dark:text-emerald-300 tabular-nums">
              Net Score: {netScore.toFixed(2)} / 100
            </div>
          </div>
        </div>
      </div>

      {/* All 8 Workbook Notes Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {NOTES_METHOD_LIMITS.map((note, idx) => (
          <div key={idx} className="glass-card rounded-2xl p-5">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-amber-500 dark:text-amber-400 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {note.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {note.detail}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
