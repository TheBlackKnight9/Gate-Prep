"use client";

import React from "react";
import { RoiCategory, Tier, Trend } from "@/data/gateData";
import { ArrowDownRight, ArrowRight, ArrowUpRight } from "lucide-react";

export function TierBadge({ tier }: { tier: Tier }) {
  const styles: Record<Tier, string> = {
    A: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
    B: "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30",
    C: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
    D: "bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/30",
  };
  const labels: Record<Tier, string> = {
    A: "Tier A · Almost every yr",
    B: "Tier B · Most yrs",
    C: "Tier C · Occasional",
    D: "Tier D · Rare",
  };
  return (
    <span
      title={labels[tier]}
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border ${styles[tier]}`}
    >
      Tier {tier}
    </span>
  );
}

export function CategoryBadge({ category }: { category: RoiCategory }) {
  const styles: Record<RoiCategory, string> = {
    "Quick Win":
      "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35",
    "Smart Investment":
      "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/35",
    "High Score, Time-Hungry":
      "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/35",
    "Selective Study":
      "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/35",
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border whitespace-nowrap ${styles[category]}`}
    >
      {category}
    </span>
  );
}

export function TrendBadge({ trend }: { trend: Trend }) {
  if (trend === "Rising") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
        <ArrowUpRight className="w-3.5 h-3.5" /> Rising
      </span>
    );
  }
  if (trend === "Falling") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30">
        <ArrowDownRight className="w-3.5 h-3.5" /> Falling
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-slate-500/15 text-slate-600 dark:text-slate-300 border border-slate-500/30">
      <ArrowRight className="w-3.5 h-3.5" /> Stable
    </span>
  );
}

export function DifficultyDots({
  level,
  max = 5,
}: {
  level: number;
  max?: number;
}) {
  return (
    <div
      className="inline-flex items-center gap-1"
      title={`Difficulty ${level}/${max}`}
    >
      {Array.from({ length: max }).map((_, i) => {
        const filled = i < level;
        const color =
          level >= 4
            ? "bg-rose-500 dark:bg-rose-400"
            : level === 3
            ? "bg-amber-500 dark:bg-amber-400"
            : "bg-emerald-500 dark:bg-emerald-400";
        return (
          <span
            key={i}
            className={`w-1.5 h-3 rounded-sm ${
              filled ? color : "bg-slate-200 dark:bg-slate-700/70"
            }`}
          />
        );
      })}
      <span className="ml-1 text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
        {level}/{max}
      </span>
    </div>
  );
}
