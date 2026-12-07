"use client";

import React from "react";

interface TooltipPayloadItem {
  name?: string;
  value?: number | string;
  color?: string;
  unit?: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string | number;
  suffix?: string;
}

export function DarkChartTooltip({
  active,
  payload,
  label,
  suffix = "",
}: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white/95 dark:bg-[#0B1222]/95 px-3.5 py-2.5 shadow-xl dark:shadow-2xl backdrop-blur-md">
      {label !== undefined && label !== "" && (
        <div className="mb-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 border-b border-slate-200 dark:border-slate-800 pb-1">
          {label}
        </div>
      )}
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between gap-4 text-xs"
          >
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <span
                className="h-2.5 w-2.5 rounded-full shrink-0"
                style={{ backgroundColor: entry.color || "#6366f1" }}
              />
              <span>{entry.name}</span>
            </div>
            <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
              {typeof entry.value === "number"
                ? Number(entry.value.toFixed(2))
                : entry.value}
              {suffix}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
