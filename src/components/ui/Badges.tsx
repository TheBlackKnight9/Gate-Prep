"use client";

import React from "react";
import { RoiCategory, Tier, Trend } from "@/data/gateData";
import { ArrowDownRight, ArrowRight, ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function TierBadge({ tier }: { tier: Tier }) {
  const styles: Record<Tier, string> = {
    A: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
    B: "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30",
    C: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
    D: "bg-muted text-muted-foreground border-border",
  };
  const labels: Record<Tier, string> = {
    A: "Tier A · Almost every yr",
    B: "Tier B · Most yrs",
    C: "Tier C · Occasional",
    D: "Tier D · Rare",
  };
  return (
    <Badge
      variant="outline"
      title={labels[tier]}
      className={cn("rounded-md font-medium", styles[tier])}
    >
      Tier {tier}
    </Badge>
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
    <Badge variant="outline" className={cn("font-medium", styles[category])}>
      {category}
    </Badge>
  );
}

export function TrendBadge({ trend }: { trend: Trend }) {
  if (trend === "Rising") {
    return (
      <Badge
        variant="outline"
        className="rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30"
      >
        <ArrowUpRight className="size-3" /> Rising
      </Badge>
    );
  }
  if (trend === "Falling") {
    return (
      <Badge
        variant="outline"
        className="rounded-md bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30"
      >
        <ArrowDownRight className="size-3" /> Falling
      </Badge>
    );
  }
  return (
    <Badge
      variant="outline"
      className="rounded-md bg-muted text-muted-foreground border-border"
    >
      <ArrowRight className="size-3" /> Stable
    </Badge>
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
            className={cn(
              "h-3 w-1.5 rounded-sm",
              filled ? color : "bg-muted"
            )}
          />
        );
      })}
      <span className="ml-1 text-xs font-mono text-muted-foreground tabular-nums">
        {level}/{max}
      </span>
    </div>
  );
}
